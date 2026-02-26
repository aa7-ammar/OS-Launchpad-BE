import mongoose, { Schema, model, models } from 'mongoose';
import { IIssue } from '../../types';

const issueSchema = new Schema<IIssue>({
  title: { type: String, required: true },
  description: { type: String },
  url: { type: String, required: true, unique: true },
  repository: { type: String, required: true },
  owner: { type: String, required: true },
  labels: [{ type: String }],
  language: { type: String },
  difficulty: { 
    type: String, 
    enum: ['beginner', 'intermediate', 'advanced'], 
    default: 'beginner' 
  },
  platform: { 
    type: String, 
    enum: ['github', 'gitlab'], 
    required: true 
  },
  issueNumber: { type: Number, required: true },
  state: { 
    type: String, 
    enum: ['open', 'closed'], 
    default: 'open' 
  },
  createdAt: { type: Date, required: true },
  updatedAt: { type: Date, required: true },
  assignees: [{ type: String }],
  isGoodFirstIssue: { type: Boolean, default: false },
  lastFetched: { type: Date, default: Date.now }
});

const Issue = models.Issue || model<IIssue>('Issue', issueSchema);
export default Issue;
