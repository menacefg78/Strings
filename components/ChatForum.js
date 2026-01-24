"use client";
import { useState, useEffect, useRef, useCallback } from 'react';
import { useUser } from '@clerk/nextjs';
import { StreamChat } from 'stream-chat';
import { Chat, Channel, ChannelHeader, MessageInput, MessageList, Thread, Window } from 'stream-chat-react';
import 'stream-chat-react/dist/css/v2/index.css';
import Link from 'next/link';

const apiKey = 'apwdsd3fhp69';

export default function ChatForum({ forum }) {
  const { user, isLoaded } = useUser();
  const [client, setClient] = useState(null);
  const [channel, setChannel] = useState(null);
  const [error, setError] = useState(null);
  const [isMember, setIsMember] = useState(false);
  const [joining, setJoining] = useState(false);
  const [channelMembers, setChannelMembers] = useState([]);
  const [showShare, setShowShare] = useState(false);
  const initializedRef = useRef(false);

  // Sanitize slug for use as channel ID (Stream Chat has restrictions)
  const sanitizeForChannelId = (slug) => {
    return slug
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
  };

  // Get channel ID from forum slug
  const getChannelId = () => {
    if (!forum || !forum.slug) return null;
    return `forum-${sanitizeForChannelId(forum.slug)}`;
  };

  // Join forum and track message
  const joinForum = useCallback(async () => {
    if (!user || !forum) return;
    
    try {
      // Join the forum
      await fetch('/api/forums', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ forumSlug: forum.slug }),
      });
    } catch (err) {
      console.warn('Failed to join forum:', err);
    }
  }, [user, forum]);

  // Track new messages
  const trackMessage = useCallback(async (message) => {
    if (!user || !forum || !message) return;
    
    try {
      await fetch('/api/forums/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          forumSlug: forum.slug,
          messageContent: message.text || '',
          messageId: message.id,
        }),
      });
    } catch (err) {
      console.warn('Failed to track message:', err);
    }
  }, [user, forum]);

  // Check if user is a member
  const checkMembership = useCallback(async () => {
    if (!user || !forum) return;
    
    try {
      const response = await fetch(`/api/forums/check?slug=${forum.slug}`);
      const data = await response.json();
      setIsMember(data.isMember || false);
    } catch (err) {
      console.warn('Failed to check membership:', err);
    }
  }, [user, forum]);

  // Join forum
  const handleJoin = async () => {
    if (!user || joining) return;
    setJoining(true);
    
    try {
      await joinForum();
      setIsMember(true);
      
      // Notify other members
      await fetch('/api/notifications/forum', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          forumSlug: forum.slug,
          forumTitle: forum.title,
          action: 'join',
          fromUserId: user.id,
          fromUsername: user.firstName || user.username,
        }),
      });
    } catch (err) {
      console.error('Failed to join forum:', err);
    } finally {
      setJoining(false);
    }
  };

  // Leave forum
  const handleLeave = async () => {
    if (!user) return;
    
    try {
      await fetch('/api/forums/leave', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ forumSlug: forum.slug }),
      });
      setIsMember(false);
    } catch (err) {
      console.error('Failed to leave forum:', err);
    }
  };

  useEffect(() => {
    if (!user || !isLoaded || !forum) return;

    let streamClient;

    const initChat = async () => {
      try {
        initializedRef.current = true;
        
        // Check membership first
        await checkMembership();

        streamClient = StreamChat.getInstance(apiKey);

        const response = await fetch('/api/stream-token', {
          method: 'POST',
        });

        if (!response.ok) {
          throw new Error('Failed to fetch token');
        }

        const { token } = await response.json();

        await streamClient.connectUser(
          {
            id: user.id,
            name: user.firstName || user.username || 'User',
            image: user.imageUrl,
          },
          token
        );

        // Join the forum if not already a member
        if (!isMember) {
          await joinForum();
        }

        // Setup channel on server side to ensure proper permissions
        const channelId = getChannelId();
        try {
          await fetch('/api/stream-channel', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              forumSlug: channelId,
              forumTitle: forum.title,
            }),
          });
        } catch (setupError) {
          console.warn('Channel setup warning:', setupError);
        }

        // Create channel with forum-specific name - public channel for anyone to join
        const channel = streamClient.channel('messaging', channelId, {
          name: forum.title,
          image: `https://getstream.io/random_png/?name=${encodeURIComponent(forum.title)}`,
          invite: 'none',
        });

        await channel.watch();

        // Get channel members for mentions
        try {
          const members = await channel.queryMembers();
          setChannelMembers(members.members || []);
        } catch (membersError) {
          console.warn('Failed to query members:', membersError);
        }

        // Listen for new messages
        channel.on('message.new', async (event) => {
          if (event.message && event.message.user.id !== user.id) {
            // Track message from other users
            await trackMessage(event.message);
          }
        });

        setClient(streamClient);
        setChannel(channel);
      } catch (err) {
        console.error('Chat initialization error:', err);
        setError(err.message);
      }
    };

    initChat();

    return () => {
      // Cleanup
    };
  }, [user, isLoaded, forum, joinForum, trackMessage, isMember, checkMembership]);

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen pt-16">
        <div className="text-center max-w-md p-8 bg-red-50 dark:bg-red-900/20 rounded-lg">
          <div className="text-4xl mb-4">❌</div>
          <p className="text-red-600 dark:text-red-400 font-semibold mb-2">Chat Error</p>
          <p className="text-gray-600 dark:text-gray-400 text-sm">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-screen pt-16">
        <div className="text-center">
          <div className="text-4xl mb-4 animate-pulse">⏳</div>
          <p className="text-gray-600 dark:text-gray-400">Loading user...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center h-screen pt-16">
        <div className="text-center">
          <div className="text-4xl mb-4">🔒</div>
          <p className="text-gray-600 dark:text-gray-400">Please sign in to access chat</p>
        </div>
      </div>
    );
  }

  if (!client || !channel) {
    return (
      <div className="flex items-center justify-center h-screen pt-16">
        <div className="text-center">
          <div className="text-4xl mb-4 animate-pulse">💬</div>
          <p className="text-gray-600 dark:text-gray-400">Connecting to chat...</p>
        </div>
      </div>
    );
  }

  // Format number for display
  const formatNumber = (num) => {
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  return (
    <div className="min-h-screen neon-bg pt-14 sm:pt-16">
      {/* Custom Header */}
      <div className={`bg-gradient-to-r ${forum.gradient} text-white py-5 sm:py-6 shadow-lg`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3 sm:gap-4">
              <Link
                href="/forums"
                className="text-white/80 hover:text-white transition-colors"
              >
                <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </Link>
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-[#0a0a0f] rounded-xl flex items-center justify-center border border-white/20 overflow-hidden">
                  {forum.customImage ? (
                    <img src={forum.customImage} alt={forum.title} className="w-full h-full object-cover" />
                  ) : (
                    <svg className="w-5 h-5 sm:w-6 sm:h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                    </svg>
                  )}
                </div>
                <div>
                  <h1 className="text-lg sm:text-2xl font-bold">{forum.title}</h1>
                  <p className="text-xs sm:text-sm text-white/80">{forum.description}</p>
                </div>
              </div>
            </div>
            
            {/* Stats and Actions */}
            <div className="flex items-center justify-between sm:justify-end gap-4">
              {/* Member and Message Counts */}
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-1">
                  <svg className="w-4 h-4 text-white/80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  <span className="text-white/90">{formatNumber(channelMembers.length || forum.membersCount || 0)}</span>
                </div>
                <div className="flex items-center gap-1">
                  <svg className="w-4 h-4 text-white/80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                  <span className="text-white/90">{formatNumber(forum.messageCount || 0)}</span>
                </div>
              </div>
              
              {/* Join/Leave Button */}
              {isLoaded && user && (
                <div className="flex items-center gap-2">
                  {isMember ? (
                    <button
                      onClick={handleLeave}
                      className="px-4 py-2 bg-red-500/20 border border-red-500/50 rounded-lg text-sm font-semibold hover:bg-red-500/30 transition-colors"
                    >
                      Leave
                    </button>
                  ) : (
                    <button
                      onClick={handleJoin}
                      disabled={joining}
                      className="px-4 py-2 bg-green-500/20 border border-green-500/50 rounded-lg text-sm font-semibold hover:bg-green-500/30 transition-colors disabled:opacity-50"
                    >
                      {joining ? 'Joining...' : 'Join'}
                    </button>
                  )}
                </div>
              )}
              
              {/* Share Button */}
              <div className="relative">
                <button
                  onClick={() => setShowShare(!showShare)}
                  className="p-2 text-white/80 hover:text-white transition-colors"
                  title="Share forum"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                  </svg>
                </button>
                
                {showShare && (
                  <div className="absolute right-0 mt-2 w-64 bg-[#0f0f1a] rounded-lg shadow-xl border border-blue-500/30 p-3 z-50">
                    <p className="text-xs text-gray-400 mb-2">Share this forum:</p>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        readOnly
                        value={`${typeof window !== 'undefined' ? window.location.origin : ''}/forum/${forum.slug}`}
                        className="flex-1 px-2 py-1 bg-[#0a0a0f] border border-blue-500/30 rounded text-xs text-white"
                      />
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(`${window.location.origin}/forum/${forum.slug}`);
                          setShowShare(false);
                        }}
                        className="px-2 py-1 bg-blue-500/20 border border-blue-500/50 rounded text-xs text-white hover:bg-blue-500/30 transition-colors"
                      >
                        Copy
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Chat Interface */}
      <div className="h-[calc(100vh-140px)] sm:h-[calc(100vh-180px)]">
        <Chat client={client} theme="str-chat__theme-dark">
          <Channel channel={channel}>
            <Window>
              <ChannelHeader />
              <MessageList />
              <MessageInput
                mentionUsers={channelMembers.map(m => ({
                  id: m.user_id,
                  name: m.user?.name || m.user_id,
                }))}
                placeholder="Type a message... Use @ to mention"
              />
            </Window>
            <Thread />
          </Channel>
        </Chat>
      </div>
    </div>
  );
}
