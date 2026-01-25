"use client";

import { useState, useEffect } from "react";
import { useUser } from "@clerk/nextjs";
import Link from "next/link";
import { StreamChat } from "stream-chat";

const apiKey = "apwdsd3fhp69";

export default function MessagesPage() {
  const { user, isLoaded } = useUser();
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isLoaded && user) {
      // Load conversations immediately on mount
      loadConversations();

      // Refresh when page gains focus
      const handleFocus = () => {
        loadConversations();
      };

      // Also refresh on visibility change (when switching tabs)
      const handleVisibilityChange = () => {
        if (!document.hidden) {
          loadConversations();
        }
      };

      window.addEventListener('focus', handleFocus);
      document.addEventListener('visibilitychange', handleVisibilityChange);
      
      return () => {
        window.removeEventListener('focus', handleFocus);
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      };
    }
  }, [isLoaded, user]);

  const loadConversations = async () => {
    if (!user) return;
    
    try {
      const streamClient = StreamChat.getInstance(apiKey);

      // Fetch token
      const tokenResponse = await fetch("/api/stream-token", {
        method: "POST",
      });
      const { token } = await tokenResponse.json();

      // Connect user
      await streamClient.connectUser(
        {
          id: user.id,
          name: user.firstName || user.username || "User",
          image: user.imageUrl,
        },
        token
      );

      // Query channels where user is a member
      const channels = await streamClient.queryChannels(
        { type: 'messaging', members: { $in: [user.id] } },
        { last_message_at: -1 },
        { limit: 50 }
      );

      // Get all unique user IDs from channels
      const userIds = [...new Set(channels.flatMap(ch =>
        Object.values(ch.state?.members || {}).map(m => m.user.id)
      ))];

      // Fetch user info from API
      let userMap = {};
      if (userIds.length > 0) {
        const usersResponse = await fetch(`/api/users?ids=${userIds.join(',')}`);
        if (usersResponse.ok) {
          const usersData = await usersResponse.json();
          if (usersData.users) {
            usersData.users.forEach(u => {
              userMap[u.id] = u;
            });
          }
        }
      }

      // Transform channels to conversations format
      const convs = channels.map(channel => {
        const state = channel.state;
        const members = Object.values(state.members || {});
        const otherMember = members.find(m => m.user.id !== user.id);
        const otherUserId = otherMember?.user?.id;
        const messages = state.messages || [];
        const lastMessage = messages[messages.length - 1];

        // Get user info from API or fallback to StreamChat data
        const apiUser = userMap[otherUserId];
        const chatUser = otherMember?.user;

        return {
          id: channel.id,
          otherUser: apiUser || {
            id: otherUserId || 'unknown',
            firstName: chatUser?.name?.split(' ')[0] || chatUser?.name || 'Unknown',
            lastName: chatUser?.name?.split(' ').slice(1).join(' ') || '',
            imageUrl: chatUser?.image || null,
          },
          lastMessage: lastMessage?.text || 'No messages yet',
          lastMessageTime: lastMessage?.created_at ? (() => {
            const ts = lastMessage.created_at;
            if (typeof ts === 'number') {
              return new Date(ts > 9999999999 ? ts : ts * 1000);
            }
            return new Date(ts);
          })() : new Date(),
          unreadCount: channel.countUnread() || 0,
        };
      });

      // Deduplicate by otherUser.id - keep only one conversation per user
      const uniqueConvs = [];
      const seenUsers = new Set();
      for (const conv of convs) {
        const userId = conv.otherUser?.id;
        if (userId && !seenUsers.has(userId)) {
          seenUsers.add(userId);
          uniqueConvs.push(conv);
        }
      }
      
      setConversations(uniqueConvs);
      
      // Save to localStorage for offline access
      localStorage.setItem(`conversations_${user.id}`, JSON.stringify(uniqueConvs));
    } catch (error) {
      console.error("Error loading conversations:", error);
      // Fallback to localStorage
      const storedConversations = localStorage.getItem(`conversations_${user.id}`);
      if (storedConversations) {
        setConversations(JSON.parse(storedConversations));
      }
    } finally {
      setLoading(false);
    }
  };

  const refreshConversations = async () => {
    setLoading(true);
    try {
      const streamClient = StreamChat.getInstance(apiKey);
      const tokenResponse = await fetch("/api/stream-token", { method: "POST" });
      const { token } = await tokenResponse.json();
      
      await streamClient.connectUser(
        { id: user.id, name: user.firstName || user.username || "User", image: user.imageUrl },
        token
      );
      
      const channels = await streamClient.queryChannels(
        { type: 'messaging', members: { $in: [user.id] } },
        { last_message_at: -1 },
        { limit: 50 }
      );
      
      const convs = channels.map(channel => {
        const state = channel.state;
        const members = Object.values(state.members || {});
        const otherMember = members.find(m => m.user.id !== user.id);
        const messages = state.messages || [];
        const lastMessage = messages[messages.length - 1];
        
        return {
          id: channel.id,
          otherUser: otherMember?.user || { id: 'unknown', firstName: 'Unknown', lastName: '', imageUrl: null },
          lastMessage: lastMessage?.text || 'No messages yet',
          lastMessageTime: lastMessage?.created_at ? (() => {
            const ts = lastMessage.created_at;
            if (typeof ts === 'number') {
              return new Date(ts > 9999999999 ? ts : ts * 1000);
            }
            return new Date(ts);
          })() : null,
          unreadCount: channel.countUnread() || 0,
        };
      });
      
      // Deduplicate by otherUser.id - keep only one conversation per user
      const uniqueConvs = [];
      const seenUsers = new Set();
      for (const conv of convs) {
        const userId = conv.otherUser?.id;
        if (userId && !seenUsers.has(userId)) {
          seenUsers.add(userId);
          uniqueConvs.push(conv);
        }
      }
      
      setConversations(uniqueConvs);
      localStorage.setItem(`conversations_${user.id}`, JSON.stringify(uniqueConvs));
    } catch (error) {
      console.error("Error refreshing conversations:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (dateInput) => {
    if (!dateInput) return '';
    
    let date;
    if (dateInput instanceof Date) {
      date = dateInput;
    } else if (typeof dateInput === 'string') {
      // Handle ISO string or Unix timestamp in string format
      const parsed = parseInt(dateInput);
      if (!isNaN(parsed) && dateInput.length <= 13) {
        // Likely a Unix timestamp in milliseconds or seconds
        date = new Date(parsed > 9999999999 ? parsed : parsed * 1000);
      } else {
        date = new Date(dateInput);
      }
    } else if (typeof dateInput === 'number') {
      // Unix timestamp - check if seconds or milliseconds
      date = new Date(dateInput > 9999999999 ? dateInput : dateInput * 1000);
    } else {
      return '';
    }
    
    // Check if date is valid
    if (isNaN(date.getTime())) {
      return '';
    }
    
    const now = new Date();
    const diff = now - date;

    if (diff < 0) {
      // Future date, show time
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diff < 1000 * 60 * 60) {
      const minutes = Math.floor(diff / (1000 * 60));
      return `${minutes}m ago`;
    } else if (diff < 1000 * 60 * 60 * 24) {
      const hours = Math.floor(diff / (1000 * 60 * 60));
      return `${hours}h ago`;
    } else if (diff < 1000 * 60 * 60 * 24 * 7) {
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      return `${days}d ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  if (!isLoaded) {
    return (
      <div className="min-h-screen pt-16 flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4 animate-pulse">⏳</div>
          <p className="text-gray-600 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen pt-16 flex items-center justify-center">
        <div className="text-center max-w-md p-8 bg-white dark:bg-gray-800 rounded-2xl shadow-xl">
          <div className="text-6xl mb-4">🔒</div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Sign In Required
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Please sign in to view your messages
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen neon-bg pt-14 sm:pt-16">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-r from-blue-700 via-cyan-600 to-blue-700 py-12 sm:py-14">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-10 left-10 w-32 h-32 sm:w-40 sm:h-40 bg-white rounded-full filter blur-3xl animate-pulse"></div>
          <div className="absolute bottom-10 right-10 w-32 h-32 sm:w-40 sm:h-40 bg-cyan-400 rounded-full filter blur-3xl animate-pulse"></div>
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-2 neon-blue">
              Messages
            </h1>
            <p className="text-white/90">
              Your conversations
            </p>
          </div>
          <button
            onClick={refreshConversations}
            className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
            title="Refresh conversations"
          >
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
        </div>
      </div>

      {/* Conversations List */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="text-4xl mb-4 animate-pulse">⏳</div>
              <p className="text-gray-400">Loading...</p>
            </div>
          </div>
        ) : conversations.length === 0 ? (
          <div className="text-center py-20">
            <svg className="w-16 h-16 mx-auto text-gray-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            <h3 className="text-xl font-bold text-white mb-2">
              No messages yet
            </h3>
            <p className="text-gray-400 mb-6">
              Start a conversation by visiting a user&apos;s profile
            </p>
            <Link
              href="/users"
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg font-medium hover:shadow-lg transition-all duration-300"
            >
              Browse Users
            </Link>
          </div>
        ) : (
          <div className="space-y-3 sm:space-y-4">
            {conversations.map((conv) => (
              <div
                key={conv.id}
                onClick={() => window.location.href = `/messages/${conv.otherUser?.id}`}
                className="block group cursor-pointer"
              >
                <div className="bg-[#0f0f1a] rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden border border-blue-500/20 hover:border-cyan-400/50">
                  <div className="flex items-center p-4">
                    {/* Avatar - Clickable to view profile */}
                    <div
                      onClick={(e) => { e.stopPropagation(); window.location.href = `/profile/${conv.otherUser?.id}`; }}
                      className="relative flex-shrink-0 hover:opacity-80 transition-opacity cursor-pointer"
                    >
                      <div className="w-12 h-12 rounded-full overflow-hidden bg-[#0a0a0f] border border-blue-500/30">
                        {conv.otherUser?.imageUrl ? (
                          <img
                            src={conv.otherUser.imageUrl}
                            alt={conv.otherUser.username}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-lg font-bold text-blue-400">
                            {conv.otherUser?.firstName?.charAt(0) || '?'}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 ml-4 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <div
                          onClick={(e) => { e.stopPropagation(); window.location.href = `/profile/${conv.otherUser?.id}`; }}
                          className="hover:opacity-80 transition-opacity cursor-pointer"
                        >
                          <h3 className="text-lg font-semibold text-white truncate group-hover:text-cyan-400 transition-colors">
                            {conv.otherUser?.firstName} {conv.otherUser?.lastName}
                          </h3>
                        </div>
                        <span className="text-sm text-gray-500">
                          {formatTime(conv.lastMessageTime)}
                        </span>
                      </div>
                      <p className="text-sm text-gray-400 truncate">
                        {conv.lastMessage || 'No messages yet'}
                      </p>
                    </div>

                    {/* Unread Badge */}
                    {conv.unreadCount > 0 && (
                      <div className="flex-shrink-0 ml-4">
                        <span className="px-3 py-1 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-full text-sm font-medium">
                          {conv.unreadCount}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
