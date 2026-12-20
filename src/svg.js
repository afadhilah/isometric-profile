const THEMES = {
  light: {
    bg: '#ffffff',
    border: '#d0d7de',
    cardBg: '#ffffff',
    cardBorder: '#d0d7de',
    title: '#1f2328',
    label: '#1f2328',
    muted: '#656d76',
    accent: '#1a7f37',
    levels: ['#ebedf0', '#9be9a8', '#40c463', '#30a14e', '#216e39']
  },
  dark: {
    bg: '#0d1117',
    border: '#30363d',
    cardBg: '#0d1117',
    cardBorder: '#30363d',
    title: '#e6edf3',
    label: '#e6edf3',
    muted: '#8b949e',
    accent: '#3fb950',
    levels: ['#21262d', '#0e4429', '#006d32', '#26a641', '#39d353']
  }
}

function escapeXml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')
}

/**
 * Darken a #rrggbb hex color by a factor (0..1).
 */
function shadeHex(hex, factor) {
  const clean = hex.replace('#', '')
  const r = Math.round(Number.parseInt(clean.slice(0, 2), 16) * factor)
  const g = Math.round(Number.parseInt(clean.slice(2, 4), 16) * factor)
  const b = Math.round(Number.parseInt(clean.slice(4, 6), 16) * factor)
  return `#${[r, g, b].map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('')}`
}

function fmt(n) {
  return Number(n.toFixed(2))
}

/**
 * Render a single 3D isometric prism as 3 SVG polygons (top, left, right faces).
 */
function renderCube(cx, cy, rx, ry, height, baseColor) {
  const topColor = baseColor
  const leftColor = shadeHex(baseColor, 0.84)
  const rightColor = shadeHex(baseColor, 0.68)

  const xL = fmt(cx - rx)
  const xC = fmt(cx)
  const xR = fmt(cx + rx)

  const bT = fmt(cy - ry)
  const bM = fmt(cy)
  const bB = fmt(cy + ry)

  const tT = fmt(cy - ry - height)
  const tM = fmt(cy - height)
  const tB = fmt(cy + ry - height)

  const topFace = `${xC},${tT} ${xR},${tM} ${xC},${tB} ${xL},${tM}`
  const leftFace = `${xL},${tM} ${xC},${tB} ${xC},${bB} ${xL},${bM}`
  const rightFace = `${xC},${tB} ${xR},${tM} ${xR},${bM} ${xC},${bB}`

  return [
    `<polygon points="${leftFace}" fill="${leftColor}"/>`,
    `<polygon points="${rightFace}" fill="${rightColor}"/>`,
    `<polygon points="${topFace}" fill="${topColor}"/>`
  ].join('')
}

/**
 * Render the complete 3D isometric GitHub contributions SVG.
 * @param {Array<Array<{ date: string, count: number, level: number }>>} weeks
 * @param {ReturnType<import('./stats.js').calculateStats>} stats
 * @param {'light' | 'dark'} themeName
 * @returns {string}
 */
