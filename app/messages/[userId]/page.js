"use client";

import { useState, useEffect, useRef } from "react";
import { useUser } from "@clerk/nextjs";
import { useParams } from "next/navigation";
import Link from "next/link";
import { StreamChat } from "stream-chat";

const apiKey = "apwdsd3fhp69";

export default function DirectMessagePage() {
  const { userId } = useParams();
  const { user, isLoaded } = useUser();
  const [otherUser, setOtherUser] = useState(null);
  const [client, setClient] = useState(null);
  const [channel, setChannel] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const messagesEndRef = useRef(null);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!isLoaded || !user || !userId) return;

    let streamClient;
    let isMounted = true;

    const initChat = async () => {
      try {
        // Mark notifications as read for this conversation
        try {
          await fetch('/api/notifications/read', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ conversationId: userId }),
          });
        } catch (notifError) {
          console.warn('Failed to mark notifications as read:', notifError);
        }

        // Fetch other user info from API
        const response = await fetch(`/api/users?q=${encodeURIComponent(userId)}`);
        let foundUser = null;
        if (response.ok) {
          const data = await response.json();
          if (data.users && data.users.length > 0) {
            foundUser = data.users.find(u => u.id === userId);
          }
        }

        if (isMounted) {
          if (foundUser) {
            setOtherUser(foundUser);
          } else {
            setOtherUser({
              id: userId,
              username: userId.slice(0, 8),
              firstName: "User",
              lastName: "",
              imageUrl: null,
            });
          }
        }

        // Initialize Stream Chat
        streamClient = StreamChat.getInstance(apiKey);

        const tokenResponse = await fetch("/api/stream-token", {
          method: "POST",
        });
        const { token } = await tokenResponse.json();

        await streamClient.connectUser(
          {
            id: user.id,
            name: user.firstName || user.username || "User",
            image: user.imageUrl,
          },
          token
        );

        // Create channel ID
        const generateShortId = (id1, id2) => {
          const sorted = [id1, id2].sort();
          let hash = 0;
          const str = sorted.join('');
          for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
          }
          return `dm-${Math.abs(hash).toString(36).substring(0, 20)}`;
        };

        const channelId = generateShortId(user.id, userId);

        // Setup DM channel
        try {
          await fetch('/api/stream-dm', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ channelId, otherUserId: userId }),
          });
        } catch (setupError) {
          console.warn('DM channel setup warning:', setupError);
        }

        const dmChannel = streamClient.channel("messaging", channelId, {
          members: [user.id, userId],
        });

        await dmChannel.watch();

        // Load existing messages
        const state = dmChannel.state;
        const msgs = state.messages || [];
        setMessages(msgs.slice(-50)); // Last 50 messages

        // Get unread count and mark as read
        const unread = dmChannel.countUnread();
        setUnreadCount(unread);
        if (unread > 0) {
          await dmChannel.markRead();
          // Update localStorage to clear unread count
          updateConversationUnreadCount(user.id, channelId, 0);
        }

        // Listen for new messages
        dmChannel.on('message.new', (event) => {
          if (isMounted && event.message) {
            setMessages(prev => [...prev, event.message]);
            
            // Increment unread count if message is from other user
            if (event.message.user_id !== user.id) {
              const newUnread = unreadCount + 1;
              setUnreadCount(newUnread);
              
              // Save conversation with unread count
              const conversation = {
                id: channelId,
                otherUser: foundUser || {
                  id: userId,
                  username: userId.slice(0, 8),
                  firstName: "User",
                  lastName: "",
                  imageUrl: null,
                },
                lastMessage: event.message.text,
                lastMessageTime: new Date().toISOString(),
                unreadCount: newUnread,
              };
              saveConversation(user.id, conversation);
            } else {
              // Save conversation without unread count
              const conversation = {
                id: channelId,
                otherUser: foundUser || {
                  id: userId,
                  username: userId.slice(0, 8),
                  firstName: "User",
                  lastName: "",
                  imageUrl: null,
                },
                lastMessage: event.message.text,
                lastMessageTime: new Date().toISOString(),
                unreadCount: 0,
              };
              saveConversation(user.id, conversation);
            }
          }
        });

        if (isMounted) {
          setClient(streamClient);
          setChannel(dmChannel);
        }
      } catch (err) {
        console.error("Error initializing DM:", err);
        if (isMounted) {
          setError(err.message);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    initChat();

    return () => {
      isMounted = false;
    };
  }, [isLoaded, user, userId]);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const saveConversation = (userId, conversation) => {
    try {
      const key = `conversations_${userId}`;
      const stored = localStorage.getItem(key);
      let conversations = stored ? JSON.parse(stored) : [];
      
      // Remove existing conversation with same ID
      conversations = conversations.filter(c => c.id !== conversation.id);
      
      // Add to beginning
      conversations.unshift(conversation);
      
      // Keep only last 50
      conversations = conversations.slice(0, 50);
      
      localStorage.setItem(key, JSON.stringify(conversations));
    } catch (error) {
      console.error("Error saving conversation:", error);
    }
  };

  const updateConversationUnreadCount = (userId, channelId, count) => {
    try {
      const key = `conversations_${userId}`;
      const stored = localStorage.getItem(key);
      if (!stored) return;
      
      let conversations = JSON.parse(stored);
      conversations = conversations.map(c => {
        if (c.id === channelId) {
          return { ...c, unreadCount: count };
        }
        return c;
      });
      
      localStorage.setItem(key, JSON.stringify(conversations));
    } catch (error) {
      console.error("Error updating unread count:", error);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !channel) return;

    try {
      await channel.sendMessage({
        text: newMessage.trim(),
      });
      setNewMessage("");
      
      // Clear unread count when sending a message
      setUnreadCount(0);
      updateConversationUnreadCount(user.id, channel.id, 0);
      
      // Save conversation
      const conversation = {
        id: channel.id,
        otherUser: otherUser || {
          id: userId,
          username: userId.slice(0, 8),
          firstName: "User",
          lastName: "",
          imageUrl: null,
        },
        lastMessage: newMessage.trim(),
        lastMessageTime: new Date().toISOString(),
        unreadCount: 0,
      };
      saveConversation(user.id, conversation);
    } catch (err) {
      console.error("Error sending message:", err);
    }
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return "";
    
    let date;
    if (typeof timestamp === 'number') {
      // Unix timestamp in seconds
      date = new Date(timestamp * 1000);
    } else if (typeof timestamp === 'string') {
      // ISO string
      date = new Date(timestamp);
    } else if (timestamp instanceof Date) {
      date = timestamp;
    } else {
      return "";
    }
    
    // Check if date is valid
    if (isNaN(date.getTime())) return "";
    
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (!isLoaded) {
    return (
      <div className="min-h-screen neon-bg pt-14 sm:pt-16 flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4 animate-pulse">⏳</div>
          <p className="text-gray-400">Loading chat...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen neon-bg pt-14 sm:pt-16 flex items-center justify-center">
        <div className="text-center max-w-md p-8 bg-[#0f0f1a] rounded-2xl shadow-xl border border-blue-500/20">
          <div className="text-6xl mb-4">🔒</div>
          <h2 className="text-2xl font-bold text-white mb-2">Sign In Required</h2>
          <p className="text-gray-400 mb-6">Please sign in to send messages</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen neon-bg pt-14 sm:pt-16 flex items-center justify-center">
        <div className="text-center max-w-md p-8 bg-red-900/20 rounded-2xl border border-red-500/20">
          <div className="text-4xl mb-4">❌</div>
          <p className="text-red-400">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen neon-bg pt-14 sm:pt-16 flex flex-col">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-700 via-cyan-600 to-blue-700 py-4 px-4">
        <div className="max-w-4xl mx-auto flex items-center gap-4">
          <Link href="/messages" className="text-white/80 hover:text-white transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
          {otherUser && (
            <Link href={`/profile/${userId}`} className="flex items-center gap-3 hover:opacity-80 transition-opacity">
              <div className="w-10 h-10 rounded-full overflow-hidden bg-[#0a0a0f] border border-white/20">
                {otherUser.imageUrl ? (
                  <img src={otherUser.imageUrl} alt={otherUser.username} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-blue-400 font-bold">
                    {otherUser.firstName?.charAt(0) || '?'}
                  </div>
                )}
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">{otherUser.firstName} {otherUser.lastName}</h1>
                <p className="text-sm text-white/80">@{otherUser.username || 'user'}</p>
              </div>
            </Link>
          )}
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="max-w-4xl mx-auto space-y-4">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="text-center">
                <div className="text-4xl mb-4 animate-pulse">💬</div>
                <p className="text-gray-400">Connecting to chat...</p>
              </div>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex items-center justify-center py-20">
              <div className="text-center">
                <div className="text-4xl mb-4">💬</div>
                <p className="text-gray-400">No messages yet. Start the conversation!</p>
              </div>
            </div>
          ) : (
            messages.map((msg) => {
              const isOwn = msg.user?.id === user.id;
              const otherUserId = msg.user?.id;
              return (
                <div key={msg.id} className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
                  <div className={`flex items-end gap-2 max-w-[70%] ${isOwn ? 'flex-row-reverse' : 'flex-row'}`}>
                    {!isOwn && (
                      <Link href={`/profile/${otherUserId}`} className="w-8 h-8 rounded-full overflow-hidden bg-[#0a0a0f] flex-shrink-0 hover:ring-2 ring-blue-500 transition-all">
                        {msg.user?.image ? (
                          <img src={msg.user.image} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xs font-bold text-blue-400">
                            {msg.user?.name?.charAt(0) || '?'}
                          </div>
                        )}
                      </Link>
                    )}
                    <div className={`flex flex-col ${isOwn ? 'items-end' : 'items-start'}`}>
                      <div className={`px-4 py-2 rounded-2xl ${
                        isOwn 
                          ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-br-md' 
                          : 'bg-[#1a1a2e] text-white rounded-bl-md'
                      }`}>
                        <p className="text-sm">{msg.text}</p>
                      </div>
                      <span className="text-xs text-gray-500 mt-1 px-1">
                        {formatTime(msg.created_at)} {isOwn && (
                          <span className="ml-1">
                            {msg.status === 'read' ? '✓✓' : msg.status === 'sent' ? '✓✓' : '✓'}
                          </span>
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div className="p-4 bg-[#0f0f1a] border-t border-blue-500/20">
        <div className="max-w-4xl mx-auto">
          <form onSubmit={sendMessage} className="flex items-center gap-3">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 px-4 py-3 bg-[#1a1a2e] border border-blue-500/30 rounded-full text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 transition-colors"
            />
            <button
              type="submit"
              disabled={!newMessage.trim()}
              className="p-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-full hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
