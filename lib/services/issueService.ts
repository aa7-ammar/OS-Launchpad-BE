import connectDB from '../mongodb';
import Issue from '../models/Issue';
import User from '../models/User';
import { GitHubService } from './githubService';
import { GitLabService } from './gitlabService';
import { IIssue, IUser } from '../../types';

export class IssueService {
  static async syncIssuesFromGitHub(token: string): Promise<number> {
    const githubService = new GitHubService(token);
    
    try {
      const issuesData = await githubService.fetchGoodFirstIssues(1, 100);
      
      for (const issueData of issuesData.items) {
        const repoUrl = issueData.repository_url;
        const urlParts = repoUrl.split('/');
        const owner = urlParts[urlParts.length - 2];
        const repository = urlParts[urlParts.length - 1];

        const issueDoc: Partial<IIssue> = {
          title: issueData.title,
          description: issueData.body,
          url: issueData.html_url,
          repository,
          owner,
          labels: issueData.labels.map(label => label.name),
          platform: 'github',
          issueNumber: issueData.number,
          state: issueData.state as 'open' | 'closed',
          createdAt: new Date(issueData.created_at),
          updatedAt: new Date(issueData.updated_at),
          assignees: issueData.assignees.map(assignee => assignee.login),
          isGoodFirstIssue: issueData.labels.some(label => 
            label.name.toLowerCase().includes('good first issue')
          ),
          lastFetched: new Date()
        };

        await Issue.findOneAndUpdate(
          { url: issueDoc.url },
          issueDoc,
          { upsert: true, new: true }
        );
      }
      
      return issuesData.items.length;
    } catch (error) {
      console.error('Error syncing GitHub issues:', error);
      throw error;
    }
  }

  static async syncIssuesFromGitLab(token: string): Promise<number> {
    const gitlabService = new GitLabService(token);
    
    try {
      const issuesData = await gitlabService.fetchGoodFirstIssues(1, 100);
      
      for (const issueData of issuesData) {
        const issueDoc: Partial<IIssue> = {
          title: issueData.title,
          description: issueData.description,
          url: issueData.web_url,
          repository: issueData.project_id.toString(),
          owner: 'gitlab',
          labels: issueData.labels || [],
          platform: 'gitlab',
          issueNumber: issueData.iid,
          state: issueData.state as 'open' | 'closed',
          createdAt: new Date(issueData.created_at),
          updatedAt: new Date(issueData.updated_at),
          assignees: issueData.assignees?.map(assignee => assignee.username) || [],
          isGoodFirstIssue: issueData.labels?.some(label => 
            label.toLowerCase().includes('good first issue')
          ) || false,
          lastFetched: new Date()
        };

        await Issue.findOneAndUpdate(
          { url: issueDoc.url },
          issueDoc,
          { upsert: true, new: true }
        );
      }
      
      return issuesData.length;
    } catch (error) {
      console.error('Error syncing GitLab issues:', error);
      throw error;
    }
  }

  static async getPersonalizedIssues(userId: string, page = 1, limit = 20): Promise<IIssue[]> {
    await connectDB();
    
    const user = await User.findById(userId) as IUser;
    if (!user) throw new Error('User not found');

    const matchQuery: any = {
      state: 'open'
    };

    // Add skill-based filtering
    if (user.skills && user.skills.length > 0) {
      matchQuery.$or = [
        { labels: { $in: user.skills } },
        { language: { $in: user.skills } }
      ];
    }

    const issues = await Issue.find(matchQuery)
      .sort({ updatedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit) as IIssue[];

    return issues;
  }
}
