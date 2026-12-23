import React, { useMemo, useState } from 'react';
import {
  BellRing,
  Camera,
  Flame,
  Heart,
  MessageCircle,
  Send,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { useSocialStore } from '../hooks/useSocialStore';
import { SocialPostCategory } from '../types/social';
import { UserAccount } from '../types/workout';
import { compressImageToBase64 } from '../utils/mealPhotoAnalyzer';

interface SocialTabProps {
  activeAccount: UserAccount | null;
  todayWorkoutTitle: string;
  workoutStreakDays: number;
  loggingStreakDays: number;
  todayCalories: number;
  calorieGoal: number;
}

type SocialSubTab = 'feed' | 'buddies';
type FeedFilter = 'all' | 'buddies' | 'workout' | 'nutrition';

const CATEGORY_LABELS: Record<SocialPostCategory, string> = {
  workout: 'Workout',
  nutrition: 'Nutrition',
  streak: 'Streak',
  inspo: 'Inspo',
};

function formatTimeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.max(1, Math.floor(diffMs / 60000));
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export const SocialTab: React.FC<SocialTabProps> = ({
  activeAccount,
  todayWorkoutTitle,
  workoutStreakDays,
  loggingStreakDays,
  todayCalories,
  calorieGoal,
}) => {
  const {
    posts,
    buddies,
    currentActorId,
    currentActorUsername,
    createPost,
    toggleLike,
    addComment,
    deletePost,
    toggleBuddyConnection,
    addCustomBuddy,
    nudgeBuddy,
  } = useSocialStore(activeAccount);

  const [subTab, setSubTab] = useState<SocialSubTab>('feed');
  const [filter, setFilter] = useState<FeedFilter>('all');

  // Post composer
  const [postCategory, setPostCategory] =
    useState<SocialPostCategory>('workout');
  const [caption, setCaption] = useState('');
  const [attachStats, setAttachStats] = useState(true);
  const [postImageUrl, setPostImageUrl] = useState<string | undefined>(
    undefined
  );

  // Comment inputs per post
  const [openComments, setOpenComments] = useState<Record<string, boolean>>({});
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>(
    {}
  );

  // Add buddy form
  const [buddyName, setBuddyName] = useState('');
  const [buddyUsername, setBuddyUsername] = useState('');

  const connectedUsernames = useMemo(
    () =>
      new Set(
        buddies.filter((b) => b.connected).map((b) => b.username.toLowerCase())
      ),
    [buddies]
  );

  const filteredPosts = useMemo(() => {
    return posts.filter((p) => {
      if (filter === 'buddies') {
        return (
          p.authorId === currentActorId ||
          connectedUsernames.has(p.authorUsername.toLowerCase())
        );
      }
      if (filter === 'workout') {
        return p.category === 'workout' || p.category === 'streak';
      }
      if (filter === 'nutrition') {
        return p.category === 'nutrition';
      }
      return true;
    });
  }, [connectedUsernames, currentActorId, filter, posts]);

  const buildStatsPill = () => {
    if (postCategory === 'nutrition') {
      return `${todayCalories.toLocaleString()} / ${calorieGoal.toLocaleString()} kcal · ${loggingStreakDays}d Logging Streak`;
    }
    if (postCategory === 'streak') {
      return `${workoutStreakDays}d Workout Streak · ${loggingStreakDays}d Logging Streak`;
    }
    return `${todayWorkoutTitle} · ${workoutStreakDays}d Streak`;
  };

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!caption.trim() && !postImageUrl) return;
    createPost({
      category: postCategory,
      caption: caption.trim() || buildStatsPill(),
      statsPill: attachStats ? buildStatsPill() : undefined,
      imageDataUrl: postImageUrl,
    });
    setCaption('');
    setPostImageUrl(undefined);
  };

  const connectedCount = buddies.filter((b) => b.connected).length;

  return (
    <div className="social-shell">
      {/* Big Bold Hero Banner */}
      <section className="dash-card tab-hero-banner">
        <div className="thb-top-row">
          <div className="oqb-chips">
            <span className="oqb-pill red">COMMUNITY &amp; BUDDIES</span>
            <span className="oqb-pill">{connectedCount} Connected</span>
          </div>
          <span className="oqb-date">{workoutStreakDays}d Workout Streak</span>
        </div>
        <div className="thb-main-row">
          <div>
            <h2 className="thb-headline">STAY ACCOUNTABLE</h2>
            <p className="thb-sub">
              Share your workout wins, meal inspo &amp; check in with buddies
            </p>
          </div>
        </div>
      </section>

      {/* Top Sub-Tabs: Feed | Accountability Buddies */}
      <div className="mfp-topbar">
        <div className="mfp-subtabs" role="tablist">
          <button
            type="button"
            className={`mfp-subtab ${subTab === 'feed' ? 'active' : ''}`}
            onClick={() => setSubTab('feed')}
          >
            Community Feed
          </button>
          <button
            type="button"
            className={`mfp-subtab ${subTab === 'buddies' ? 'active' : ''}`}
            onClick={() => setSubTab('buddies')}
          >
            <Users size={13} /> Buddies ({connectedCount})
          </button>
        </div>
      </div>

      {subTab === 'feed' && (
        <div className="social-feed-stack">
          {/* Post Your Progress Card */}
          <form className="dash-card social-composer" onSubmit={handlePublish}>
            <div className="social-composer-head">
              <strong>Share Your Progress</strong>
              <div className="food-cat-pills">
                {(
                  ['workout', 'nutrition', 'streak', 'inspo'] as SocialPostCategory[]
                ).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`food-cat-pill ${
                      postCategory === cat ? 'active' : ''
                    }`}
                    onClick={() => setPostCategory(cat)}
                  >
                    {CATEGORY_LABELS[cat]}
                  </button>
                ))}
              </div>
            </div>

            <textarea
              className="social-textarea"
              rows={2}
              placeholder="Share a PR, meal prep idea, or check-in win..."
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
            />

            {postImageUrl && (
              <div className="social-preview-wrap">
                <img src={postImageUrl} alt="Post preview" />
                <button
                  type="button"
                  className="checkin-media-del"
                  onClick={() => setPostImageUrl(undefined)}
                >
                  ✕
                </button>
              </div>
            )}

            <div className="social-composer-foot">
              <div className="social-composer-tools">
                <label className="mfp-secondary-btn" style={{ cursor: 'pointer' }}>
                  <Camera size={13} /> Photo
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      try {
                        const res = await compressImageToBase64(file);
                        setPostImageUrl(res.previewUrl);
                      } catch {
                        // ignore invalid file
                      }
                    }}
                  />
                </label>

                <label className="social-attach-toggle">
                  <input
                    type="checkbox"
                    checked={attachStats}
                    onChange={(e) => setAttachStats(e.target.checked)}
                  />
                  <span>Attach Today&apos;s Stats</span>
                </label>
              </div>

              <button type="submit" className="btn-primary-sm">
                <Send size={13} /> Post
              </button>
            </div>
          </form>

          {/* Feed Filter Pills */}
          <div className="food-cat-pills">
            {(
              [
                { id: 'all', label: 'All Inspo' },
                { id: 'buddies', label: 'My Buddies' },
                { id: 'workout', label: 'Workout Inspo' },
                { id: 'nutrition', label: 'Nutrition Inspo' },
              ] as Array<{ id: FeedFilter; label: string }>
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                className={`food-cat-pill ${filter === f.id ? 'active' : ''}`}
                onClick={() => setFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Posts Feed */}
          {filteredPosts.length === 0 ? (
            <div className="dash-card food-empty-state">
              No posts in this filter yet. Share your first workout or meal win above!
            </div>
          ) : (
            filteredPosts.map((post) => {
              const liked = post.likes.includes(currentActorUsername);
              const isMine = post.authorId === currentActorId;
              const commentsVisible = Boolean(openComments[post.id]);

              return (
                <article key={post.id} className="dash-card social-post-card">
                  <div className="social-post-head">
                    <div className="social-author">
                      <span className="account-avatar-dot">
                        {post.authorName.charAt(0).toUpperCase()}
                      </span>
                      <div>
                        <strong>{post.authorName}</strong>
                        <span>
                          @{post.authorUsername} · {formatTimeAgo(post.createdAt)}
                        </span>
                      </div>
                    </div>
                    <div className="social-post-meta-right">
                      <span className={`social-cat-tag cat-${post.category}`}>
                        {CATEGORY_LABELS[post.category]}
                      </span>
                      {isMine && (
                        <button
                          type="button"
                          className="mfp-remove-btn"
                          onClick={() => deletePost(post.id)}
                          title="Delete post"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>

                  {post.statsPill && (
                    <div className="social-stats-pill">
                      <Flame size={12} />
                      <span>{post.statsPill}</span>
                    </div>
                  )}

                  <p className="social-post-caption">{post.caption}</p>

                  {post.imageDataUrl && (
                    <img
                      src={post.imageDataUrl}
                      alt="Progress share"
                      className="social-post-img"
                    />
                  )}

                  <div className="social-post-actions">
                    <button
                      type="button"
                      className={`social-action-btn ${liked ? 'liked' : ''}`}
                      onClick={() => toggleLike(post.id)}
                    >
                      <Heart
                        size={14}
                        fill={liked ? 'currentColor' : 'none'}
                      />
                      <span>{post.likes.length}</span>
                    </button>
                    <button
                      type="button"
                      className="social-action-btn"
                      onClick={() =>
                        setOpenComments((prev) => ({
                          ...prev,
                          [post.id]: !prev[post.id],
                        }))
                      }
                    >
                      <MessageCircle size={14} />
                      <span>{post.comments.length}</span>
                    </button>
                  </div>

                  {commentsVisible && (
                    <div className="social-comments-box">
                      {post.comments.map((c) => (
                        <div key={c.id} className="social-comment-row">
                          <strong>{c.authorName}</strong>
                          <span>{c.text}</span>
                        </div>
                      ))}
                      <form
                        className="social-comment-form"
                        onSubmit={(e) => {
                          e.preventDefault();
                          const draft = commentDrafts[post.id] ?? '';
                          if (!draft.trim()) return;
                          addComment(post.id, draft);
                          setCommentDrafts((prev) => ({
                            ...prev,
                            [post.id]: '',
                          }));
                        }}
                      >
                        <input
                          type="text"
                          placeholder="Drop encouragement..."
                          value={commentDrafts[post.id] ?? ''}
                          onChange={(e) =>
                            setCommentDrafts((prev) => ({
                              ...prev,
                              [post.id]: e.target.value,
                            }))
                          }
                        />
                        <button type="submit" className="btn-primary-sm">
                          Send
                        </button>
                      </form>
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>
      )}

      {subTab === 'buddies' && (
        <div className="social-feed-stack">
          <form
            className="dash-card auth-form"
            onSubmit={(e) => {
              e.preventDefault();
              if (!buddyUsername.trim()) return;
              addCustomBuddy(buddyName, buddyUsername);
              setBuddyName('');
              setBuddyUsername('');
            }}
          >
            <strong style={{ fontSize: '0.88rem' }}>
              Connect with an Accountability Buddy
            </strong>
            <div className="auth-row-2">
              <label className="auth-field">
                <span>Name</span>
                <input
                  type="text"
                  placeholder="e.g. Jordan"
                  value={buddyName}
                  onChange={(e) => setBuddyName(e.target.value)}
                />
              </label>
              <label className="auth-field">
                <span>@Username</span>
                <input
                  type="text"
                  placeholder="e.g. jordan_lifts"
                  value={buddyUsername}
                  onChange={(e) => setBuddyUsername(e.target.value)}
                  required
                />
              </label>
            </div>
            <button type="submit" className="btn-primary-sm">
              + Connect Buddy
            </button>
          </form>

          <div className="social-buddies-list">
            {buddies.map((b) => (
              <div key={b.id} className="dash-card social-buddy-card">
                <div className="social-buddy-info">
                  <span className="account-avatar-dot large">
                    {b.name.charAt(0).toUpperCase()}
                  </span>
                  <div>
                    <strong>{b.name}</strong>
                    <span>
                      @{b.username} · {b.splitLabel}
                    </span>
                    <div className="social-buddy-streaks">
                      <span>🏋️ {b.workoutStreakDays}d Workout</span>
                      <span>📝 {b.loggingStreakDays}d Logging</span>
                    </div>
                  </div>
                </div>

                <div className="social-buddy-actions">
                  {b.connected && (
                    <button
                      type="button"
                      className="mfp-secondary-btn"
                      onClick={() => nudgeBuddy(b.id)}
                    >
                      <BellRing size={13} />
                      <span>{b.lastNudgedAt ? 'Nudged ✓' : 'Nudge'}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    className={
                      b.connected ? 'mfp-secondary-btn' : 'btn-primary-sm'
                    }
                    onClick={() => toggleBuddyConnection(b.id)}
                  >
                    {b.connected ? (
                      <>
                        <UserCheck size={13} /> Connected
                      </>
                    ) : (
                      <>
                        <UserPlus size={13} /> Connect
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
