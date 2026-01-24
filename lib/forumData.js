// lib/forumData.js
export const forumCategories = [
  {
    id: 1,
    title: "R&B & Soul",
    slug: "r-b-soul",
    description: "Smooth rhythms and soulful melodies",
    icon: "music-note",
    members: "2.3K",
    posts: "15.2K",
    gradient: "from-blue-600 to-cyan-600",
  },
  {
    id: 2,
    title: "Pop Music",
    slug: "pop-music",
    description: "Chart-toppers and mainstream hits",
    icon: "star",
    members: "5.1K",
    posts: "32.8K",
    gradient: "from-cyan-600 to-blue-600",
  },
  {
    id: 3,
    title: "Rock & Metal",
    slug: "rock-metal",
    description: "Heavy riffs and legendary solos",
    icon: "guitar",
    members: "3.7K",
    posts: "28.4K",
    gradient: "from-blue-600 to-cyan-600",
  },
  {
    id: 4,
    title: "Hip Hop & Rap",
    slug: "hip-hop-rap",
    description: "Beats, bars, and urban culture",
    icon: "headphones",
    members: "4.2K",
    posts: "35.6K",
    gradient: "from-cyan-600 to-blue-600",
  },
  {
    id: 5,
    title: "Electronic & EDM",
    slug: "electronic-edm",
    description: "Synths, drops, and dance floors",
    icon: "waveform",
    members: "3.9K",
    posts: "24.1K",
    gradient: "from-blue-600 to-cyan-600",
  },
  {
    id: 6,
    title: "Jazz & Blues",
    slug: "jazz-blues",
    description: "Improvisation and timeless classics",
    icon: "trumpet",
    members: "1.8K",
    posts: "12.3K",
    gradient: "from-cyan-600 to-blue-600",
  },
  {
    id: 7,
    title: "Country & Folk",
    slug: "country-folk",
    description: "Stories, strings, and heartfelt tunes",
    icon: "banjo",
    members: "2.1K",
    posts: "14.7K",
    gradient: "from-blue-600 to-cyan-600",
  },
  {
    id: 8,
    title: "Classical & Orchestra",
    slug: "classical-orchestra",
    description: "Symphonies and timeless compositions",
    icon: "violin",
    members: "1.5K",
    posts: "9.2K",
    gradient: "from-cyan-600 to-blue-600",
  },
  {
    id: 9,
    title: "Indie & Alternative",
    slug: "indie-alternative",
    description: "Underground gems and unique sounds",
    icon: "puzzle",
    members: "3.3K",
    posts: "21.5K",
    gradient: "from-blue-600 to-cyan-600",
  },
  {
    id: 10,
    title: "K-Pop & J-Pop",
    slug: "k-pop-j-pop",
    description: "Asian pop culture and idol groups",
    icon: "sparkle",
    members: "4.8K",
    posts: "38.9K",
    gradient: "from-cyan-600 to-blue-600",
  },
  {
    id: 11,
    title: "Latin & Reggaeton",
    slug: "latin-reggaeton",
    description: "Rhythms from around the world",
    icon: "drums",
    members: "2.9K",
    posts: "19.3K",
    gradient: "from-blue-600 to-cyan-600",
  },
  {
    id: 12,
    title: "Soundtracks & Scores",
    slug: "soundtracks-scores",
    description: "Film, TV, and game music discussion",
    icon: "film",
    members: "2.2K",
    posts: "13.8K",
    gradient: "from-cyan-600 to-blue-600",
  },
];

// Icon component mapping
export const forumIcons = {
  "music-note": (
    <svg className="w-6 h-6 sm:w-7 sm:h-7 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
    </svg>
  ),
  star: (
    <svg className="w-6 h-6 sm:w-7 sm:h-7 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
    </svg>
  ),
  guitar: (
    <svg className="w-6 h-6 sm:w-7 sm:h-7 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
    </svg>
  ),
  headphones: (
    <svg className="w-6 h-6 sm:w-7 sm:h-7 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11a8 8 0 11-16 0 8 8 0 0116 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 19.938A8 8 0 015.64 5.636L11 11.555V19.938z" />
    </svg>
  ),
  waveform: (
    <svg className="w-6 h-6 sm:w-7 sm:h-7 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
    </svg>
  ),
  trumpet: (
    <svg className="w-6 h-6 sm:w-7 sm:h-7 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2z" />
    </svg>
  ),
  banjo: (
    <svg className="w-6 h-6 sm:w-7 sm:h-7 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2z" />
    </svg>
  ),
  violin: (
    <svg className="w-6 h-6 sm:w-7 sm:h-7 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2z" />
    </svg>
  ),
  puzzle: (
    <svg className="w-6 h-6 sm:w-7 sm:h-7 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 4a2 2 0 114 0v1a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-1a2 2 0 100 4h1a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-1a2 2 0 10-4 0v1a1 1 0 01-1 1H7a1 1 0 01-1-1v-3a1 1 0 00-1-1H4a2 2 0 110-4h1a1 1 0 001-1V7a1 1 0 011-1h3a1 1 0 001-1V4z" />
    </svg>
  ),
  sparkle: (
    <svg className="w-6 h-6 sm:w-7 sm:h-7 text-pink-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
    </svg>
  ),
  drums: (
    <svg className="w-6 h-6 sm:w-7 sm:h-7 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2z" />
    </svg>
  ),
  film: (
    <svg className="w-6 h-6 sm:w-7 sm:h-7 text-teal-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" />
    </svg>
  ),
};