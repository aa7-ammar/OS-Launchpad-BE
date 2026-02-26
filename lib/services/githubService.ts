import axios, { AxiosInstance } from 'axios';
import { GitHubIssueResponse, GitHubIssue } from '../../types';

export class GitHubService {
  private client: AxiosInstance;

  constructor(private token: string) {
    this.client = axios.create({
      baseURL: 'https://api.github.com',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28'
      }
    });
  }

  async fetchGoodFirstIssues(page = 1, perPage = 30, languages: string[] = []): Promise<GitHubIssueResponse> {
    try {
      let query = 'label:"good first issue" state:open';
      
      if (languages.length > 0) {
        query += ` language:${languages.join(' language:')}`;
      }

      const response = await this.client.get<GitHubIssueResponse>('/search/issues', {
        params: {
          q: query,
          sort: 'updated',
          order: 'desc',
          page,
          per_page: perPage
        }
      });

      return response.data;
    } catch (error) {
      console.error('Error fetching GitHub issues:', error);
      throw error;
    }
  }

  async fetchUserContributions(username: string): Promise<any[]> {
    try {
      const response = await this.client.get(`/users/${username}/events`);
      return response.data;
    } catch (error) {
      console.error('Error fetching user contributions:', error);
      throw error;
    }
  }

  async fetchRepositoryIssues(owner: string, repo: string, labels: string[] = ['good first issue']): Promise<GitHubIssue[]> {
    try {
      const response = await this.client.get<GitHubIssue[]>(`/repos/${owner}/${repo}/issues`, {
        params: {
          labels: labels.join(','),
          state: 'open',
          per_page: 100
        }
      });

      return response.data;
    } catch (error) {
      console.error('Error fetching repository issues:', error);
      throw error;
    }
  }
}
