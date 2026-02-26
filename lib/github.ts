// GitHub API service with enhanced functionality
class GitHubAPI {
  private baseURL = 'https://api.github.com';
  private graphQLUrl = 'https://api.github.com/graphql';
  
  constructor(private accessToken?: string) {}

  /* -----------------------------
   * Internal REST request handler
   * ----------------------------- */
  private async request(endpoint: string, options: RequestInit = {}) {
    const url = `${this.baseURL}${endpoint}`;
    
    const headers: Record<string, string> = {
      'Accept': 'application/vnd.github.v3+json',
      'Content-Type': 'application/json',
      'User-Agent': 'OpenSource-Dashboard/1.0',
      ...options.headers as Record<string, string>,
    };

    if (this.accessToken) {
      headers['Authorization'] = `Bearer ${this.accessToken}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`GitHub API Error ${response.status}:`, errorText);
        throw new Error(`GitHub API error: ${response.status} ${response.statusText}`);
      }

      return response.json();
    } catch (error) {
      console.error('GitHub API request failed:', error);
      throw error;
    }
  }

 
  async graphql(query: string, variables: Record<string, any> = {}) {
    if (!this.accessToken) {
      throw new Error('GraphQL requires authentication token.');
    }

    try {
      const response = await fetch(this.graphQLUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${this.accessToken}`,
        },
        body: JSON.stringify({ query, variables })
      });

      const json = await response.json();

      if (json.errors) {
        console.error("GitHub GraphQL Error:", json.errors);
        throw new Error(json.errors[0].message);
      }

      return json.data;
    } catch (error) {
      console.error("GitHub GraphQL request failed:", error);
      throw error;
    }
  }

  

  // Get authenticated user's profile
  async getUser() {
    if (!this.accessToken) {
      throw new Error('Access token required for authenticated requests');
    }
    return this.request('/user');
  }

  // Search for good first issues
  async searchGoodFirstIssues(languages: string[] = [], page = 1) {
    try {
      const baseQuery = 'is:issue is:open label:"good first issue"';
      const languageQuery = languages.length > 0 ? ` language:${languages[0]}` : '';
      const fullQuery = (baseQuery + languageQuery).trim();
      
      const encodedQuery = encodeURIComponent(fullQuery);
      const endpoint = `/search/issues?q=${encodedQuery}&page=${page}&per_page=10&sort=updated`;
      
      console.log('GitHub Search Query:', fullQuery);
      console.log('GitHub API Endpoint:', endpoint);
      
      return this.request(endpoint);
    } catch (error) {
      console.error('Search issues error:', error);
      throw error;
    }
  }

  // Public events (PRs, issues, commits)
  async getUserEvents(username: string, page = 1, per_page = 30) {
    const endpoint = `/users/${username}/events/public?page=${page}&per_page=${per_page}`;
    return this.request(endpoint);
  }

  // Search user's PRs
  async searchUserPRs(username: string, state = 'all') {
    const query = encodeURIComponent(`author:${username} type:pr`);
    const endpoint = `/search/issues?q=${query}&sort=updated&order=desc&per_page=10`;
    return this.request(endpoint);
  }
}

export default GitHubAPI;
