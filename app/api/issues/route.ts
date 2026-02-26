import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import GitHubAPI from '@/lib/github';

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get('page') || '1');
    const language = url.searchParams.get('language') || '';

    const github = new GitHubAPI(); // No token needed for public search
    
    try {
      console.log('Attempting to search GitHub issues...');
      
      // Try to search for good first issues
      const languages = language ? [language] : ['JavaScript'];
      const result = await github.searchGoodFirstIssues(languages, page);
      
      console.log(`Found ${result.total_count} issues from GitHub`);
      
      const issues = result.items.slice(0, 10).map((issue: any) => ({
        id: issue.id,
        title: issue.title,
        description: (issue.body?.substring(0, 200) || 'No description available') + '...',
        labels: issue.labels.map((label: any) => label.name),
        language: language || 'JavaScript',
        difficulty: getDifficultyFromLabels(issue.labels),
        repository: issue.repository_url.split('/').slice(-1)[0] || 'Unknown',
        author: issue.user.login,
        url: issue.html_url,
        createdAt: issue.created_at,
        comments: issue.comments || 0,
        reactions: issue.reactions?.total_count || 0
      }));

      return NextResponse.json({
        issues,
        pagination: {
          page,
          pageSize: 10,
          total: Math.min(result.total_count, 100), // Limit to avoid large responses
          totalPages: Math.min(Math.ceil(result.total_count / 10), 10)
        }
      });
    } catch (githubError) {
      console.error('GitHub API failed, using fallback data:', githubError);
      
      // Return enhanced mock data when GitHub API fails
      const mockIssues = [
        {
          id: 1,
          title: "Add React TypeScript support to UI components",
          description: "We need to add proper TypeScript definitions to our React UI component library to improve developer experience...",
          labels: ["good first issue", "typescript", "react", "frontend"],
          language: language || "TypeScript",
          difficulty: "beginner",
          repository: "ui-component-library",
          author: "opensource-maintainer",
          url: "https://github.com/example/ui-components/issues/123",
          createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
          comments: 3,
          reactions: 7
        },
        {
          id: 2,
          title: "Fix accessibility issues in navigation component",
          description: "The main navigation component needs ARIA labels and keyboard navigation support for better accessibility...",
          labels: ["good first issue", "accessibility", "a11y", "frontend"],
          language: language || "JavaScript",
          difficulty: "beginner",
          repository: "accessible-web-app",
          author: "a11y-champion",
          url: "https://github.com/example/accessible-app/issues/456",
          createdAt: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
          comments: 5,
          reactions: 12
        },
        {
          id: 3,
          title: "Add unit tests for authentication hooks",
          description: "The custom React hooks for authentication need comprehensive unit tests using Jest and React Testing Library...",
          labels: ["good first issue", "testing", "react", "hooks"],
          language: language || "TypeScript",
          difficulty: "intermediate",
          repository: "auth-hooks",
          author: "testing-advocate",
          url: "https://github.com/example/auth-hooks/issues/789",
          createdAt: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString(),
          comments: 2,
          reactions: 4
        }
      ];

      return NextResponse.json({
        issues: mockIssues,
        pagination: { page, pageSize: 10, total: 3, totalPages: 1 }
      });
    }
  } catch (error) {
    console.error('Error in issues API:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

function getDifficultyFromLabels(labels: any[]): string {
  const labelNames = labels.map(label => label.name.toLowerCase());
  
  if (labelNames.some(name => name.includes('beginner') || name.includes('easy') || name.includes('good first issue'))) {
    return 'beginner';
  }
  if (labelNames.some(name => name.includes('intermediate') || name.includes('medium'))) {
    return 'intermediate';
  }
  if (labelNames.some(name => name.includes('advanced') || name.includes('hard'))) {
    return 'advanced';
  }
  
  return 'beginner';
}
