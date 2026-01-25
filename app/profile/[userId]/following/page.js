"use client";

import { useState, useEffect } from "react";
import { useUser } from "@clerk/nextjs";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

export default function FollowingPage() {
  const { user: currentUser, isLoaded: isCurrentUserLoaded } = useUser();
  const params = useParams();
  const router = useRouter();
  const userId = params.userId;

  const [following, setFollowing] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFollowing = async () => {
      if (!userId) return;

      try {
        const response = await fetch(`/api/users/follow?userId=${userId}`);
        if (response.ok) {
          const data = await response.json();
          setFollowing(data.following || []);
        }
      } catch (error) {
        console.error('Error fetching following:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchFollowing();
  }, [userId]);

  if (!isCurrentUserLoaded || loading) {
    return (
      <div className="min-h-screen neon-bg pt-14 sm:pt-16 flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4 animate-pulse">⏳</div>
          <p className="text-gray-400">Loading following...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen neon-bg pt-14 sm:pt-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => router.back()}
            className="p-2 hover:bg-[#1a1a2e] rounded-lg transition-colors"
          >
            <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-2xl font-bold text-white">Following</h1>
        </div>

        {/* Following List */}
        <div className="bg-[#0f0f1a] rounded-2xl shadow-xl overflow-hidden border border-blue-500/20">
          {following.length === 0 ? (
            <div className="p-8 text-center">
              <div className="text-6xl mb-4">👤</div>
              <h2 className="text-xl font-bold text-white mb-2">
                Not Following Anyone Yet
              </h2>
              <p className="text-gray-400 mb-6">
                When this user follows someone, they&apos;ll appear here.
              </p>
              <Link
                href="/users"
                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg font-medium hover:shadow-lg transition-all duration-300"
              >
                Browse Users
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-blue-500/20">
              {following.map((followedUser) => (
                <div
                  key={followedUser.id || followedUser._id}
                  className="p-4 flex items-center gap-4 hover:bg-[#1a1a2e] transition-colors cursor-pointer"
                  onClick={() => router.push(`/profile/${followedUser.clerkId || followedUser.id}`)}
                >
                  {/* Avatar */}
                  <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-blue-500/30">
                    {followedUser.profilePhoto || followedUser.imageUrl ? (
                      <img
                        src={followedUser.profilePhoto || followedUser.imageUrl}
                        alt={followedUser.username || followedUser.displayName || 'User'}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xl font-bold text-blue-400">
                        {(followedUser.username || followedUser.displayName || 'U')?.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1">
                    <h3 className="text-white font-medium">
                      {followedUser.displayName || followedUser.username || 'User'}
                    </h3>
                    <p className="text-sm text-gray-400">
                      @{followedUser.username || 'user'}
                    </p>
                  </div>

                  {/* Unfollow Button (if current user is viewing their own list) */}
                  {currentUser && currentUser.id === userId && (
                    <button
                      className="px-4 py-2 bg-[#0a0a0f] text-gray-300 rounded-lg text-sm font-medium hover:bg-red-600/20 hover:text-red-400 transition-colors border border-blue-500/30"
                      onClick={(e) => {
                        e.stopPropagation();
                        // TODO: Add unfollow functionality
                      }}
                    >
                      Unfollow
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
