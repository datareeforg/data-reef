/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Heart, Share2, MapPin, Image as ImageIcon, Send, User } from 'lucide-react';
import { db, auth } from '../../firebase.ts';
import { collection, addDoc, query, orderBy, onSnapshot, serverTimestamp, updateDoc, doc, arrayUnion, arrayRemove } from 'firebase/firestore';

interface Post {
  id: string;
  userId: string;
  userName: string;
  userPhoto?: string;
  content: string;
  imageUrl?: string;
  location?: { lat: number; lng: number; name?: string };
  likes: string[];
  comments: Comment[];
  createdAt: any;
}

interface Comment {
  id: string;
  userId: string;
  userName: string;
  content: string;
  createdAt: any;
}

export const CommunityFeed: React.FC = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [newPost, setNewPost] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [location, setLocation] = useState<{ lat: number; lng: number; name?: string } | null>(null);
  const [isPosting, setIsPosting] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const postsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Post));
      setPosts(postsData);
    });
    return unsubscribe;
  }, []);

  const handlePost = async () => {
    if (!newPost.trim() && !imageUrl) return;
    if (!auth.currentUser) return;

    setIsPosting(true);
    try {
      await addDoc(collection(db, 'posts'), {
        userId: auth.currentUser.uid,
        userName: auth.currentUser.displayName || 'Anonymous',
        userPhoto: auth.currentUser.photoURL,
        content: newPost,
        imageUrl,
        location,
        likes: [],
        comments: [],
        createdAt: serverTimestamp(),
      });
      setNewPost('');
      setImageUrl('');
      setLocation(null);
    } catch (error) {
      console.error('Error adding post:', error);
    } finally {
      setIsPosting(false);
    }
  };

  const toggleLike = async (postId: string, likes: string[]) => {
    if (!auth.currentUser) return;
    const postRef = doc(db, 'posts', postId);
    if (likes.includes(auth.currentUser.uid)) {
      await updateDoc(postRef, { likes: arrayRemove(auth.currentUser.uid) });
    } else {
      await updateDoc(postRef, { likes: arrayUnion(auth.currentUser.uid) });
    }
  };

  const addComment = async (postId: string, content: string) => {
    if (!content.trim() || !auth.currentUser) return;
    const postRef = doc(db, 'posts', postId);
    const newComment: Comment = {
      id: Math.random().toString(36).substr(2, 9),
      userId: auth.currentUser.uid,
      userName: auth.currentUser.displayName || 'Anonymous',
      content,
      createdAt: new Date().toISOString(),
    };
    await updateDoc(postRef, { comments: arrayUnion(newComment) });
  };

  const requestLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        setLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          name: 'Current Location'
        });
      });
    }
  };

  return (
    <div className="space-y-5 md:space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h3 className="text-2xl font-sans text-fg font-semibold">Community Feed</h3>
        <a 
          href="/api/rss" 
          target="_blank" 
          rel="noopener noreferrer"
          className="flex items-center gap-2 px-3 py-1 bg-fg/5 rounded-full border border-line hover:bg-fg/10 transition-colors"
        >
          <Share2 size={12} className="text-muted" />
          <span className="text-xs text-muted">RSS Feed</span>
        </a>
      </div>
      {/* Post Input */}
      {auth.currentUser && (
        <div className="bg-fg/5 rounded-3xl p-6 border border-line space-y-4">
          <textarea
            value={newPost}
            onChange={(e) => setNewPost(e.target.value)}
            placeholder="Share a status update..."
            className="w-full bg-transparent border-none focus:ring-0 font-sans text-xl resize-none placeholder:text-accent/50 font-semibold"
            rows={3}
          />
          {imageUrl && (
            <div className="relative rounded-2xl overflow-hidden aspect-video bg-fg/5">
              <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" />
              <button onClick={() => setImageUrl('')} className="absolute top-2 right-2 p-2 bg-fg/60 text-surface rounded-full">
                <X size={14} />
              </button>
            </div>
          )}
          <div className="flex items-center justify-between border-t border-line pt-4">
            <div className="flex gap-4">
              <button onClick={() => setImageUrl(prompt('Enter image URL:') || '')} className="p-2 hover:bg-fg/5 rounded-full text-muted">
                <ImageIcon size={18} />
              </button>
              <button onClick={requestLocation} className={`p-2 hover:bg-fg/5 rounded-full ${location ? 'text-positive' : 'text-muted'}`}>
                <MapPin size={18} />
              </button>
            </div>
            <button
              onClick={handlePost}
              disabled={isPosting}
              className="px-6 py-2 bg-accent text-surface rounded-full text-xs flex items-center gap-2 hover:scale-105 transition-all disabled:opacity-50"
            >
              {isPosting ? 'Posting...' : <><Send size={14} /> Post</>}
            </button>
          </div>
        </div>
      )}

      {/* Feed */}
      <div className="space-y-5 md:space-y-6">
        {posts.map((post) => (
          <motion.div
            key={post.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-fg/10 flex items-center justify-center overflow-hidden border border-line">
                  {post.userPhoto ? <img src={post.userPhoto} alt={post.userName} /> : <User size={20} className="text-muted" />}
                </div>
                <div>
                  <span className="block font-sans text-lg text-fg font-semibold">{post.userName}</span>
                  <span className="block text-xs text-muted">
                    {post.createdAt?.toDate().toLocaleString() || 'Just now'}
                  </span>
                </div>
              </div>
              {post.location && (
                <div className="flex items-center gap-1 text-muted">
                  <MapPin size={12} />
                  <span className="text-xs">{post.location.name || 'Nearby'}</span>
                </div>
              )}
            </div>

            <p className="font-sans text-xl text-muted leading-relaxed font-semibold">
              {post.content}
            </p>

            {post.imageUrl && (
              <div className="rounded-3xl overflow-hidden border border-line shadow-xl">
                <img src={post.imageUrl} alt="Post content" className="w-full h-auto" />
              </div>
            )}

            <div className="flex items-center gap-8 pt-2">
              <button
                onClick={() => toggleLike(post.id, post.likes)}
                className={`flex items-center gap-2 text-xs transition-colors ${post.likes.includes(auth.currentUser?.uid || '') ? 'text-negative' : 'text-muted hover:text-accent'}`}
              >
                <Heart size={16} fill={post.likes.includes(auth.currentUser?.uid || '') ? 'currentColor' : 'none'} />
                {post.likes.length}
              </button>
              <button className="flex items-center gap-2 text-xs text-muted hover:text-accent">
                <MessageSquare size={16} />
                {post.comments.length}
              </button>
              <button className="flex items-center gap-2 text-xs text-muted hover:text-accent">
                <Share2 size={16} />
              </button>
            </div>

            {/* Threaded Comments */}
            {post.comments.length > 0 && (
              <div className="pl-6 border-l border-line space-y-4 mt-4">
                {post.comments.map((comment) => (
                  <div key={comment.id} className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-sans text-sm text-fg font-semibold">{comment.userName}</span>
                      <span className="text-xs text-muted">
                        {new Date(comment.createdAt).toLocaleTimeString()}
                      </span>
                    </div>
                    <p className="text-sm text-muted font-sans font-semibold">{comment.content}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Add Comment */}
            {auth.currentUser && (
              <div className="flex gap-4 mt-4">
                <input
                  type="text"
                  placeholder="Add a comment..."
                  className="flex-1 bg-fg/5 border-none rounded-full px-4 py-2 text-sm font-sans focus:ring-1 focus:ring-accent/20 font-semibold"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      addComment(post.id, e.currentTarget.value);
                      e.currentTarget.value = '';
                    }
                  }}
                />
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
};

const X = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"></line>
    <line x1="6" y1="6" x2="18" y2="18"></line>
  </svg>
);
