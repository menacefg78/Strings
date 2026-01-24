"use client";

import { useState, useEffect } from "react";
import { useUser } from "@clerk/nextjs";
import UserCard from "@/components/users/UserCard";

export default function UsersPage() {
  const { user, isLoaded } = useUser();
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  // Load users from API
  useEffect(() => {
    const loadUsers = async () => {
      try {
        const response = await fetch('/api/users');
        if (response.ok) {
          const data = await response.json();
          if (data.users && data.users.length > 0) {
            setUsers(data.users);
            setFilteredUsers(data.users);
          }
        }
      } catch (error) {
        console.error("Error loading users:", error);
      } finally {
        setLoading(false);
      }
    };

    loadUsers();
  }, []);

  // Search users
  useEffect(() => {
    const searchUsers = async () => {
      if (searchQuery.trim() === "") {
        setFilteredUsers(users);
        return;
      }

      try {
        const response = await fetch(`/api/users?q=${encodeURIComponent(searchQuery)}`);
        if (response.ok) {
          const data = await response.json();
          if (data.users) {
            setFilteredUsers(data.users);
          }
        }
      } catch (error) {
        console.error("Error searching users:", error);
        // Fallback to local filtering
        const query = searchQuery.toLowerCase();
        setFilteredUsers(
          users.filter(
            (u) =>
              u.id?.toLowerCase().includes(query) ||
              u.username?.toLowerCase().includes(query) ||
              u.firstName?.toLowerCase().includes(query) ||
              u.lastName?.toLowerCase().includes(query) ||
              u.bio?.toLowerCase().includes(query) ||
              u.favoriteGenres?.some(g => g.toLowerCase().includes(query))
          )
        );
      }
    };

    // Debounce search
    const timeoutId = setTimeout(searchUsers, 300);
    return () => clearTimeout(timeoutId);
  }, [searchQuery, users]);

  if (!isLoaded) {
    return (
      <div className="min-h-screen neon-bg pt-14 sm:pt-16 flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4 animate-pulse">⏳</div>
          <p className="text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen neon-bg pt-14 sm:pt-16">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-r from-blue-700 via-cyan-600 to-blue-700 py-14 sm:py-16">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-10 left-10 w-32 h-32 sm:w-40 sm:h-40 bg-white rounded-full filter blur-3xl animate-pulse"></div>
          <div className="absolute bottom-10 right-10 w-32 h-32 sm:w-40 sm:h-40 bg-cyan-400 rounded-full filter blur-3xl animate-pulse"></div>
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white mb-4 neon-blue">
            Community Members
          </h1>
          <p className="text-base sm:text-lg text-white/90 mb-6 sm:mb-8 max-w-2xl mx-auto">
            Connect with music lovers from around the world
          </p>

          {/* Search Bar */}
          <div className="max-w-xl mx-auto">
            <div className="relative">
              <input
                type="text"
                placeholder="Search by name, username, user ID, or genre..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-5 py-3 sm:px-6 sm:py-4 rounded-full text-gray-900 shadow-xl focus:outline-none focus:ring-4 focus:ring-white/30 transition-all duration-300 text-sm sm:text-base dark:bg-[#0f0f1a] dark:text-white dark:placeholder-gray-400 border border-blue-500/30"
              />
              <div className="absolute right-3 sm:right-4 top-1/2 transform -translate-y-1/2">
                <svg
                  className="w-5 h-5 text-blue-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Users Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        {/* Stats */}
        <div className="mb-8 flex items-center justify-between">
          <p className="text-gray-400">
            {filteredUsers.length} {filteredUsers.length === 1 ? 'user' : 'users'} found
          </p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="text-4xl mb-4 animate-pulse">⏳</div>
              <p className="text-gray-400">Loading users...</p>
            </div>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="text-center py-20">
            <svg className="w-16 h-16 mx-auto text-gray-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <h3 className="text-xl font-bold text-white mb-2">
              {users.length === 0 ? 'No users yet' : 'No users found'}
            </h3>
            <p className="text-gray-400 mb-6">
              {users.length === 0
                ? 'Be the first to join!'
                : 'Try searching for a different name'}
            </p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
            {filteredUsers.map((userData) => (
              <UserCard
                key={userData.id}
                user={userData}
                currentUser={user}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
