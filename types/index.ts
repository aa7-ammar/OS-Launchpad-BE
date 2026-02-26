import { Document, Types } from 'mongoose';

export interface IUser extends Document {
  name: string;
  email: string;
  avatar?: string;
  githubId?: string;
  gitlabId?: string;
  skills: string[];
  interests: string[];
  learningGoals: ILearningGoal[];
  badges: IUserBadge[];
  streakData: IStreakData;
  totalContributions: number;
  points: number;
  level: number;
  githubToken?: string;
  gitlabToken?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ILearningGoal {
  title: string;
  description: string;
  targetDate: Date;
  completed: boolean;
  createdAt: Date;
}

export interface IUserBadge {
  badgeId: Types.ObjectId;
  earnedAt: Date;
}

export interface IStreakData {
  currentStreak: number;
  longestStreak: number;
  lastContributionDate?: Date;
}

export interface IIssue extends Document {
  title: string;
  description?: string;
  url: string;
  repository: string;
  owner: string;
  labels: string[];
  language?: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  platform: 'github' | 'gitlab';
  issueNumber: number;
  state: 'open' | 'closed';
  createdAt: Date;
  updatedAt: Date;
  assignees: string[];
  isGoodFirstIssue: boolean;
  lastFetched: Date;
}

export interface IBadge extends Document {
  name: string;
  description: string;
  icon?: string;
  category: 'contribution' | 'streak' | 'learning' | 'community';
  criteria: IBadgeCriteria;
  _id: Types.ObjectId;
  points: number;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  createdAt: Date;
  updatedAt: Date;
}

export interface IBadgeCriteria {
  type: 'contribution_count' | 'streak_days' | 'languages_used' | 'repositories_contributed';
  threshold: number;
  timeframe?: string;
}

export interface IContribution extends Document {
  userId: Types.ObjectId;
  issueId?: Types.ObjectId;
  type: 'pull_request' | 'issue_comment' | 'review';
  url?: string;
  repository?: string;
  platform?: 'github' | 'gitlab';
  status: 'open' | 'merged' | 'closed';
  contributedAt: Date;
  points: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface GitHubIssueResponse {
  total_count: number;
  incomplete_results: boolean;
  items: GitHubIssue[];
}

export interface GitHubIssue {
  id: number;
  number: number;
  title: string;
  body: string;
  html_url: string;
  state: string;
  created_at: string;
  updated_at: string;
  labels: Array<{
    id: number;
    name: string;
    color: string;
  }>;
  repository_url: string;
  assignees: Array<{
    login: string;
    id: number;
  }>;
}

export interface GitLabIssue {
  id: number;
  iid: number;
  title: string;
  description: string;
  web_url: string;
  state: string;
  created_at: string;
  updated_at: string;
  labels: string[];
  project_id: number;
  assignees: Array<{
    username: string;
    id: number;
  }>;
}

