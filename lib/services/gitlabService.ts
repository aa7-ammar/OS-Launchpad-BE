import axios, { AxiosInstance } from 'axios';
import { GitLabIssue } from '../../types';

export class GitLabService {
  private client: AxiosInstance;

  constructor(private token: string) {
    this.client = axios.create({
      baseURL: 'https://gitlab.com/api/v4',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
  }

  async fetchGoodFirstIssues(page = 1, perPage = 30): Promise<GitLabIssue[]> {
    try {
      const response = await this.client.get<GitLabIssue[]>('/issues', {
        params: {
          labels: 'good first issue',
          state: 'opened',
          scope: 'all',
          page,
          per_page: perPage
        }
      });

      return response.data;
    } catch (error) {
      console.error('Error fetching GitLab issues:', error);
      throw error;
    }
  }

  async fetchUserContributions(userId: string): Promise<any[]> {
    try {
      const response = await this.client.get(`/users/${userId}/events`);
      return response.data;
    } catch (error) {
      console.error('Error fetching user contributions:', error);
      throw error;
    }
  }
}
