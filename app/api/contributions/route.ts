import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import GitHubAPI from '@/lib/github';

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const accessToken = (session as any).accessToken;

    // Default mock data
    let contributionData = {
      currentStreak: 8,
      longestStreak: 23,
      totalContributions: 145,
      totalPRs: 28,
      totalIssues: 17,
      totalRepos: 6,
      heatmap: [], // <-- 🔥 NEW (important)
      recent: [
        {
          id: 1,
          type: "pull_request",
          title: "Implement user authentication system",
          repository: "my-awesome-project",
          date: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          status: "merged",
          url: "https://github.com/user/my-awesome-project/pull/42"
        },
        {
          id: 2,
          type: "issue",
          title: "Fix responsive design on mobile devices",
          repository: "ui-components",
          date: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
          status: "closed",
          url: "https://github.com/user/ui-components/issues/123"
        },
        {
          id: 3,
          type: "pull_request",
          title: "Add TypeScript definitions",
          repository: "helper-library",
          date: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
          status: "open",
          url: "https://github.com/user/helper-library/pull/67"
        },
        {
          id: 4,
          type: "review",
          title: "Code review for performance improvements",
          repository: "performance-app",
          date: new Date(Date.now() - 36 * 60 * 60 * 1000).toISOString(),
          status: "approved",
          url: "https://github.com/user/performance-app/pull/89"
        }
      ],
      monthlyStats: [
        { month: "Oct", contributions: 45 },
        { month: "Sep", contributions: 38 },
        { month: "Aug", contributions: 42 },
        { month: "Jul", contributions: 31 }
      ]
    };

    // Try GitHub API if token exists
    if (accessToken) {
      try {
        console.log('Attempting to fetch real GitHub data...');
        const github = new GitHubAPI(accessToken);

        // 1. Get user
        const user = await github.getUser();

        // 2. Get activity events
        const events = await github.getUserEvents(user.login, 1, 30);

        // 3. Get contribution calendar using GitHub GraphQL API
        const calendarQuery = `
          query($login: String!) {
            user(login: $login) {
              contributionsCollection {
                contributionCalendar {
                  totalContributions
                  weeks {
                    contributionDays {
                      date
                      contributionCount
                    }
                  }
                }
              }
            }
          }
        `;

        const calendarResponse = await github.graphql(calendarQuery, {
          login: user.login
        });

        const calendar =
          calendarResponse?.user?.contributionsCollection?.contributionCalendar;

        if (calendar) {
          // Flatten 52 weeks → 365 days
          contributionData.heatmap = calendar.weeks
            .flatMap((week: any) => week.contributionDays)
            .map((day: any) => ({
              date: day.date,
              count: day.contributionCount
            }));

          // Use GitHub's real total contributions
          contributionData.totalContributions =
            calendar.totalContributions ?? contributionData.totalContributions;
        }

        // 4. Map events → recent activity list
        contributionData.recent = events.slice(0, 4).map((event: any, i: number) => ({
          id: i + 1,
          type:
            event.type === 'PullRequestEvent' ? 'pull_request' :
            event.type === 'IssuesEvent' ? 'issue' : 'push',
          title:
            event.payload?.pull_request?.title ||
            event.payload?.issue?.title ||
            `Activity in ${event.repo.name}`,
          repository: event.repo.name.split('/')[1] || 'repository',
          date: event.created_at,
          status: event.payload?.action || 'completed',
          url:
            event.payload?.pull_request?.html_url ||
            event.payload?.issue?.html_url ||
            `https://github.com/${event.repo.name}`
        }));

        console.log('GitHub data successfully integrated.');
      } catch (githubError) {
        console.warn('GitHub API failed, using mock data:', githubError);
      }
    }

    return NextResponse.json(contributionData);
  } catch (error) {
    console.error('Error in contributions API:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
