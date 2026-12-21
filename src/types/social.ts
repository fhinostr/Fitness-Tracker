export type SocialPostCategory =
  | 'workout'
  | 'nutrition'
  | 'streak'
  | 'inspo';

export interface SocialComment {
  id: string;
  authorName: string;
  authorUsername: string;
  text: string;
  createdAt: string;
}

export interface SocialPost {
  id: string;
  authorId: string;
  authorName: string;
  authorUsername: string;
  category: SocialPostCategory;
  caption: string;
  statsPill?: string;
  imageDataUrl?: string;
  likes: string[]; // array of userIds/usernames
  comments: SocialComment[];
  createdAt: string;
}

export interface AccountabilityBuddy {
  id: string;
  name: string;
  username: string;
  splitLabel: string;
  workoutStreakDays: number;
  loggingStreakDays: number;
  connected: boolean;
  lastNudgedAt?: string;
}

export interface SocialStoreState {
  posts: SocialPost[];
  buddies: AccountabilityBuddy[];
}
