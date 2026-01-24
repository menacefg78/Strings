"use client";

import { useState, useEffect } from "react";
import { useUser, UserButton } from "@clerk/nextjs";
import { useRouter } from "next/navigation";

export default function ProfileHeader({ user, profileData, onEdit, isCurrentUser = false, initialIsFollowing = false }) {
  const router = useRouter();
  const { user: clerkUser } = useUser();
  const [isFollowing, setIsFollowing] = useState(initialIsFollowing);
  const [followersCount, setFollowersCount] = useState(profileData.followersCount || 0);
  const [followingCount, setFollowingCount] = useState(profileData.followingCount || 0);
  const [loading, setLoading] = useState(false);
  const [bannerUrl, setBannerUrl] = useState(null);
  const [imageUrl, setImageUrl] = useState(null);

  useEffect(() => {
    // Debug logging
    console.log('ProfileHeader - isCurrentUser:', isCurrentUser);
    console.log('ProfileHeader - profileData.bannerUrl:', profileData.bannerUrl);
    console.log('ProfileHeader - profileData.imageUrl:', profileData.imageUrl);

    // Banner is stored in MongoDB only, not in Clerk
    setBannerUrl(profileData.bannerUrl || null);
    // For image, use profileData first, then Clerk as fallback
    setImageUrl(profileData.imageUrl || profileData.profilePhoto || clerkUser?.imageUrl || null);
  }, [isCurrentUser, profileData, clerkUser]);

  // Check if current user is following this profile
  useEffect(() => {
    if (!isCurrentUser && profileData.clerkId && clerkUser) {
      const checkFollowStatus = async () => {
        try {
          const response = await fetch(`/api/users/follow?userId=${clerkUser.id}`);
          if (response.ok) {
            const data = await response.json();
            const followingIds = data.following.map(u => u.clerkId || u.id);
            setIsFollowing(followingIds.includes(profileData.clerkId));
          }
        } catch (error) {
          console.error('Error checking follow status:', error);
        }
      };
      checkFollowStatus();
    }
  }, [isCurrentUser, profileData, clerkUser]);

  const handleFollow = async () => {
    if (!user || isCurrentUser) return;
    
    setLoading(true);
    try {
      const action = isFollowing ? 'unfollow' : 'follow';
      const response = await fetch('/api/users/follow', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          targetUserId: profileData.clerkId || profileData.id,
          action,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setIsFollowing(!isFollowing);
        setFollowersCount(data.followersCount);
        setFollowingCount(data.followingCount);
      }
    } catch (error) {
      console.error('Follow error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFollowersClick = () => {
    if (profileData.clerkId) {
      router.push(`/profile/${profileData.clerkId}/followers`);
    }
  };

  const handleFollowingClick = () => {
    if (profileData.clerkId) {
      router.push(`/profile/${profileData.clerkId}/following`);
    }
  };

  return (
    <div className="relative">
      {/* Banner Image */}
      <div className="h-32 bg-gradient-to-r from-blue-700 via-cyan-600 to-blue-700 relative">
        {bannerUrl && (
          <img
            src={bannerUrl}
            alt="Banner"
            className="w-full h-full object-cover"
          />
        )}
      </div>

      {/* Profile Picture and Info */}
      <div className="px-6 md:p-8 -mt-16 relative">
        <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
          {/* Avatar */}
          <div className="relative">
            <div className="w-24 sm:w-28 h-24 sm:h-28 rounded-full overflow-hidden border-4 border-[#0f0f1a] shadow-lg bg-[#0a0a0f]">
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt={profileData.username}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-3xl font-bold text-blue-400">
                  {profileData.username?.charAt(0) || '?'}
                </div>
              )}
            </div>
            {/* Online indicator */}
            <div className="absolute bottom-2 right-2 w-5 h-5 bg-green-500 rounded-full border-2 border-[#0f0f1a]"></div>
          </div>

          {/* User Info */}
          <div className="flex-1 text-center md:text-left pt-2">
            <div className="flex flex-col md:flex-row md:items-center gap-2 mb-2">
              <h1 className="text-2xl md:text-3xl font-bold text-white">
                {profileData.username || 'User'}
              </h1>
            </div>
            <p className="text-gray-400">
              @{profileData.username || 'user'}
            </p>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3 pt-2">
            {isCurrentUser ? (
              <button
                onClick={onEdit}
                className="px-5 sm:px-6 py-2 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg font-medium hover:shadow-lg transition-all duration-300 text-sm sm:text-base"
              >
                Edit Profile
              </button>
            ) : (
              <button
                onClick={handleFollow}
                disabled={loading}
                className={`px-5 sm:px-6 py-2 rounded-lg font-medium transition-all duration-300 text-sm sm:text-base ${
                  isFollowing
                    ? 'bg-[#0a0a0f] text-white border border-blue-500/30 hover:border-red-500/50'
                    : 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white hover:shadow-lg'
                }`}
              >
                {loading ? '...' : isFollowing ? 'Unfollow' : 'Follow'}
              </button>
            )}
            <UserButton afterSignOutUrl="/" />
          </div>
        </div>

        {/* Quick Stats */}
        <div className="mt-6 pt-6 border-t border-blue-500/20">
          <div className="flex flex-wrap justify-center md:justify-start gap-6 sm:gap-8">
            <div
              className="text-center cursor-pointer hover:opacity-80 transition-opacity"
              onClick={handleFollowersClick}
            >
              <div className="text-2xl font-bold text-cyan-400">{followersCount}</div>
              <div className="text-sm text-gray-400">Followers</div>
            </div>
            <div
              className="text-center cursor-pointer hover:opacity-80 transition-opacity"
              onClick={handleFollowingClick}
            >
              <div className="text-2xl font-bold text-blue-400">{followingCount}</div>
              <div className="text-sm text-gray-400">Following</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