export function renderIsometricSvg(weeks, stats, themeName = 'light') {
  const theme = THEMES[themeName] ?? THEMES.light

  const width = 880
  const height = 520

  const stepX = 12.2
  const stepY = 6.1
  const rx = 11.7
  const ry = 5.85
  const originX = 148
  const originY = 122
  const minHeight = 3.5
  const maxHeight = 96

  const cubes = []

  // Painter's algorithm: iterate back-to-front by (col, row)
  for (let col = 0; col < weeks.length; col++) {
    const week = weeks[col]
    for (let row = 0; row < week.length; row++) {
      const day = week[row]
      const cx = originX + (col - row) * stepX
      const cy = originY + (col + row) * stepY

      let cubeHeight = minHeight
      if (stats.maxCount > 0 && day.count > 0) {
        cubeHeight += (maxHeight / stats.maxCount) * day.count
      }

      const color = theme.levels[day.level] ?? theme.levels[0]
      cubes.push(renderCube(cx, cy, rx, ry, cubeHeight, color))
    }
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Isometric GitHub Contributions Graph">
  <defs>
    <style>
      .font-sans {
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica, Arial, sans-serif;
      }
      .section-title { font-size: 16px; font-weight: 600; fill: ${theme.title}; }
      .stat-num { font-size: 28px; font-weight: 700; fill: ${theme.accent}; }
      .stat-unit { font-size: 16px; font-weight: 600; fill: ${theme.accent}; }
      .stat-label { font-size: 13px; font-weight: 600; fill: ${theme.label}; }
      .stat-sub { font-size: 12px; font-weight: 400; fill: ${theme.muted}; }
      .avg-text { font-size: 13px; font-weight: 400; fill: ${theme.label}; }
      .avg-num { font-weight: 700; fill: ${theme.accent}; }
      .avg-muted { fill: ${theme.muted}; }
    </style>
  </defs>

  <!-- Card Background -->
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="10" fill="${theme.bg}" stroke="${theme.border}" stroke-width="1"/>

  <!-- 3D Isometric Contribution Graph -->
  <g id="isometric-graph" shape-rendering="geometricPrecision">
    ${cubes.join('\n    ')}
  </g>

  <!-- Contributions Summary (Top-Right) -->
  <g class="font-sans" transform="translate(468, 24)">
    <text x="0" y="14" class="section-title">Contributions</text>
    <rect x="0" y="24" width="376" height="96" rx="8" fill="${theme.cardBg}" stroke="${theme.cardBorder}" stroke-width="1"/>

    <!-- Total -->
    <g transform="translate(18, 60)">
      <text x="0" y="0" class="stat-num">${escapeXml(stats.totalFormatted)}</text>
      <text x="0" y="20" class="stat-label">Total</text>
      <text x="0" y="38" class="stat-sub">${escapeXml(stats.datesTotal)}</text>
    </g>

    <!-- This week -->
    <g transform="translate(152, 60)">
      <text x="0" y="0" class="stat-num">${escapeXml(stats.weekTotalFormatted)}</text>
      <text x="0" y="20" class="stat-label">This week</text>
      <text x="0" y="38" class="stat-sub">${escapeXml(stats.weekDatesTotal)}</text>
    </g>

    <!-- Best day -->
    <g transform="translate(278, 60)">
      <text x="0" y="0" class="stat-num">${escapeXml(stats.maxCount)}</text>
      <text x="0" y="20" class="stat-label">Best day</text>
      <text x="0" y="38" class="stat-sub">${escapeXml(stats.dateBest)}</text>
    </g>

    <!-- Average -->
    <text x="376" y="142" text-anchor="end" class="avg-text">
      Average: <tspan class="avg-num">${escapeXml(stats.averageCount)}</tspan> <tspan class="avg-muted">/ day</tspan>
    </text>
  </g>

  <!-- Streaks Summary (Bottom-Left) -->
  <g class="font-sans" transform="translate(36, 356)">
    <text x="0" y="14" class="section-title">Streaks</text>
    <rect x="0" y="24" width="292" height="96" rx="8" fill="${theme.cardBg}" stroke="${theme.cardBorder}" stroke-width="1"/>

    <!-- Longest streak -->
    <g transform="translate(18, 60)">
      <text x="0" y="0" class="stat-num">${escapeXml(stats.streakLongest)} <tspan class="stat-unit">days</tspan></text>
      <text x="0" y="20" class="stat-label">Longest</text>
      <text x="0" y="38" class="stat-sub">${escapeXml(stats.datesLongest)}</text>
    </g>

    <!-- Current streak -->
    <g transform="translate(156, 60)">
      <text x="0" y="0" class="stat-num">${escapeXml(stats.streakCurrent)} <tspan class="stat-unit">days</tspan></text>
      <text x="0" y="20" class="stat-label">Current</text>
      <text x="0" y="38" class="stat-sub">${escapeXml(stats.datesCurrent)}</text>
    </g>
  </g>
</svg>
`
}
