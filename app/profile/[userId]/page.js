"use client";

import { useState, useEffect } from "react";
import { useUser, useClerk } from "@clerk/nextjs";
import { useParams } from "next/navigation";
import Link from "next/link";
import ProfileHeader from "@/components/profile/ProfileHeader";

export default function UserProfilePage() {
  const { user: currentUser, isLoaded: isCurrentUserLoaded } = useUser();
  const { openUserProfile } = useClerk();
  const params = useParams();
  const userId = params.userId;

  const [profileUser, setProfileUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isCurrentUser, setIsCurrentUser] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followersCount, setFollowersCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);

  useEffect(() => {
    if (isCurrentUserLoaded && userId) {
      setIsCurrentUser(currentUser?.id === userId);
    }
  }, [isCurrentUserLoaded, userId, currentUser]);

  useEffect(() => {
    const fetchUserProfile = async () => {
      if (!userId) return;

      try {
        // If it's the current user, fetch from our profile API
        if (currentUser?.id === userId) {
          const response = await fetch('/api/users/profile');
          if (response.ok) {
            const data = await response.json();
            setProfileUser(data);
            setFollowersCount(data.followersCount || 0);
            setFollowingCount(data.followingCount || 0);
          } else {
            // Fallback to Clerk data
            setProfileUser({
              id: currentUser.id,
              clerkId: currentUser.id,
              firstName: currentUser.firstName,
              lastName: currentUser.lastName,
              username: currentUser.username,
              imageUrl: currentUser.imageUrl,
              bio: currentUser.publicMetadata?.bio || "",
              favoriteGenres: currentUser.publicMetadata?.favoriteGenres || [],
              bannerUrl: currentUser.bannerUrl || null,
              followersCount: 0,
              followingCount: 0,
            });
          }
          setLoading(false);
          return;
        }

        // Fetch other user from users API (Clerk data)
        const usersResponse = await fetch(`/api/users?ids=${userId}`);
        let foundUser = null;
        if (usersResponse.ok) {
          const usersData = await usersResponse.json();
          if (usersData.users && usersData.users.length > 0) {
            foundUser = usersData.users.find(u => u.id === userId);
          }
        }

        // Also fetch user data from MongoDB (for bannerUrl and other custom fields)
        let mongoUser = null;
        try {
          const mongoResponse = await fetch(`/api/users/profile?clerkId=${userId}`);
          if (mongoResponse.ok) {
            mongoUser = await mongoResponse.json();
          }
        } catch (mongoError) {
          console.error('Error fetching MongoDB user:', mongoError);
        }

        if (foundUser) {
          // Use Clerk data as base, but override with MongoDB data where available
          setProfileUser({
            id: foundUser.id,
            clerkId: foundUser.id,
            firstName: foundUser.firstName || '',
            lastName: foundUser.lastName || '',
            username: foundUser.username || 'User',
            imageUrl: foundUser.imageUrl || null,
            bio: foundUser.bio || '',
            favoriteGenres: foundUser.favoriteGenres || [],
            // Use MongoDB bannerUrl if available, otherwise null
            bannerUrl: mongoUser?.bannerUrl || null,
            followersCount: mongoUser?.followersCount || foundUser.followersCount || 0,
            followingCount: mongoUser?.followingCount || foundUser.followingCount || 0,
          });
          setFollowersCount(mongoUser?.followersCount || foundUser.followersCount || 0);
          setFollowingCount(mongoUser?.followingCount || foundUser.followingCount || 0);
        }
      } catch (error) {
        console.error("Error fetching user profile:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserProfile();
  }, [userId, currentUser]);

  // Check if current user is following this profile
  useEffect(() => {
    if (!isCurrentUser && profileUser?.clerkId && currentUser) {
      const checkFollowStatus = async () => {
        try {
          const response = await fetch(`/api/users/follow?userId=${currentUser.id}`);
          if (response.ok) {
            const data = await response.json();
            const followingIds = data.following.map(u => u.clerkId || u.id);
            setIsFollowing(followingIds.includes(profileUser.clerkId));
          }
        } catch (error) {
          console.error('Error checking follow status:', error);
        }
      };
      checkFollowStatus();
    }
  }, [isCurrentUser, profileUser, currentUser]);

  const handleFollow = async () => {
    if (!currentUser || isCurrentUser || !profileUser) return;

    setLoading(true);
    try {
      const action = isFollowing ? 'unfollow' : 'follow';
      const response = await fetch('/api/users/follow', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          targetUserId: profileUser.clerkId,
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

  if (!isCurrentUserLoaded || loading) {
    return (
      <div className="min-h-screen neon-bg pt-14 sm:pt-16 flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4 animate-pulse">⏳</div>
          <p className="text-gray-400">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (!profileUser) {
    return (
      <div className="min-h-screen neon-bg pt-14 sm:pt-16 flex items-center justify-center">
        <div className="text-center max-w-md p-8 bg-[#0f0f1a] rounded-2xl shadow-xl border border-blue-500/20">
          <div className="text-6xl mb-4">👤</div>
          <h2 className="text-2xl font-bold text-white mb-2">
            User Not Found
          </h2>
          <p className="text-gray-400 mb-6">
            This user profile doesn&apos;t exist or has been removed.
          </p>
          <Link
            href="/users"
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg font-medium hover:shadow-lg transition-all duration-300"
          >
            Browse Users
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen neon-bg pt-14 sm:pt-16">
      {/* Profile Header with Follow Button */}
      <ProfileHeader
        user={currentUser}
        profileData={{
          ...profileUser,
          followersCount,
          followingCount,
        }}
        initialIsFollowing={isFollowing}
        onEdit={() => window.location.href = '/profile'}
        isCurrentUser={isCurrentUser}
      />

      {/* Profile Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <div className="bg-[#0f0f1a] rounded-2xl shadow-xl overflow-hidden border border-blue-500/20 mt-6">
          {/* Bio Section */}
          <div className="p-4 sm:p-6 border-t border-blue-500/20">
            <h3 className="text-base sm:text-lg font-semibold text-white mb-2 sm:mb-3">
              About
            </h3>
            <p className="text-gray-400">
              {profileUser.bio || 'No bio yet'}
            </p>
          </div>

          {/* Favorite Genres */}
          {profileUser.favoriteGenres && profileUser.favoriteGenres.length > 0 && (
            <div className="p-4 sm:p-6 border-t border-blue-500/20">
              <h3 className="text-base sm:text-lg font-semibold text-white mb-2 sm:mb-3">
                Favorite Genres
              </h3>
              <div className="flex flex-wrap gap-2">
                {profileUser.favoriteGenres.map((genre, index) => (
                  <span
                    key={index}
                    className="px-3 sm:px-4 py-1.5 sm:py-2 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-full text-xs sm:text-sm font-medium"
                  >
                    {genre}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* User ID */}
          <div className="p-4 sm:p-6 border-t border-blue-500/20">
            <p className="text-xs text-gray-500 mb-1">User ID</p>
            <p className="text-sm text-gray-400 font-mono">{profileUser.id}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
