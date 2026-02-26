import mongoose, { Schema, model, models } from 'mongoose';
import { IContribution } from '../../types';

const contributionSchema = new Schema<IContribution>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  issueId: { type: Schema.Types.ObjectId, ref: 'Issue' },
  type: { 
    type: String, 
    enum: ['pull_request', 'issue_comment', 'review'], 
    required: true 
  },
  url: { type: String },
  repository: { type: String },
  platform: { type: String, enum: ['github', 'gitlab'] },
  status: { 
    type: String, 
    enum: ['open', 'merged', 'closed'], 
    default: 'open' 
  },
  contributedAt: { type: Date, default: Date.now },
  points: { type: Number, default: 5 }
}, {
  timestamps: true
});

const Contribution = models.Contribution || model<IContribution>('Contribution', contributionSchema);
export default Contribution;
