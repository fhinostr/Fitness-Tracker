import { useCallback, useEffect, useState } from 'react';
import {
  AccountabilityBuddy,
  SocialPost,
  SocialPostCategory,
  SocialStoreState,
} from '../types/social';
import { UserAccount } from '../types/workout';

const SOCIAL_STORAGE_KEY = 'bench275_social_feed_v1';

const SEED_BUDDIES: AccountabilityBuddy[] = [
  {
    id: 'buddy_marcus',
    name: 'Marcus Reed',
    username: 'marcus_lifts',
    splitLabel: '5-Day PPL-UL · Strength',
    workoutStreakDays: 14,
    loggingStreakDays: 19,
    connected: true,
  },
  {
    id: 'buddy_elena',
    name: 'Elena Vance',
    username: 'elena_macros',
    splitLabel: '4-Day Upper/Lower · Cut',
    workoutStreakDays: 9,
    loggingStreakDays: 24,
    connected: true,
  },
  {
    id: 'buddy_devon',
    name: 'Devon Brooks',
    username: 'devon_hybrid',
    splitLabel: 'Optimal Intensity · Track A',
    workoutStreakDays: 6,
    loggingStreakDays: 11,
    connected: false,
  },
  {
    id: 'buddy_sara',
    name: 'Coach Sara',
    username: 'coach_sara',
    splitLabel: '2-Day Bench · Hypertrophy',
    workoutStreakDays: 21,
    loggingStreakDays: 30,
    connected: false,
  },
];

const SEED_POSTS: SocialPost[] = [
  {
    id: 'seed_post_1',
    authorId: 'buddy_marcus',
    authorName: 'Marcus Reed',
    authorUsername: 'marcus_lifts',
    category: 'workout',
    caption:
      'Hit 225 lbs × 8 across all working sets on Bench today—moving up to 230 lbs next session! Stick to the rep targets and trust the slow build.',
    statsPill: '225 lbs × 8 · 14d Workout Streak',
    likes: ['elena_macros', 'coach_sara'],
    comments: [
      {
        id: 'c_seed_1',
        authorName: 'Coach Sara',
        authorUsername: 'coach_sara',
        text: 'Clean progression! Keep those pauses crisp at the bottom.',
        createdAt: '2026-12-21T13:20:00.000Z',
      },
    ],
    createdAt: '2026-12-21T13:05:00.000Z',
  },
  {
    id: 'seed_post_2',
    authorId: 'buddy_elena',
    authorName: 'Elena Vance',
    authorUsername: 'elena_macros',
    category: 'nutrition',
    caption:
      'High-protein meal prep locked in: 6 oz grilled chicken, 1 cup jasmine rice, avocado & roasted broccoli. 560 kcal and 52g protein—easy to hit macros when it’s prepped!',
    statsPill: '560 kcal · 52g Protein · 24d Streak',
    likes: ['marcus_lifts'],
    comments: [],
    createdAt: '2026-12-21T11:45:00.000Z',
  },
  {
    id: 'seed_post_3',
    authorId: 'buddy_sara',
    authorName: 'Coach Sara',
    authorUsername: 'coach_sara',
    category: 'inspo',
    caption:
      'Reminder: Consistency beats perfection. Even on busy days, logging 15 minutes of movement and staying honest with your food diary keeps your momentum alive.',
    statsPill: '21d Workout Streak · 30d Logging',
    likes: ['marcus_lifts', 'elena_macros', 'devon_hybrid'],
    comments: [],
    createdAt: '2026-12-20T18:10:00.000Z',
  },
  {
    id: 'seed_post_4',
    authorId: 'buddy_devon',
    authorName: 'Devon Brooks',
    authorUsername: 'devon_hybrid',
    category: 'streak',
    caption:
      '5 out of 5 workouts cleared this week plus Zone 2 cardio. Ready for a strong Monday!',
    statsPill: '5/5 Weekly Workouts Hit',
    likes: ['marcus_lifts'],
    comments: [],
    createdAt: '2026-12-20T15:30:00.000Z',
  },
];

