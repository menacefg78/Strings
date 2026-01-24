"use client";

import { useState } from "react";
import { useUser } from "@clerk/nextjs";

const allGenres = [
  "R&B & Soul",
  "Pop Music",
  "Rock & Metal",
  "Hip Hop & Rap",
  "Electronic & EDM",
  "Jazz & Blues",
  "Country & Folk",
  "Classical & Orchestra",
  "Indie & Alternative",
  "K-Pop & J-Pop",
  "Latin & Reggaeton",
  "Soundtracks & Scores",
];

export default function EditProfileModal({ profileData, onSave, onClose }) {
  const { user } = useUser();
  const [formData, setFormData] = useState({
    username: profileData.username || "",
    bio: profileData.bio || "",
    favoriteGenres: profileData.favoriteGenres || [],
    imageUrl: profileData.imageUrl || profileData.profilePhoto || user?.imageUrl || null,
    // Banner is stored in MongoDB only, not in Clerk
    bannerUrl: profileData.bannerUrl || null,
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleGenreToggle = (genre) => {
    setFormData((prev) => ({
      ...prev,
      favoriteGenres: prev.favoriteGenres.includes(genre)
        ? prev.favoriteGenres.filter((g) => g !== genre)
        : [...prev.favoriteGenres, genre],
    }));
  };

  const handleImageUpload = async (type, file) => {
    if (!file) return;
    
    // Check file size (max 5MB for base64)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      alert("File too large! Please select an image under 5MB.");
      return;
    }
    
    setUploading(true);
    try {
      // In production, upload to your server/Cloudinary/S3
      // For now, we'll use a local preview
      if (type === 'image') {
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64 = reader.result;
          console.log('Image uploaded, size:', base64.length, 'characters');
          setFormData(prev => ({ ...prev, imageUrl: base64 }));
        };
        reader.readAsDataURL(file);
      } else if (type === 'banner') {
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64 = reader.result;
          console.log('Banner uploaded, size:', base64.length, 'characters');
          setFormData(prev => ({ ...prev, bannerUrl: base64 }));
        };
        reader.readAsDataURL(file);
      }
    } catch (error) {
      console.error("Error uploading image:", error);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      // Update Clerk user metadata
      if (user) {
        await user.update({
          firstName: formData.username.split(" ")[0],
          lastName: formData.username.split(" ").slice(1).join(" "),
        });
      }

      // Check if banner was actually uploaded (base64 data URL)
      const isNewBanner = formData.bannerUrl && formData.bannerUrl.startsWith('data:');
      const isNewImage = formData.imageUrl && formData.imageUrl.startsWith('data:');

      console.log('isNewBanner:', isNewBanner);
      console.log('formData.bannerUrl:', formData.bannerUrl?.substring(0, 100) + '...');

      // Build update payload - only include images if they were newly uploaded
      const updateData = {
        username: formData.username,
        bio: formData.bio,
        favoriteGenres: formData.favoriteGenres,
      };

      if (isNewImage) {
        updateData.profilePhoto = formData.imageUrl;
      }
      if (isNewBanner) {
        updateData.bannerUrl = formData.bannerUrl;
      }

      console.log('Sending to API:', updateData);

      // Save to MongoDB via API
      const response = await fetch('/api/users/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      });

      console.log('API response status:', response.status);

      if (response.ok) {
        const data = await response.json();
        console.log('API response data:', data);
        onSave(data.user);
      } else {
        console.error('Failed to save profile to database');
        // Still call onSave with local data as fallback
        onSave({
          username: formData.username,
          bio: formData.bio,
          favoriteGenres: formData.favoriteGenres,
          imageUrl: formData.imageUrl,
          bannerUrl: formData.bannerUrl,
        });
      }
    } catch (error) {
      console.error("Error saving profile:", error);
      // Fallback to local save
      onSave({
        username: formData.username,
        bio: formData.bio,
        favoriteGenres: formData.favoriteGenres,
        imageUrl: formData.imageUrl,
        bannerUrl: formData.bannerUrl,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      ></div>

      {/* Modal */}
      <div className="relative bg-[#0f0f1a] rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto border border-blue-500/20">
        {/* Header */}
        <div className="sticky top-0 bg-[#0f0f1a] border-b border-blue-500/20 p-6 rounded-t-2xl z-10">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-white">
              Edit Profile
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-[#1a1a2e] rounded-lg transition-colors"
            >
              <svg
                className="w-6 h-6 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Banner Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Profile Banner
            </label>
            <div className="relative h-24 bg-gradient-to-r from-blue-700 via-cyan-600 to-blue-700 rounded-lg overflow-hidden">
              {formData.bannerUrl && (
                <img
                  src={formData.bannerUrl}
                  alt="Banner"
                  className="w-full h-full object-cover"
                />
              )}
              <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 hover:opacity-100 transition-opacity">
                <label className="cursor-pointer px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-white text-sm">
                  Change Banner
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleImageUpload('banner', e.target.files[0])}
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Profile Picture Upload */}
          <div className="flex items-center gap-4">
            <div className="relative w-20 h-20">
              <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-blue-500/30">
                {formData.imageUrl ? (
                  <img
                    src={formData.imageUrl}
                    alt="Profile"
                    className="w-full h-full object-cover"
                  />
                ) : user?.imageUrl ? (
                  <img
                    src={user.imageUrl}
                    alt="Profile"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-2xl font-bold text-blue-400">
                    {formData.username?.charAt(0) || '?'}
                  </div>
                )}
              </div>
              <label className="absolute bottom-0 right-0 p-1 bg-blue-600 rounded-full cursor-pointer">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleImageUpload('image', e.target.files[0])}
                />
              </label>
            </div>
            <div>
              <p className="text-sm text-gray-400">Profile Picture</p>
              <p className="text-xs text-gray-500">Click the camera icon to upload</p>
            </div>
          </div>

          {/* Username */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Username
            </label>
            <input
              type="text"
              value={formData.username}
              onChange={(e) =>
                setFormData({ ...formData, username: e.target.value })
              }
              className="w-full px-4 py-3 border border-blue-500/30 rounded-lg bg-[#0a0a0f] text-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-colors placeholder-gray-500"
              placeholder="Enter your username"
              required
            />
          </div>

          {/* Bio */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Bio
            </label>
            <textarea
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              rows={4}
              className="w-full px-4 py-3 border border-blue-500/30 rounded-lg bg-[#0a0a0f] text-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-colors resize-none placeholder-gray-500"
              placeholder="Tell us about yourself..."
            />
          </div>

          {/* Favorite Genres */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3">
              Favorite Genres
            </label>
            <div className="flex flex-wrap gap-2">
              {allGenres.map((genre) => (
                <button
                  key={genre}
                  type="button"
                  onClick={() => handleGenreToggle(genre)}
                  className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium transition-all duration-200 ${
                    formData.favoriteGenres.includes(genre)
                      ? "bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg"
                      : "bg-[#0a0a0f] text-gray-400 hover:bg-[#1a1a2e] border border-blue-500/20"
                  }`}
                >
                  {genre}
                </button>
              ))}
            </div>
          </div>

          {/* User ID Display */}
          {user && (
            <div className="p-3 bg-[#0a0a0f] rounded-lg border border-blue-500/20">
              <p className="text-xs text-gray-500 mb-1">Your User ID (copy after syncing)</p>
              <div className="flex items-center gap-2">
                <p className="text-sm text-gray-300 font-mono flex-1 truncate">{user.id}</p>
                <button
                  type="button"
                  onClick={() => navigator.clipboard.writeText(user.id)}
                  className="p-2 hover:bg-blue-600/20 rounded-lg transition-colors"
                >
                  <svg className="w-4 h-4 text-gray-400 hover:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                </button>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-4 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 border border-blue-500/30 text-gray-300 rounded-lg font-medium hover:bg-[#1a1a2e] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg font-medium hover:shadow-lg hover:shadow-cyan-500/30 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? "Saving..." : uploading ? "Uploading..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
