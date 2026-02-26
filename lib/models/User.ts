import mongoose, { Schema, model, models } from 'mongoose';
import { IUser } from '../../types';

const learningGoalSchema = new Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  targetDate: { type: Date, required: true },
  completed: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

const userBadgeSchema = new Schema({
  badgeId: { type: Schema.Types.ObjectId, ref: 'Badge', required: true },
  earnedAt: { type: Date, default: Date.now }
});

const streakDataSchema = new Schema({
  currentStreak: { type: Number, default: 0 },
  longestStreak: { type: Number, default: 0 },
  lastContributionDate: { type: Date }
});

const userSchema = new Schema<IUser>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  avatar: { type: String },
  githubId: { type: String },
  gitlabId: { type: String },
  skills: [{ type: String }],
  interests: [{ type: String }],
  learningGoals: [learningGoalSchema],
  badges: [userBadgeSchema],
  streakData: { type: streakDataSchema, default: () => ({}) },
  totalContributions: { type: Number, default: 0 },
  points: { type: Number, default: 0 },
  level: { type: Number, default: 1 },
  githubToken: { type: String },
  gitlabToken: { type: String }
}, {
  timestamps: true
});

const User = models.User || model<IUser>('User', userSchema);
export default User;
