import cron from 'node-cron';
import connectDB from '../mongodb';
import User from '../models/User';
import { IssueService } from '../services/issueService';
import { IUser } from '../../types';

export function startIssueSyncJob(): void {
  // Run every 6 hours
  cron.schedule('0 */6 * * *', async () => {
    console.log('Starting issue sync job...');
    
    try {
      await connectDB();
      
      // Get admin tokens for syncing
      const adminUsers = await User.find({
        $or: [
          { githubToken: { $exists: true } },
          { gitlabToken: { $exists: true } }
        ]
      }).limit(1) as IUser[];
      
      if (adminUsers.length > 0) {
        const user = adminUsers[0];
        
        if (user.githubToken) {
          const githubSynced = await IssueService.syncIssuesFromGitHub(user.githubToken);
          console.log(`Synced ${githubSynced} GitHub issues`);
        }
        
        if (user.gitlabToken) {
          const gitlabSynced = await IssueService.syncIssuesFromGitLab(user.gitlabToken);
          console.log(`Synced ${gitlabSynced} GitLab issues`);
        }
      }
      
    } catch (error) {
      console.error('Issue sync job failed:', error);
    }
  });
}
