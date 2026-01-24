"use client";

import { useState, useEffect } from "react";
import { useUser } from "@clerk/nextjs";
import ProfileHeader from "@/components/profile/ProfileHeader";
import EditProfileModal from "@/components/profile/EditProfileModal";

export default function ProfilePage() {
  const { user, isLoaded } = useUser();
  const [isEditing, setIsEditing] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState("");
  const [profileData, setProfileData] = useState({
    username: "",
    bio: "",
    favoriteGenres: [],
    imageUrl: null,
    bannerUrl: null,
    followersCount: 0,
    followingCount: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      if (isLoaded && user) {
        console.log('Fetching profile for user:', user.id);

        // First, try to load from localStorage for instant display
        const cachedData = localStorage.getItem(`profile_${user.id}`);
        if (cachedData) {
          try {
            const parsed = JSON.parse(cachedData);
            console.log('Loaded from cache:', parsed);
            setProfileData({
              username: parsed.username || user.username || "MusicLover",
              bio: parsed.bio || user.publicMetadata?.bio || "",
              favoriteGenres: parsed.favoriteGenres || user.publicMetadata?.favoriteGenres || [],
              imageUrl: parsed.imageUrl || user.imageUrl || null,
              // Banner is stored in MongoDB only, not in Clerk
              bannerUrl: parsed.bannerUrl || null,
              followersCount: parsed.followersCount || 0,
              followingCount: parsed.followingCount || 0,
            });
          } catch (e) {
            console.error('Error parsing cached profile:', e);
          }
        } else {
          console.log('No cached data found');
        }

        // Then fetch from API to update
        try {
          const response = await fetch('/api/users/profile');
          if (response.ok) {
            const data = await response.json();
            console.log('API response - bannerUrl:', data.bannerUrl ? data.bannerUrl.substring(0, 100) + '...' : null);
            const newProfileData = {
              username: data.username || user.username || "MusicLover",
              bio: data.bio || user.publicMetadata?.bio || "",
              favoriteGenres: data.favoriteGenres || user.publicMetadata?.favoriteGenres || [],
              // Use MongoDB data first, then Clerk as fallback
              imageUrl: data.imageUrl || user.imageUrl || null,
              // Banner is stored in MongoDB only, not in Clerk
              bannerUrl: data.bannerUrl || null,
              followersCount: data.followersCount || 0,
              followingCount: data.followingCount || 0,
            };
            setProfileData(newProfileData);
            // Cache to localStorage
            localStorage.setItem(`profile_${user.id}`, JSON.stringify(newProfileData));
            console.log('Saved to localStorage - bannerUrl:', newProfileData.bannerUrl ? newProfileData.bannerUrl.substring(0, 100) + '...' : null);
          }
        } catch (error) {
          console.error('Error fetching profile:', error);
        }
        setLoading(false);
      }
    };

    fetchProfile();
  }, [isLoaded, user]);

  const handleSaveProfile = async (newData) => {
    // Update local state - preserve existing values if new ones aren't provided
    const updatedData = {
      username: newData.username !== undefined ? newData.username : profileData.username,
      bio: newData.bio !== undefined ? newData.bio : profileData.bio,
      favoriteGenres: newData.favoriteGenres !== undefined ? newData.favoriteGenres : profileData.favoriteGenres,
      imageUrl: newData.imageUrl !== undefined ? newData.imageUrl : profileData.imageUrl,
      bannerUrl: newData.bannerUrl !== undefined ? newData.bannerUrl : profileData.bannerUrl,
      followersCount: newData.followersCount !== undefined ? newData.followersCount : profileData.followersCount,
      followingCount: newData.followingCount !== undefined ? newData.followingCount : profileData.followingCount,
    };
    
    setProfileData(updatedData);
    
    // Save to localStorage
    if (user) {
      localStorage.setItem(`profile_${user.id}`, JSON.stringify(updatedData));
    }
    
    setIsEditing(false);
  };

  const handleSync = async () => {
    if (!user) return;
    
    setSyncing(true);
    setSyncStatus("Syncing with Clerk...");
    
    try {
      const response = await fetch("/api/users/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: user.primaryEmailAddress?.emailAddress,
          firstName: user.firstName,
          lastName: user.lastName,
          username: user.username || profileData.username,
          profilePhoto: user.imageUrl,
          // Banner is stored in MongoDB only, sync existing bannerUrl
          bannerUrl: profileData.bannerUrl,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSyncStatus("✅ Synced with Clerk!");
        // Update local data with synced data
        setProfileData(prev => ({
          ...prev,
          username: data.user.username || prev.username,
          imageUrl: user.imageUrl || prev.imageUrl,
          // Preserve banner from MongoDB
          bannerUrl: prev.bannerUrl,
        }));
      } else {
        setSyncStatus(`❌ Error: ${data.error}`);
      }
    } catch (error) {
      setSyncStatus(`❌ Error: ${error.message}`);
    } finally {
      setSyncing(false);
    }
  };

  if (!isLoaded || loading) {
    return (
      <div className="min-h-screen neon-bg pt-14 sm:pt-16 flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4 animate-pulse">⏳</div>
          <p className="text-gray-400">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen neon-bg pt-14 sm:pt-16 flex items-center justify-center">
        <div className="text-center max-w-md p-8 bg-[#0f0f1a] rounded-2xl shadow-xl border border-blue-500/20">
          <div className="text-6xl mb-4">🔒</div>
          <h2 className="text-2xl font-bold text-white mb-2">
            Sign In Required
          </h2>
          <p className="text-gray-400 mb-6">
            Please sign in to view your profile
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen neon-bg pt-14 sm:pt-16">
      {/* Sync Status */}
      {syncStatus && (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div className={`rounded-lg p-3 ${
            syncStatus.includes("✅")
              ? "bg-green-900/50 border border-green-500"
              : "bg-red-900/50 border border-red-500"
          }`}>
            <p className={syncStatus.includes("✅") ? "text-green-400" : "text-red-400"}>
              {syncStatus}
            </p>
          </div>
        </div>
      )}

      {/* Profile Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#0f0f1a] rounded-2xl shadow-xl overflow-hidden border border-blue-500/20">
          <ProfileHeader
            user={user}
            profileData={profileData}
            onEdit={() => setIsEditing(true)}
            isCurrentUser={true}
          />

          {/* Sync Button */}
          <div className="px-4 sm:px-6 py-3 border-t border-blue-500/20 flex justify-end">
            <button
              onClick={handleSync}
              disabled={syncing}
              className="px-4 py-2 bg-[#0a0a0f] text-gray-300 rounded-lg text-sm font-medium hover:bg-[#1a1a2e] transition-colors border border-blue-500/20 disabled:opacity-50"
            >
              {syncing ? "Syncing..." : "🔄 Sync with Clerk"}
            </button>
          </div>

          {/* Stats Section */}
          <div className="grid grid-cols-3 gap-3 sm:gap-4 p-4 sm:p-6 border-t border-blue-500/20">
            <div className="text-center p-3 sm:p-4 bg-[#0a0a0f] rounded-xl border border-blue-500/20">
              <div className="text-xl sm:text-2xl font-bold text-blue-400">
                {profileData.favoriteGenres.length}
              </div>
              <div className="text-xs sm:text-sm text-gray-400">
                Favorite Genres
              </div>
            </div>
            <div className="text-center p-3 sm:p-4 bg-[#0a0a0f] rounded-xl border border-cyan-500/20">
              <div className="text-xl sm:text-2xl font-bold text-cyan-400">
                {profileData.followersCount}
              </div>
              <div className="text-xs sm:text-sm text-gray-400">
                Followers
              </div>
            </div>
            <div className="text-center p-3 sm:p-4 bg-[#0a0a0f] rounded-xl border border-blue-500/20">
              <div className="text-xl sm:text-2xl font-bold text-blue-400">
                {profileData.followingCount}
              </div>
              <div className="text-xs sm:text-sm text-gray-400">
                Following
              </div>
            </div>
          </div>

          {/* Bio Section */}
          <div className="p-4 sm:p-6 border-t border-blue-500/20">
            <h3 className="text-base sm:text-lg font-semibold text-white mb-2 sm:mb-3">
              About
            </h3>
            <p className="text-gray-400">
              {profileData.bio || "No bio yet. Click edit to add one!"}
            </p>
          </div>

          {/* Favorite Genres */}
          {profileData.favoriteGenres.length > 0 && (
            <div className="p-4 sm:p-6 border-t border-blue-500/20">
              <h3 className="text-base sm:text-lg font-semibold text-white mb-2 sm:mb-3">
                Favorite Genres
              </h3>
              <div className="flex flex-wrap gap-2">
                {profileData.favoriteGenres.map((genre, index) => (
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
        </div>
      </div>

      {/* Edit Profile Modal */}
      {isEditing && (
        <EditProfileModal
          profileData={profileData}
          onSave={handleSaveProfile}
          onClose={() => setIsEditing(false)}
        />
      )}
    </div>
  );
}
