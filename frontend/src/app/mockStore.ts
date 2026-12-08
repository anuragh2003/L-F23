export type ReportKind = 'lost' | 'found'

export type LocalReport = {
  id: string
  kind: ReportKind
  title: string
  description: string
  category: string
  zone: string
  occurredAt: string
  createdAt: string
  ownerEmail: string
}

export type LocalMatch = {
  report: LocalReport
  score: number
}

const REPORTS_KEY = 'traceback-demo-reports'
const LATEST_LOST_KEY = 'traceback-latest-lost-report'

function isLocalReport(value: unknown): value is LocalReport {
  if (!value || typeof value !== 'object') return false
  const report = value as Partial<LocalReport>
  return typeof report.id === 'string'
    && (report.kind === 'lost' || report.kind === 'found')
    && typeof report.title === 'string'
    && typeof report.description === 'string'
    && typeof report.category === 'string'
    && typeof report.zone === 'string'
    && typeof report.occurredAt === 'string'
    && typeof report.createdAt === 'string'
    && typeof report.ownerEmail === 'string'
}

export function readLocalReports(): LocalReport[] {
  const stored = localStorage.getItem(REPORTS_KEY)
  if (!stored) return []
  let value: unknown
  try {
    value = JSON.parse(stored)
  } catch (error) {
    throw new Error('Saved demo reports are unreadable. Clear this browser’s TraceBack demo data and try again.', { cause: error })
  }
  if (!Array.isArray(value) || !value.every(isLocalReport)) {
    throw new Error('Saved demo reports have an invalid format. Clear this browser’s TraceBack demo data and try again.')
  }
  return value
}

export function createLocalReport(input: Omit<LocalReport, 'id' | 'title' | 'occurredAt' | 'createdAt'> & {
  when: string
}): LocalReport {
  const createdAt = new Date()
  const id = `TB-${globalThis.crypto?.randomUUID?.().slice(0, 8).toUpperCase() ?? createdAt.getTime().toString(36).toUpperCase()}`
  const timeOffset = input.when.toLowerCase().includes('yesterday') ? 24 : input.when.toLowerCase().includes('morning') ? 4 : 0
  const report: LocalReport = {
    id,
    kind: input.kind,
    title: input.description.trim().split(/\s+/).slice(0, 5).join(' '),
    description: input.description.trim(),
    category: input.category,
    zone: input.zone,
    occurredAt: new Date(createdAt.getTime() - timeOffset * 60 * 60 * 1000).toISOString(),
    createdAt: createdAt.toISOString(),
    ownerEmail: input.ownerEmail,
  }
  const reports = [...readLocalReports(), report]
  localStorage.setItem(REPORTS_KEY, JSON.stringify(reports))
  if (report.kind === 'lost') localStorage.setItem(LATEST_LOST_KEY, report.id)
  return report
}

export function latestLocalReport(kind?: ReportKind): LocalReport | undefined {
  const reports = readLocalReports()
  if (!kind) return reports[reports.length - 1]
  if (kind === 'lost') {
    const latestLostId = localStorage.getItem(LATEST_LOST_KEY)
    const latestLost = reports.find((report) => report.id === latestLostId)
    if (latestLost) return latestLost
  }
  return [...reports].reverse().find((report) => report.kind === kind)
}

export function getLocalReport(reportId: string | undefined): LocalReport | undefined {
  return reportId ? readLocalReports().find((report) => report.id === reportId) : undefined
}

export function localMatches(reportId: string): LocalMatch[] {
  const reports = readLocalReports()
  const report = reports.find((entry) => entry.id === reportId)
  if (!report) return []
  return reports
    .filter((entry) => entry.kind !== report.kind && entry.category.toLowerCase() === report.category.toLowerCase())
    .map((candidate) => {
      const lost = report.kind === 'lost' ? report : candidate
      const found = report.kind === 'found' ? report : candidate
      return { report: candidate, score: matchScore(lost, found) }
    })
    .filter((match) => match.score >= 60)
    .sort((left, right) => right.score - left.score)
}

export function localReportsForOwner(ownerEmail: string | undefined): LocalReport[] {
  return readLocalReports().filter((report) => report.ownerEmail === (ownerEmail ?? 'guest'))
}

function matchScore(lost: LocalReport, found: LocalReport): number {
  const lostWords = new Set(`${lost.title} ${lost.description}`.toLowerCase().match(/[a-z0-9]+/g) ?? [])
  const foundWords = new Set(`${found.title} ${found.description}`.toLowerCase().match(/[a-z0-9]+/g) ?? [])
  const overlap = [...lostWords].filter((word) => foundWords.has(word)).length
  const union = new Set([...lostWords, ...foundWords]).size
  const text = union ? overlap / union : 0
  const location = lost.zone === found.zone ? 1 : 0.35
  const hours = Math.abs(new Date(lost.occurredAt).getTime() - new Date(found.occurredAt).getTime()) / 3_600_000
  const time = Math.max(0, 1 - hours / (24 * 30))
  return Math.round((text * 0.7 + location * 0.2 + time * 0.1) * 100)
}
