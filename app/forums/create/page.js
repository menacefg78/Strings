"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useUser } from "@clerk/nextjs";

const gradients = [
  "from-blue-600 to-cyan-600",
  "from-cyan-600 to-blue-600",
  "from-purple-600 to-pink-600",
  "from-pink-600 to-purple-600",
  "from-indigo-600 to-purple-600",
  "from-green-600 to-teal-600",
  "from-orange-600 to-red-600",
  "from-yellow-600 to-orange-600",
];

const icons = [
  { name: "music-note", label: "Music Note" },
  { name: "star", label: "Star" },
  { name: "guitar", label: "Guitar" },
  { name: "headphones", label: "Headphones" },
  { name: "waveform", label: "Waveform" },
  { name: "trumpet", label: "Trumpet" },
  { name: "banjo", label: "Banjo" },
  { name: "violin", label: "Violin" },
  { name: "puzzle", label: "Puzzle" },
  { name: "sparkle", label: "Sparkle" },
  { name: "drums", label: "Drums" },
  { name: "film", label: "Film" },
];

export default function CreateForum() {
  const { user, isLoaded } = useUser();
  const router = useRouter();
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    icon: "music-note",
    gradient: gradients[0],
    customImage: null,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [imagePreview, setImagePreview] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch('/api/forums/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create forum');
      }

      router.push(`/forum/${data.forum.slug}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!isLoaded) {
    return (
      <div className="min-h-screen neon-bg pt-16 flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4 animate-pulse">⏳</div>
          <p className="text-gray-600 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen neon-bg pt-16 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🔒</div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Sign In Required
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Please sign in to create a forum.
          </p>
          <Link
            href="/sign-in"
            className="px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-full font-semibold hover:shadow-lg transition-all"
          >
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen neon-bg pt-14 sm:pt-16">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-700 via-cyan-600 to-blue-700 text-white py-12">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            href="/forums"
            className="inline-flex items-center gap-2 text-white/80 hover:text-white mb-6 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Forums
          </Link>
          <h1 className="text-3xl sm:text-4xl font-bold neon-blue">
            Create a New Forum
          </h1>
          <p className="text-white/90 mt-2">
            Start a community for your favorite music genre
          </p>
        </div>
      </div>

      {/* Form */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <form onSubmit={handleSubmit} className="space-y-8">
          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400">
              {error}
            </div>
          )}

          {/* Forum Name */}
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-300 mb-2">
              Forum Name *
            </label>
            <input
              type="text"
              id="title"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g., Jazz & Blues"
              className="w-full px-4 py-3 bg-[#0f0f1a] border border-blue-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
            />
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-300 mb-2">
              Description *
            </label>
            <textarea
              id="description"
              required
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe what this forum is about..."
              className="w-full px-4 py-3 bg-[#0f0f1a] border border-blue-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all resize-none"
            />
          </div>

          {/* Custom Image Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3">
              Custom Image (Optional)
            </label>
            <div className="flex items-center gap-4">
              <div className="w-24 h-24 rounded-xl overflow-hidden bg-[#0f0f1a] border border-blue-500/30 flex items-center justify-center">
                {imagePreview ? (
                  <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <svg className="w-8 h-8 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                )}
              </div>
              <div className="flex-1">
                <input
                  type="url"
                  id="customImage"
                  value={formData.customImage || ''}
                  onChange={(e) => {
                    const url = e.target.value;
                    setFormData({ ...formData, customImage: url });
                    setImagePreview(url);
                  }}
                  placeholder="Enter image URL (e.g., https://example.com/image.jpg)"
                  className="w-full px-4 py-3 bg-[#0f0f1a] border border-blue-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
                />
                <p className="text-xs text-gray-500 mt-2">
                  Enter a URL to an image. If provided, this will be used instead of the icon.
                </p>
              </div>
            </div>
          </div>

          {/* Icon Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3">
              Choose an Icon
            </label>
            <div className="grid grid-cols-6 sm:grid-cols-8 gap-3">
              {icons.map((icon) => (
                <button
                  key={icon.name}
                  type="button"
                  onClick={() => setFormData({ ...formData, icon: icon.name })}
                  className={`p-3 rounded-lg border transition-all ${
                    formData.icon === icon.name
                      ? "bg-blue-500/20 border-blue-500 ring-2 ring-blue-500/50"
                      : "bg-[#0f0f1a] border-blue-500/20 hover:border-blue-500/50"
                  }`}
                  title={icon.label}
                >
                  <svg className="w-6 h-6 text-blue-400 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                  </svg>
                </button>
              ))}
            </div>
          </div>

          {/* Gradient Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3">
              Choose a Color Theme
            </label>
            <div className="grid grid-cols-4 gap-3">
              {gradients.map((gradient) => (
                <button
                  key={gradient}
                  type="button"
                  onClick={() => setFormData({ ...formData, gradient })}
                  className={`h-12 rounded-lg bg-gradient-to-r ${gradient} transition-all ${
                    formData.gradient === gradient
                      ? "ring-2 ring-white ring-offset-2 ring-offset-[#0f0f1a]"
                      : "opacity-70 hover:opacity-100"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Preview */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3">
              Preview
            </label>
            <div className={`h-24 bg-gradient-to-br ${formData.gradient} rounded-2xl flex items-center justify-center gap-4 p-6 overflow-hidden`}>
              {formData.customImage ? (
                <img
                  src={formData.customImage}
                  alt="Forum"
                  className="w-full h-full object-cover absolute inset-0 opacity-50"
                />
              ) : null}
              <div className="relative z-10 flex items-center gap-4">
                <div className="w-12 h-12 bg-[#0a0a0f]/80 rounded-xl flex items-center justify-center">
                  {formData.customImage ? (
                    <img
                      src={formData.customImage}
                      alt="Forum"
                      className="w-10 h-10 rounded-lg object-cover"
                    />
                  ) : (
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                    </svg>
                  )}
                </div>
                <div className="text-white">
                  <h3 className="text-xl font-bold">{formData.title || "Forum Name"}</h3>
                  <p className="text-white/80 text-sm">{formData.description || "Forum description"}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Submit */}
          <div className="flex gap-4">
            <Link
              href="/forums"
              className="flex-1 px-6 py-3 bg-gray-600 text-white rounded-lg font-semibold hover:bg-gray-700 transition-colors text-center"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading || !formData.title || !formData.description}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Creating...
                </span>
              ) : (
                "Create Forum"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
