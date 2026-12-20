const GITHUB_GRAPHQL_URL = 'https://api.github.com/graphql'

const CONTRIBUTION_QUERY = `
  query($username: String!) {
    user(login: $username) {
      contributionsCollection {
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              date
              contributionCount
              contributionLevel
            }
          }
        }
      }
    }
  }
`

const LEVEL_MAP = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4
}

/**
 * Fetch the last year's GitHub contribution calendar using GraphQL API.
 * @param {string} username
 * @param {string} token
 * @returns {Promise<{ totalContributions: number, weeks: Array<Array<{ date: string, count: number, level: number }>> }>}
 */
export async function fetchContributions(username, token) {
  if (!username) {
    throw new Error('Missing GitHub username. Set GITHUB_USERNAME or pass --username <user>.')
  }
  if (!token) {
    throw new Error('Missing GitHub token. Set GITHUB_TOKEN or use --demo for sample data.')
  }

  const response = await fetch(GITHUB_GRAPHQL_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': 'isometric-profile-generator'
    },
    body: JSON.stringify({
      query: CONTRIBUTION_QUERY,
      variables: { username }
    })
  })

  if (!response.ok) {
    const body = await response.text()
    throw new Error(`GitHub API request failed (${response.status}): ${body}`)
  }

  const payload = await response.json()

  if (payload.errors?.length) {
    const messages = payload.errors.map((e) => e.message).join('; ')
    throw new Error(`GitHub GraphQL error: ${messages}`)
  }

  const calendar = payload.data?.user?.contributionsCollection?.contributionCalendar
  if (!calendar) {
    throw new Error(`Could not find contribution calendar for user "${username}".`)
  }

  const weeks = calendar.weeks.map((week) =>
    week.contributionDays.map((day) => ({
      date: day.date,
      count: day.contributionCount,
      level: LEVEL_MAP[day.contributionLevel] ?? 0
    }))
  )

  return {
    totalContributions: calendar.totalContributions,
    weeks
  }
}

/**
 * Generate deterministic sample contribution data (53 weeks) for local preview/testing.
 * @returns {{ totalContributions: number, weeks: Array<Array<{ date: string, count: number, level: number }>> }}
 */
export function generateDemoContributions() {
  const today = new Date()
  today.setUTCHours(0, 0, 0, 0)

  // Start on the Sunday 52 weeks before the current week's Sunday
  const start = new Date(today)
  start.setUTCDate(start.getUTCDate() - start.getUTCDay() - 52 * 7)

  // Simple seeded PRNG (Mulberry32) so demo output is reproducible
  let seed = 20261220
  const rand = () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }

  const weeks = []
  let totalContributions = 0
  const cursor = new Date(start)

  while (cursor <= today) {
    const week = []
    for (let dow = 0; dow < 7 && cursor <= today; dow++) {
      const r = rand()
      let count = 0
      if (r > 0.25) {
        if (r > 0.96) count = Math.floor(14 + rand() * 9)
        else if (r > 0.85) count = Math.floor(7 + rand() * 7)
        else if (r > 0.6) count = Math.floor(3 + rand() * 5)
        else count = Math.floor(1 + rand() * 3)
      }

      // Ensure a nice active current streak on the last few days
      const daysAgo = Math.round((today - cursor) / 86_400_000)
      if (daysAgo >= 0 && daysAgo < 9 && count === 0) {
        count = Math.floor(2 + rand() * 5)
      }

      const level =
        count === 0 ? 0 : count <= 2 ? 1 : count <= 6 ? 2 : count <= 12 ? 3 : 4

      week.push({
        date: cursor.toISOString().slice(0, 10),
        count,
        level
      })
      totalContributions += count
      cursor.setUTCDate(cursor.getUTCDate() + 1)
    }
    weeks.push(week)
  }

  return { totalContributions, weeks }
}
