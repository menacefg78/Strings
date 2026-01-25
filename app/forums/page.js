"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { forumCategories, forumIcons } from '@/lib/forumData';

export default function Forums() {
  const [searchQuery, setSearchQuery] = useState("");
  const [hoveredCard, setHoveredCard] = useState(null);
  const [mounted, setMounted] = useState(false);
  const [forums, setForums] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copySuccess, setCopySuccess] = useState("");

  useEffect(() => {
    setMounted(true);
    fetchForums();
  }, []);

  const fetchForums = async () => {
    try {
      const response = await fetch('/api/forums');
      const data = await response.json();
      
      if (data.forums && data.forums.length > 0) {
        // Merge with static categories to get icons and gradients
        const mergedForums = data.forums.map(dbForum => {
          const staticForum = forumCategories.find(cat => cat.slug === dbForum.slug);
          return {
            ...dbForum,
            icon: dbForum.icon || staticForum?.icon || 'music-note',
            gradient: dbForum.gradient || staticForum?.gradient || 'from-blue-600 to-cyan-600',
            membersCount: dbForum.members?.length || dbForum.membersCount || 0,
            messageCount: dbForum.messageCount || 0,
          };
        });
        setForums(mergedForums);
      } else {
        // Use fallback data with forumData
        setForums(forumCategories.map(cat => ({
          ...cat,
          membersCount: parseFloat(cat.members.replace('K', '')) * 1000,
          messageCount: parseFloat(cat.posts.replace('K', '')) * 1000,
        })));
      }
    } catch (error) {
      console.error('Failed to fetch forums:', error);
      // Use fallback data
      setForums(forumCategories.map(cat => ({
        ...cat,
        membersCount: parseFloat(cat.members.replace('K', '')) * 1000,
        messageCount: parseFloat(cat.posts.replace('K', '')) * 1000,
      })));
    } finally {
      setLoading(false);
    }
  };

  const filteredCategories = forums.filter((category) =>
    category.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Get icon component by name
  const getIconComponent = (iconName) => {
    return forumIcons[iconName] || forumIcons["music-note"];
  };

  // Format number for display
  const formatNumber = (num) => {
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  // Copy link to clipboard
  const copyLink = (slug, e) => {
    e.preventDefault();
    e.stopPropagation();
    const link = `${window.location.origin}/forum/${slug}`;
    navigator.clipboard.writeText(link);
    setCopySuccess(slug);
    setTimeout(() => setCopySuccess(""), 2000);
  };

  return (
    <div className="min-h-screen neon-bg pt-14 sm:pt-16">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-blue-700 via-cyan-600 to-blue-700 text-white py-16 sm:py-20 overflow-hidden">
        {/* Decorative Elements */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-32 h-32 sm:w-40 sm:h-40 bg-white rounded-full filter blur-3xl animate-pulse"></div>
          <div className="absolute bottom-10 right-10 w-32 h-32 sm:w-40 sm:h-40 bg-cyan-400 rounded-full filter blur-3xl animate-pulse delay-1000"></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold mb-4 sm:mb-6 neon-blue">
            Music Forums
          </h1>
          <p className="text-base sm:text-lg text-white/90 mb-6 sm:mb-8 max-w-2xl mx-auto">
            Join discussions, share your passion, and connect with music lovers from every genre
          </p>

          {/* Create Forum Button */}
          <Link
            href="/forums/create"
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#0a0a0f] text-white rounded-full font-semibold hover:shadow-lg transform hover:scale-105 transition-all duration-300 border border-blue-500/30"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Create Forum
          </Link>

          {/* Search Bar */}
          <div className="max-w-xl mx-auto">
            <div className="relative">
              <input
                type="text"
                placeholder="Search forums by genre..."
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
      </section>

      {/* Forum Categories Grid */}
      <section className="py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Stats Bar */}
          <div className="mb-10 grid grid-cols-3 gap-3 sm:gap-4 max-w-2xl mx-auto">
            <div className="text-center p-3 sm:p-4 bg-[#0f0f1a] rounded-xl shadow-lg border border-blue-500/30">
              <div className="text-xl sm:text-2xl font-bold text-blue-400">{forums.length}</div>
              <div className="text-xs sm:text-sm text-gray-400">Forums</div>
            </div>
            <div className="text-center p-3 sm:p-4 bg-[#0f0f1a] rounded-xl shadow-lg border border-cyan-500/30">
              <div className="text-xl sm:text-2xl font-bold text-cyan-400">
                {formatNumber(forums.reduce((acc, f) => acc + (f.membersCount || 0), 0))}
              </div>
              <div className="text-xs sm:text-sm text-gray-400">Members</div>
            </div>
            <div className="text-center p-3 sm:p-4 bg-[#0f0f1a] rounded-xl shadow-lg border border-blue-500/30">
              <div className="text-xl sm:text-2xl font-bold text-blue-400">
                {formatNumber(forums.reduce((acc, f) => acc + (f.messageCount || 0), 0))}
              </div>
              <div className="text-xs sm:text-sm text-gray-400">Posts</div>
            </div>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <div key={i} className="h-64 bg-[#0f0f1a] rounded-2xl animate-pulse"></div>
              ))}
            </div>
          )}

          {/* Categories Grid */}
          {!loading && filteredCategories.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
              {filteredCategories.map((category, index) => (
                <div
                  key={category.slug || category.id}
                  className="group relative"
                >
                  <Link
                    href={`/forum/${category.slug}`}
                    onMouseEnter={() => setHoveredCard(category.slug || category.id)}
                    onMouseLeave={() => setHoveredCard(null)}
                    className="block"
                  >
                    <div
                      className={`relative h-full bg-[#0f0f1a] rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden transform ${
                        hoveredCard === (category.slug || category.id)
                          ? "scale-105 z-20 ring-2 ring-cyan-400 shadow-cyan-400/20"
                          : "scale-100 hover:scale-105"
                      } border border-blue-500/20`}
                      style={{
                        opacity: mounted ? 1 : 0,
                        transform: mounted ? "translateY(0)" : "translateY(20px)",
                        transition: `opacity 0.5s ease-out ${index * 0.05}s, transform 0.3s ease-out, z-index 0s`,
                      }}
                    >
                      {/* Gradient Header */}
                      <div
                        className={`h-20 sm:h-24 bg-gradient-to-br ${category.gradient} relative overflow-hidden`}
                      >
                        {/* Custom Image Background */}
                        {category.customImage && (
                          <img
                            src={category.customImage}
                            alt={category.title}
                            className="absolute inset-0 w-full h-full object-cover opacity-60"
                          />
                        )}
                        
                        {/* Animated Background Pattern */}
                        <div className="absolute inset-0 opacity-20">
                          <div className="absolute top-0 right-0 w-16 h-16 sm:w-20 sm:h-20 bg-white rounded-full filter blur-2xl transform group-hover:scale-150 transition-transform duration-500"></div>
                        </div>

                        {/* Icon */}
                        <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-1/3 sm:translate-y-1/2">
                          <div className="w-12 h-12 sm:w-14 sm:h-14 bg-[#0a0a0f] rounded-xl shadow-xl flex items-center justify-center text-white group-hover:rotate-12 transition-transform duration-300 border border-blue-500/30 overflow-hidden">
                            {category.customImage ? (
                              <img
                                src={category.customImage}
                                alt={category.title}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              getIconComponent(category.icon)
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Content */}
                      <div className="p-4 sm:p-6 pt-8 sm:pt-12">
                        <h3 className="text-base sm:text-lg font-bold text-white mb-2 group-hover:text-cyan-400 transition-colors">
                          {category.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-gray-400 mb-3 line-clamp-2">
                          {category.description}
                        </p>

                        {/* Stats */}
                        <div className="flex items-center justify-between pt-3 border-t border-blue-500/20">
                          <div className="flex items-center gap-1 text-gray-500">
                            <svg className="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                            </svg>
                            <span className="text-xs text-gray-400">
                              {formatNumber(category.membersCount || 0)}
                            </span>
                          </div>
                          <div className="flex items-center gap-1 text-gray-500">
                            <svg className="w-4 h-4 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                            </svg>
                            <span className="text-xs text-gray-400">
                              {formatNumber(category.messageCount || 0)}
                            </span>
                          </div>
                        </div>

                        {/* Hover Arrow */}
                        <div className="flex items-center gap-2 mt-3 text-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                          <span className="text-xs font-semibold">Explore</span>
                          <svg className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                        </div>
                      </div>

                      {/* Bottom Gradient Accent */}
                      <div
                        className={`absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r ${category.gradient} transform origin-left transition-transform duration-300 ${
                          hoveredCard === (category.slug || category.id) ? "scale-x-100" : "scale-x-0"
                        }`}
                      ></div>
                    </div>
                  </Link>

                  {/* Share Button */}
                  <button
                    onClick={(e) => copyLink(category.slug, e)}
                    className="absolute top-2 right-2 p-2 bg-[#0a0a0f]/80 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-[#0a0a0f] z-30"
                    title="Share forum"
                  >
                    {copySuccess === category.slug ? (
                      <svg className="w-4 h-4 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                      </svg>
                    )}
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <svg className="w-16 h-16 mx-auto text-gray-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <h3 className="text-xl font-bold text-white mb-2">No forums found</h3>
              <p className="text-gray-400">Try searching for a different genre</p>
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12 sm:py-16 bg-gradient-to-r from-blue-700 via-cyan-600 to-blue-700">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3 sm:mb-4">
            Can&apos;t find your genre?
          </h2>
          <p className="text-sm sm:text-lg text-white/90 mb-6 sm:mb-8">
            Suggest a new forum category and we&apos;ll consider adding it!
          </p>
          <button className="px-6 sm:px-8 py-3 sm:py-4 bg-[#0a0a0f] text-white rounded-full font-semibold text-sm sm:text-lg shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300 border border-blue-500/30">
            Suggest a Forum
          </button>
        </div>
      </section>
    </div>
  );
}
