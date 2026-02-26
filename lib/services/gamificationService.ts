import connectDB from '../mongodb';
import User from '../models/User';
import Badge from '../models/Badge';
import Contribution from '../models/Contribution';
import { IUser, IBadge, IContribution } from '../../types';

export class GamificationService {
  static async checkAndAwardBadges(userId: string): Promise<void> {
    await connectDB();
    
    const user = await User.findById(userId).populate('badges.badgeId') as IUser;
    const contributions = await Contribution.find({ userId }) as IContribution[];
    
    const availableBadges = await Badge.find({}) as IBadge[];
    const earnedBadgeIds = user.badges.map(b => b.badgeId.toString());
    
    for (const badge of availableBadges) {
      if (earnedBadgeIds.includes(badge._id.toString())) continue;
      
      if (await this.checkBadgeCriteria(badge, user, contributions)) {
        await this.awardBadge(userId, badge._id.toString());
      }
    }
  }
  
  static async checkBadgeCriteria(badge: IBadge, user: IUser, contributions: IContribution[]): Promise<boolean> {
    switch (badge.criteria.type) {
      case 'contribution_count':
        return contributions.length >= badge.criteria.threshold;
        
      case 'streak_days':
        return user.streakData.currentStreak >= badge.criteria.threshold;
        
      case 'languages_used':
        const uniqueLanguages = new Set<string>();
        contributions.forEach(c => {
          if (c.repository) {
            // Extract language from repository or other means
            uniqueLanguages.add('javascript'); // Placeholder
          }
        });
        return uniqueLanguages.size >= badge.criteria.threshold;
        
      default:
        return false;
    }
  }
  
  static async awardBadge(userId: string, badgeId: string): Promise<IBadge> {
    const badge = await Badge.findById(badgeId) as IBadge;
    
    await User.findByIdAndUpdate(userId, {
      $push: { badges: { badgeId, earnedAt: new Date() } },
      $inc: { points: badge.points }
    });
    
    return badge;
  }
  
  static async getLeaderboard(limit = 10): Promise<Partial<IUser>[]> {
    await connectDB();
    
    const leaderboard = await User.find({})
      .select('name avatar points level totalContributions')
      .sort({ points: -1 })
      .limit(limit) as Partial<IUser>[];
      
    return leaderboard;
  }
}
