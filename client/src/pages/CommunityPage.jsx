import { AnimatePresence, motion } from 'framer-motion';
import {
  Heart,
  Image as ImageIcon,
  Loader2,
  MapPin,
  MessageCircle,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { PageTransition } from '../components/PageTransition';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

const TAG_OPTIONS = ['Pet Story', 'Adoption Update', 'Care Tip', 'T. Dasarahalli Meetup'];

export function CommunityPage() {
  const { user, openLogin } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Composer state
  const [caption, setCaption] = useState('');
  const [petTag, setPetTag] = useState('Pet Story');
  const [location, setLocation] = useState('T. Dasarahalli, Bengaluru');
  const [imageUrl, setImageUrl] = useState('');
  const [posting, setPosting] = useState(false);

  // Comment draft per post
  const [commentDrafts, setCommentDrafts] = useState({});
  const [openComments, setOpenComments] = useState({});

  const loadPosts = async () => {
    try {
      setError('');
      const data = await apiRequest('/community');
      setPosts(data.posts || []);
    } catch (err) {
      setError(err.message || 'Could not load community posts.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPosts();
  }, []);

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!user) {
      openLogin();
      return;
    }
    setPosting(true);
    setError('');
    try {
      const data = await apiRequest('/community', {
        method: 'POST',
        body: { caption, petTag, location, imageUrl },
      });
      setPosts((prev) => [data.post, ...prev]);
      setCaption('');
      setImageUrl('');
    } catch (err) {
      setError(err.message || 'Failed to publish post.');
    } finally {
      setPosting(false);
    }
  };

  const handleLike = async (postId) => {
    if (!user) {
      openLogin();
      return;
    }
    try {
      const data = await apiRequest(`/community/${postId}/like`, { method: 'POST' });
      setPosts((prev) => prev.map((p) => (p._id === postId ? data.post : p)));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAddComment = async (e, postId) => {
    e.preventDefault();
    if (!user) {
      openLogin();
      return;
    }
    const text = (commentDrafts[postId] || '').trim();
    if (!text) return;

    try {
      const data = await apiRequest(`/community/${postId}/comments`, {
        method: 'POST',
        body: { text },
      });
      setPosts((prev) => prev.map((p) => (p._id === postId ? data.post : p)));
      setCommentDrafts((prev) => ({ ...prev, [postId]: '' }));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeletePost = async (postId) => {
    try {
      await apiRequest(`/community/${postId}`, { method: 'DELETE' });
      setPosts((prev) => prev.filter((p) => p._id !== postId));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <PageTransition>
      <div className="relative z-10 mx-auto max-w-4xl px-5 py-12 sm:px-8">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eee3ff] px-4 py-1.5 text-xs font-extrabold tracking-wider text-[#8055bd] uppercase">
            <Sparkles className="h-3.5 w-3.5" />
            Live MongoDB Community
          </span>
          <h1 className="mt-3 text-3xl font-extrabold text-[#392c59] sm:text-4xl">
            PetVerse Community Feed 🐾
          </h1>
          <p className="mt-2 text-sm text-[#766b8d] sm:text-base">
            Share real updates, pet photos, and care tips with fellow animal lovers.
          </p>
        </div>

        {/* Composer */}
        <div className="glass-card mt-8 rounded-3xl p-6">
          {user ? (
            <form onSubmit={handleCreatePost} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-bold text-[#4a3970]">
                  Posting as <span className="text-[#7b52c9]">@{user.username}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {TAG_OPTIONS.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setPetTag(tag)}
                      className={`cursor-pointer rounded-full px-3 py-1 text-xs font-bold transition ${
                        petTag === tag
                          ? 'bg-[#8f68d2] text-white'
                          : 'bg-[#f4edff] text-[#6d53a1] hover:bg-[#e8dbfd]'
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                rows={3}
                required
                maxLength={600}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Share a pet story, adoption update, or local tip..."
                className="w-full rounded-2xl border border-[#e5d9f4] bg-white/90 p-4 text-sm text-[#392c59] outline-none transition focus:border-[#9565d8] focus:ring-2 focus:ring-[#9565d8]/20"
              />

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="relative">
                  <MapPin className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-[#9a86bb]" />
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Location (e.g. T. Dasarahalli)"
                    className="w-full rounded-xl border border-[#e5d9f4] bg-white/90 py-2.5 pr-4 pl-10 text-sm outline-none focus:border-[#9565d8]"
                  />
                </div>
                <div className="relative">
                  <ImageIcon className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-[#9a86bb]" />
                  <input
                    type="url"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="Optional image URL (https://...)"
                    className="w-full rounded-xl border border-[#e5d9f4] bg-white/90 py-2.5 pr-4 pl-10 text-sm outline-none focus:border-[#9565d8]"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={posting}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-[#a77bea] to-[#7554c8] px-6 py-2.5 text-sm font-bold text-white shadow-md shadow-[#7d53be]/25 transition hover:brightness-105 disabled:opacity-60"
                >
                  {posting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  Publish Post
                </button>
              </div>
            </form>
          ) : (
            <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
              <div>
                <h2 className="text-lg font-extrabold text-[#392c59]">
                  Want to share with the PetVerse community?
                </h2>
                <p className="text-sm text-[#766b8d]">
                  Sign in or register to publish posts, like stories, and leave comments.
                </p>
              </div>
              <button
                type="button"
                onClick={openLogin}
                className="shrink-0 cursor-pointer rounded-full bg-gradient-to-r from-[#a77bea] to-[#7554c8] px-6 py-2.5 text-sm font-bold text-white shadow-md"
              >
                Login to Post
              </button>
            </div>
          )}
        </div>

        {error && (
          <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {error}
          </div>
        )}

        {/* Feed */}
        <div className="mt-8 space-y-6">
          {loading ? (
            <div className="glass-card flex items-center justify-center gap-2 rounded-3xl p-10 text-sm font-semibold text-[#7554bd]">
              <Loader2 className="h-5 w-5 animate-spin" />
              Loading community feed from MongoDB...
            </div>
          ) : posts.length === 0 ? (
            <div className="glass-card rounded-3xl p-10 text-center">
              <p className="text-lg font-extrabold text-[#392c59]">No community posts yet 🐾</p>
              <p className="mt-1 text-sm text-[#766b8d]">
                Be the first member to post a pet story or T. Dasarahalli meetup update above!
              </p>
            </div>
          ) : (
            <AnimatePresence>
              {posts.map((post) => {
                const isLiked = user && post.likes?.includes(user.id);
                const canDelete = user && (post.author === user.id || user.role === 'admin');
                const commentsExpanded = Boolean(openComments[post._id]);

                return (
                  <motion.article
                    key={post._id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="glass-card rounded-3xl p-5 sm:p-6"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-tr from-[#a77bea] to-[#7554c8] text-sm font-extrabold text-white">
                          {post.authorUsername?.[0]?.toUpperCase() || 'P'}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-[#392c59]">
                            @{post.authorUsername}
                          </p>
                          <p className="flex items-center gap-1 text-xs text-[#7c7292]">
                            <MapPin className="h-3 w-3 text-[#8f68d2]" />
                            {post.location || 'Bengaluru'} ·{' '}
                            {new Date(post.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-[#efe7ff] px-3 py-1 text-xs font-bold text-[#7554bd]">
                          {post.petTag}
                        </span>
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => handleDeletePost(post._id)}
                            aria-label="Delete post"
                            className="cursor-pointer rounded-full p-1.5 text-rose-500 transition hover:bg-rose-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-[#42355e] sm:text-base">
                      {post.caption}
                    </p>

                    {post.imageUrl && (
                      <img
                        src={post.imageUrl}
                        alt={post.petTag}
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                        className="mt-4 max-h-96 w-full rounded-2xl object-cover"
                      />
                    )}

                    <div className="mt-4 flex items-center gap-3 border-t border-[#efe7fc] pt-3">
                      <button
                        type="button"
                        onClick={() => handleLike(post._id)}
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                          isLiked
                            ? 'bg-rose-100 text-rose-600'
                            : 'bg-[#fff2f6] text-[#d96086] hover:bg-rose-100'
                        }`}
                      >
                        <Heart className={`h-4 w-4 ${isLiked ? 'fill-rose-500' : ''}`} />
                        {post.likes?.length || 0} Likes
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setOpenComments((prev) => ({ ...prev, [post._id]: !prev[post._id] }))
                        }
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#f1e9fe] px-3.5 py-1.5 text-xs font-bold text-[#6e4aa8] transition hover:bg-[#e5d8fc]"
                      >
                        <MessageCircle className="h-4 w-4" />
                        {post.comments?.length || 0} Comments
                      </button>
                    </div>

                    {commentsExpanded && (
                      <div className="mt-4 space-y-3 rounded-2xl bg-[#f9f6ff] p-4">
                        {post.comments?.length > 0 ? (
                          <div className="space-y-2">
                            {post.comments.map((comment) => (
                              <div
                                key={comment._id}
                                className="rounded-xl bg-white px-3.5 py-2 text-xs shadow-xs"
                              >
                                <span className="font-bold text-[#5a3b96]">
                                  @{comment.authorUsername}:{' '}
                                </span>
                                <span className="text-[#4a3e66]">{comment.text}</span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-[#887da0]">No comments yet.</p>
                        )}

                        <form
                          onSubmit={(e) => handleAddComment(e, post._id)}
                          className="flex gap-2"
                        >
                          <input
                            type="text"
                            value={commentDrafts[post._id] || ''}
                            onChange={(e) =>
                              setCommentDrafts((prev) => ({
                                ...prev,
                                [post._id]: e.target.value,
                              }))
                            }
                            placeholder={user ? 'Write a comment...' : 'Login to write a comment'}
                            className="flex-1 rounded-full border border-[#e3d4fa] bg-white px-4 py-2 text-xs outline-none focus:border-[#9565d8]"
                          />
                          <button
                            type="submit"
                            className="cursor-pointer rounded-full bg-[#8f68d2] px-4 py-2 text-xs font-bold text-white"
                          >
                            Reply
                          </button>
                        </form>
                      </div>
                    )}
                  </motion.article>
                );
              })}
            </AnimatePresence>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
