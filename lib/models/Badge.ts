import mongoose, { Schema, model, models } from 'mongoose';
import { IBadge, IBadgeCriteria } from '../../types';

const badgeCriteriaSchema = new Schema<IBadgeCriteria>({
  type: { 
    type: String, 
    enum: ['contribution_count', 'streak_days', 'languages_used', 'repositories_contributed'],
    required: true
  },
  threshold: { type: Number, required: true },
  timeframe: { type: String }
});

const badgeSchema = new Schema<IBadge>({
  name: { type: String, required: true, unique: true },
  description: { type: String, required: true },
  icon: { type: String },
  category: { 
    type: String, 
    enum: ['contribution', 'streak', 'learning', 'community'], 
    required: true 
  },
  criteria: { type: badgeCriteriaSchema, required: true },
  points: { type: Number, default: 10 },
  rarity: { 
    type: String, 
    enum: ['common', 'rare', 'epic', 'legendary'], 
    default: 'common' 
  }
}, {
  timestamps: true
});

const Badge = models.Badge || model<IBadge>('Badge', badgeSchema);
export default Badge;
