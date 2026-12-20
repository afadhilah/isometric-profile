const shortDateFmt = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC'
})

const fullDateFmt = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC'
})

function parseUtcDate(isoDate) {
  return new Date(`${isoDate}T00:00:00Z`)
}

function formatRange(startIso, endIso, spanDays = 0) {
  if (!startIso || !endIso) return ''
  const fmt = spanDays > 365 ? fullDateFmt : shortDateFmt
  const startStr = fmt.format(parseUtcDate(startIso))
  const endStr = fmt.format(parseUtcDate(endIso))
  return `${startStr} → ${endStr}`
}

/**
 * Compute contribution and streak statistics from weekly calendar data.
 * @param {Array<Array<{ date: string, count: number, level: number }>>} weeks
 */
export function calculateStats(weeks) {
  const days = weeks.flat()
  if (days.length === 0) {
    return {
      total: 0,
      totalFormatted: '0',
      datesTotal: '',
      weekTotal: 0,
      weekTotalFormatted: '0',
      weekDatesTotal: '',
      maxCount: 0,
      dateBest: 'No activity',
      averageCount: '0.00',
      streakLongest: 0,
      datesLongest: 'No longest streak',
      streakCurrent: 0,
      datesCurrent: 'No current streak'
    }
  }

  let total = 0
  let maxCount = 0
  let bestDate = null

  let streakLongest = 0
  let longestStart = null
  let longestEnd = null
  let tempStreak = 0
  let tempStart = null

  for (const day of days) {
    total += day.count

    if (day.count > maxCount) {
      maxCount = day.count
      bestDate = day.date
    }

    if (day.count > 0) {
      if (tempStreak === 0) {
        tempStart = day.date
      }
      tempStreak++
      if (tempStreak >= streakLongest) {
        streakLongest = tempStreak
        longestStart = tempStart
        longestEnd = day.date
      }
    } else {
      tempStreak = 0
      tempStart = null
    }
  }

  // Current streak (allow today to have 0 contributions without breaking yesterday's streak)
  let streakCurrent = 0
  let currentStart = null
  let currentEnd = null

  for (let i = days.length - 1; i >= 0; i--) {
    const day = days[i]
    if (i === days.length - 1 && day.count === 0) {
      continue
    }
    if (day.count > 0) {
      if (streakCurrent === 0) {
        currentEnd = day.date
      }
      currentStart = day.date
      streakCurrent++
    } else {
      break
    }
  }

  // Current week total (last week in calendar)
  const currentWeek = weeks.at(-1) ?? []
  const weekTotal = currentWeek.reduce((sum, d) => sum + d.count, 0)
  const weekStart = currentWeek[0]?.date
  const weekEnd = currentWeek.at(-1)?.date

  const firstDate = days[0].date
  const lastDate = days.at(-1).date
  const averageCount = (total / days.length).toFixed(2)

  return {
    total,
    totalFormatted: total.toLocaleString('en-US'),
    datesTotal: formatRange(firstDate, lastDate),
    weekTotal,
    weekTotalFormatted: weekTotal.toLocaleString('en-US'),
    weekDatesTotal: formatRange(weekStart, weekEnd),
    maxCount,
    dateBest: bestDate ? shortDateFmt.format(parseUtcDate(bestDate)) : 'No activity',
    averageCount,
    streakLongest,
    datesLongest:
      streakLongest > 0
        ? formatRange(longestStart, longestEnd, streakLongest)
        : 'No longest streak',
    streakCurrent,
    datesCurrent:
      streakCurrent > 0
        ? formatRange(currentStart, currentEnd, streakCurrent)
        : 'No current streak'
  }
}