function loadSocialState(): SocialStoreState {
  try {
    const raw = localStorage.getItem(SOCIAL_STORAGE_KEY);
    if (!raw) {
      return { posts: SEED_POSTS, buddies: SEED_BUDDIES };
    }
    const parsed = JSON.parse(raw) as Partial<SocialStoreState>;
    return {
      posts: Array.isArray(parsed.posts) ? parsed.posts : SEED_POSTS,
      buddies: Array.isArray(parsed.buddies) ? parsed.buddies : SEED_BUDDIES,
    };
  } catch {
    return { posts: SEED_POSTS, buddies: SEED_BUDDIES };
  }
}

export function useSocialStore(activeAccount: UserAccount | null) {
  const [state, setState] = useState<SocialStoreState>(loadSocialState);

  useEffect(() => {
    try {
      localStorage.setItem(SOCIAL_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  const currentActorId = activeAccount?.id ?? 'flavio';
  const currentActorName = activeAccount?.name ?? 'Flavio';
  const currentActorUsername = activeAccount?.username ?? 'flavio';

  const createPost = useCallback(
    (opts: {
      category: SocialPostCategory;
      caption: string;
      statsPill?: string;
      imageDataUrl?: string;
    }) => {
      const post: SocialPost = {
        id: `post_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        authorId: currentActorId,
        authorName: currentActorName,
        authorUsername: currentActorUsername,
        category: opts.category,
        caption: opts.caption.trim(),
        statsPill: opts.statsPill,
        imageDataUrl: opts.imageDataUrl,
        likes: [],
        comments: [],
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        posts: [post, ...prev.posts],
      }));
    },
    [currentActorId, currentActorName, currentActorUsername]
  );

  const toggleLike = useCallback(
    (postId: string) => {
      setState((prev) => ({
        ...prev,
        posts: prev.posts.map((p) => {
          if (p.id !== postId) return p;
          const has = p.likes.includes(currentActorUsername);
          return {
            ...p,
            likes: has
              ? p.likes.filter((u) => u !== currentActorUsername)
              : [...p.likes, currentActorUsername],
          };
        }),
      }));
    },
    [currentActorUsername]
  );

  const addComment = useCallback(
    (postId: string, text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      setState((prev) => ({
        ...prev,
        posts: prev.posts.map((p) => {
          if (p.id !== postId) return p;
          return {
            ...p,
            comments: [
              ...p.comments,
              {
                id: `cmt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                authorName: currentActorName,
                authorUsername: currentActorUsername,
                text: trimmed,
                createdAt: new Date().toISOString(),
              },
            ],
          };
        }),
      }));
    },
    [currentActorName, currentActorUsername]
  );

  const deletePost = useCallback((postId: string) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.filter((p) => p.id !== postId),
    }));
  }, []);

  const toggleBuddyConnection = useCallback((buddyId: string) => {
    setState((prev) => ({
      ...prev,
      buddies: prev.buddies.map((b) =>
        b.id === buddyId ? { ...b, connected: !b.connected } : b
      ),
    }));
  }, []);

  const addCustomBuddy = useCallback((name: string, username: string) => {
    const cleanUser = username.trim().replace(/^@/, '').toLowerCase();
    const cleanName = name.trim() || cleanUser;
    if (!cleanUser) return;
    setState((prev) => {
      if (prev.buddies.some((b) => b.username.toLowerCase() === cleanUser)) {
        return {
          ...prev,
          buddies: prev.buddies.map((b) =>
            b.username.toLowerCase() === cleanUser
              ? { ...b, connected: true }
              : b
          ),
        };
      }
      const newBuddy: AccountabilityBuddy = {
        id: `buddy_${Date.now()}`,
        name: cleanName,
        username: cleanUser,
        splitLabel: 'Accountability Partner',
        workoutStreakDays: 1,
        loggingStreakDays: 1,
        connected: true,
      };
      return {
        ...prev,
        buddies: [newBuddy, ...prev.buddies],
      };
    });
  }, []);

  const nudgeBuddy = useCallback((buddyId: string) => {
    setState((prev) => ({
      ...prev,
      buddies: prev.buddies.map((b) =>
        b.id === buddyId ? { ...b, lastNudgedAt: new Date().toISOString() } : b
      ),
    }));
  }, []);

  return {
    posts: state.posts,
    buddies: state.buddies,
    currentActorId,
    currentActorUsername,
    createPost,
    toggleLike,
    addComment,
    deletePost,
    toggleBuddyConnection,
    addCustomBuddy,
    nudgeBuddy,
  };
}
