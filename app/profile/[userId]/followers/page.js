"use client";

import { useState, useEffect } from "react";
import { useUser } from "@clerk/nextjs";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

export default function FollowersPage() {
  const { user: currentUser, isLoaded: isCurrentUserLoaded } = useUser();
  const params = useParams();
  const router = useRouter();
  const userId = params.userId;

  const [followers, setFollowers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFollowers = async () => {
      if (!userId) return;

      try {
        const response = await fetch(`/api/users/follow?userId=${userId}`);
        if (response.ok) {
          const data = await response.json();
          setFollowers(data.followers || []);
        }
      } catch (error) {
        console.error('Error fetching followers:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchFollowers();
  }, [userId]);

  if (!isCurrentUserLoaded || loading) {
    return (
      <div className="min-h-screen neon-bg pt-14 sm:pt-16 flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4 animate-pulse">⏳</div>
          <p className="text-gray-400">Loading followers...</p>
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
          <h1 className="text-2xl font-bold text-white">Followers</h1>
        </div>

        {/* Followers List */}
        <div className="bg-[#0f0f1a] rounded-2xl shadow-xl overflow-hidden border border-blue-500/20">
          {followers.length === 0 ? (
            <div className="p-8 text-center">
              <div className="text-6xl mb-4">👥</div>
              <h2 className="text-xl font-bold text-white mb-2">
                No Followers Yet
              </h2>
              <p className="text-gray-400 mb-6">
                When someone follows this user, they&apos;ll appear here.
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
              {followers.map((follower) => (
                <div
                  key={follower.id || follower._id}
                  className="p-4 flex items-center gap-4 hover:bg-[#1a1a2e] transition-colors cursor-pointer"
                  onClick={() => router.push(`/profile/${follower.clerkId || follower.id}`)}
                >
                  {/* Avatar */}
                  <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-blue-500/30">
                    {follower.profilePhoto || follower.imageUrl ? (
                      <img
                        src={follower.profilePhoto || follower.imageUrl}
                        alt={follower.username || follower.displayName || 'User'}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xl font-bold text-blue-400">
                        {(follower.username || follower.displayName || 'U')?.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1">
                    <h3 className="text-white font-medium">
                      {follower.displayName || follower.username || 'User'}
                    </h3>
                    <p className="text-sm text-gray-400">
                      @{follower.username || 'user'}
                    </p>
                  </div>

                  {/* Follow Button (if not current user) */}
                  {currentUser && currentUser.id !== (follower.clerkId || follower.id) && (
                    <button
                      className="px-4 py-2 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg text-sm font-medium hover:shadow-lg transition-all duration-300"
                      onClick={(e) => {
                        e.stopPropagation();
                        // TODO: Add follow/unfollow functionality
                      }}
                    >
                      Follow Back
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
