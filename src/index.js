import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fetchContributions, generateDemoContributions } from './github.js'
import { calculateStats } from './stats.js'
import { renderIsometricSvg } from './svg.js'

function parseArgs(argv) {
  const args = {
    demo: false,
    username: process.env.GITHUB_USERNAME || '',
    token: process.env.GITHUB_TOKEN || '',
    outDir: process.env.OUT_DIR || 'dist'
  }

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--demo') {
      args.demo = true
    } else if (arg === '--username' && argv[i + 1]) {
      args.username = argv[++i]
    } else if (arg === '--out-dir' && argv[i + 1]) {
      args.outDir = argv[++i]
    }
  }

  return args
}

async function main() {
  const args = parseArgs(process.argv.slice(2))

  const data = args.demo
    ? generateDemoContributions()
    : await fetchContributions(args.username, args.token)

  const stats = calculateStats(data.weeks)
  const outDir = resolve(process.cwd(), args.outDir)
  await mkdir(outDir, { recursive: true })

  const lightSvg = renderIsometricSvg(data.weeks, stats, 'light')
  const darkSvg = renderIsometricSvg(data.weeks, stats, 'dark')

  const lightPath = resolve(outDir, 'isometric-light.svg')
  const darkPath = resolve(outDir, 'isometric-dark.svg')

  await Promise.all([
    writeFile(lightPath, lightSvg, 'utf8'),
    writeFile(darkPath, darkSvg, 'utf8')
  ])

  console.log(
    `Generated isometric SVGs (${args.demo ? 'demo' : args.username}): ` +
      `${stats.totalFormatted} contributions, longest streak ${stats.streakLongest}d, current streak ${stats.streakCurrent}d`
  )
  console.log(`  - ${lightPath}`)
  console.log(`  - ${darkPath}`)
}

main().catch((err) => {
  console.error(err.message || err)
  process.exit(1)
})
