"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function UserCard({ user, currentUser }) {
  const [isHovered, setIsHovered] = useState(false);
  const router = useRouter();
  const isOwnProfile = currentUser?.id === user.id;

  // Check if user was online recently (within 5 minutes)
  const isOnline = user.lastOnline && (new Date() - new Date(user.lastOnline)) < 5 * 60 * 1000;

  const handleMessage = (e) => {
    e.stopPropagation();
    // Navigate to DM page with this specific user
    router.push(`/messages/${user.id}`);
  };

  const handleViewProfile = () => {
    // Navigate to user's profile page
    router.push(`/profile/${user.id}`);
  };

  return (
    <div
      className="group relative bg-[#0f0f1a] rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden border border-blue-500/20 hover:border-cyan-400/50 cursor-pointer"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleViewProfile}
    >
      {/* Gradient Header */}
      <div className="h-16 bg-gradient-to-r from-blue-700 via-cyan-600 to-blue-700 relative">
        {/* Banner Background */}
        {user.bannerUrl && (
          <div className="absolute inset-0">
            <img
              src={user.bannerUrl}
              alt="Banner"
              className="w-full h-full object-cover opacity-50"
            />
          </div>
        )}
        
        {/* Avatar */}
        <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 z-10">
          <div className="w-16 h-16 rounded-full border-4 border-[#0f0f1a] overflow-hidden shadow-lg bg-[#0a0a0f]">
            {user.imageUrl ? (
              <img
                src={user.imageUrl}
                alt={user.username || user.firstName || 'User'}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-2xl font-bold text-blue-400">
                {user.firstName?.charAt(0) || '?'}
              </div>
            )}
          </div>
        </div>

        {/* Online Indicator */}
        <div
          className={`absolute -bottom-2 left-1/2 transform -translate-x-1/2 translate-x-8 w-4 h-4 rounded-full border-2 border-[#0f0f1a] z-20 ${
            isOnline ? "bg-green-500" : "bg-gray-500"
          }`}
        ></div>
      </div>

      {/* Content */}
      <div className="pt-12 p-4 text-center">
        <h3 className="text-lg font-bold text-white mb-1 group-hover:text-cyan-400 transition-colors">
          {user.username || 'User'}
        </h3>
        <p className="text-sm text-gray-500">
          @{user.username || 'user'}
        </p>
        <p className="text-sm text-gray-400 line-clamp-2 mb-3">
          {user.bio || 'No bio yet'}
        </p>

        {/* Follow Stats */}
        <div className="flex justify-center gap-4 mb-3">
          <div className="text-center">
            <span className="text-lg font-bold text-cyan-400">{user.followersCount || 0}</span>
            <span className="text-xs text-gray-500 ml-1">Followers</span>
          </div>
          <div className="text-center">
            <span className="text-lg font-bold text-blue-400">{user.followingCount || 0}</span>
            <span className="text-xs text-gray-500 ml-1">Following</span>
          </div>
        </div>

        {/* Favorite Genres */}
        {user.favoriteGenres && user.favoriteGenres.length > 0 && (
          <div className="flex flex-wrap justify-center gap-1 mb-3">
            {user.favoriteGenres.slice(0, 2).map((genre, index) => (
              <span
                key={index}
                className="px-2 py-1 bg-blue-600/20 text-blue-400 rounded-full text-xs"
              >
                {genre}
              </span>
            ))}
            {user.favoriteGenres.length > 2 && (
              <span className="px-2 py-1 bg-[#0a0a0f] text-gray-400 rounded-full text-xs border border-blue-500/20">
                +{user.favoriteGenres.length - 2}
              </span>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={handleViewProfile}
            className="flex-1 px-3 py-2 bg-[#0a0a0f] text-gray-300 rounded-lg text-sm font-medium hover:bg-[#1a1a2e] transition-colors border border-blue-500/20"
          >
            Profile
          </button>
          {!isOwnProfile && (
            <button
              onClick={handleMessage}
              className="flex-1 px-3 py-2 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg text-sm font-medium hover:shadow-lg transition-all duration-300"
            >
              Message
            </button>
          )}
        </div>
      </div>

      {/* Online Status Badge */}
      <div
        className={`absolute top-3 right-3 px-2 py-1 rounded-full text-xs font-medium ${
          isOnline
            ? "bg-green-500/20 text-green-400"
            : "bg-[#0a0a0f] text-gray-500 border border-blue-500/20"
        }`}
      >
        {isOnline ? 'Online' : 'Offline'}
      </div>
    </div>
  );
}
