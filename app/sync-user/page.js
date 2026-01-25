"use client";

import { useUser } from "@clerk/nextjs";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function SyncUserPage() {
  const { isLoaded, isSignedIn, user } = useUser();
  const router = useRouter();
  const [status, setStatus] = useState("");
  const [synced, setSynced] = useState(false);
  const [username, setUsername] = useState("");
  const [existingUser, setExistingUser] = useState(null);

  useEffect(() => {
    if (isLoaded && !isSignedIn) {
      router.push("/");
    }
  }, [isLoaded, isSignedIn, router]);

  // Check if user already exists in MongoDB
  useEffect(() => {
    if (isSignedIn) {
      checkExistingUser();
    }
  }, [isSignedIn]);

  const checkExistingUser = async () => {
    try {
      const response = await fetch("/api/users/sync");
      const data = await response.json();
      if (response.ok && data.user) {
        setExistingUser(data.user);
        setUsername(data.user.username);
        setSynced(true);
      }
    } catch (error) {
      console.log("User not synced yet");
    }
  };

  const syncUser = async () => {
    if (!user || !username.trim()) {
      setStatus("❌ Username is required");
      return;
    }

    setStatus("Syncing...");
    try {
      const response = await fetch("/api/users/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: user.primaryEmailAddress?.emailAddress,
          firstName: user.firstName,
          lastName: user.lastName,
          username: username.trim(),
          profilePhoto: user.imageUrl,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setStatus(`✅ Synced! Your userId: ${data.user.userId}`);
        setSynced(true);
        setExistingUser(data.user);
      } else {
        setStatus(`❌ Error: ${data.error}`);
      }
    } catch (error) {
      setStatus(`❌ Error: ${error.message}`);
    }
  };

  if (!isLoaded || !isSignedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-md mx-auto">
        <h1 className="text-3xl font-bold mb-6">
          {existingUser ? "Your Profile" : "Sync Your Account"}
        </h1>

        <div className="bg-gray-800 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Clerk Profile</h2>
          <div className="space-y-2">
            <p><span className="text-gray-400">Email:</span> {user.primaryEmailAddress?.emailAddress}</p>
            <p><span className="text-gray-400">Name:</span> {user.fullName}</p>
          </div>
        </div>

        <div className="bg-gray-800 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">App Username</h2>
          <p className="text-gray-400 text-sm mb-3">
            This is how other users will find and message you
          </p>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter username"
            className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:border-purple-500"
          />
        </div>

        <button
          onClick={syncUser}
          className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-6 rounded-lg transition-colors mb-4"
        >
          {existingUser ? "Update Profile" : "Sync to MongoDB"}
        </button>

        {status && (
          <div className={`rounded-lg p-4 mb-6 ${status.includes("✅") ? "bg-green-900/50 border border-green-500" : "bg-red-900/50 border border-red-500"}`}>
            <p className={status.includes("✅") ? "text-green-400" : "text-red-400"}>
              {status}
            </p>
          </div>
        )}

        {existingUser && (
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Your Info</h2>
            <div className="space-y-2">
              <p><span className="text-gray-400">userId:</span> <code className="bg-gray-700 px-2 py-1 rounded">{existingUser.userId}</code></p>
              <p><span className="text-gray-400">displayName:</span> {existingUser.displayName}</p>
            </div>
          </div>
        )}

        <div className="mt-6">
          <Link
            href="/messages"
            className="text-purple-400 hover:text-purple-300"
          >
            → Go to Messages
          </Link>
        </div>
      </div>
    </div>
  );
}
