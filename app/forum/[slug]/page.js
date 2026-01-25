import ChatForum from '@/components/ChatForum';
import { forumCategories } from '@/lib/forumData';
import connectDB from '@/lib/db';
import Forum from '@/models/Forum';
import Link from 'next/link';

export default async function Page({ params }) {
  const slug = (await params).slug;
  
  // First check static forum categories
  let forum = forumCategories.find((cat) => cat.slug === slug);
  
  // If not found, check database for dynamic forums
  if (!forum) {
    try {
      await connectDB();
      const dbForum = await Forum.findOne({ slug });
      
      if (dbForum) {
        // Convert database forum to the expected format
        forum = {
          slug: dbForum.slug,
          title: dbForum.title,
          description: dbForum.description,
          icon: dbForum.icon || 'music-note',
          customImage: dbForum.customImage || null,
          gradient: dbForum.gradient || 'from-blue-600 to-cyan-600',
          membersCount: dbForum.members?.length || 0,
          messageCount: dbForum.messageCount || 0,
          isDynamic: true,
        };
      }
    } catch (error) {
      console.error('Error fetching forum from database:', error);
    }
  }
  
  // If forum still not found
  if (!forum) {
    return (
      <div className="min-h-screen bg-gray-50 pt-16 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🎵</div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Forum Not Found</h1>
          <p className="text-gray-600 mb-8">This forum doesn&apos;t exist yet.</p>
          <Link
            href="/forums"
            className="px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-full font-semibold hover:shadow-lg transform hover:scale-105 transition-all duration-300"
          >
            Back to Forums
          </Link>
        </div>
      </div>
    );
  }

  return <ChatForum forum={forum} />;
}