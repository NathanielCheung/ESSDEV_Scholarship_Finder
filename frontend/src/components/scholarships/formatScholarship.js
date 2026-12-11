const DEFAULT_CURRENCY = 'CAD'
const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/

const dateFormatter = new Intl.DateTimeFormat('en-CA', { dateStyle: 'medium' })

function safeCurrency(code) {
  return code && /^[A-Za-z]{3}$/.test(code) ? code.toUpperCase() : DEFAULT_CURRENCY
}

// Returns display text, or null when the amount is unknown.
// Amounts that are zero or negative are treated as unknown rather than shown as "$0".
export function formatAmount(amount, currency) {
  if (amount === null || amount === undefined) return null

  // Decimal fields are often serialized as strings, for example "5000.00".
  const value =
    typeof amount === 'string' && /^\d+(\.\d+)?$/.test(amount.trim()) ? Number(amount) : amount

  if (typeof value === 'number') {
    if (!Number.isFinite(value) || value <= 0) return null
    const digits = Number.isInteger(value) ? 0 : 2
    return new Intl.NumberFormat('en-CA', {
      style: 'currency',
      currency: safeCurrency(currency),
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    }).format(value)
  }

  // Free text such as "Up to $5,000" is shown as written.
  return typeof value === 'string' ? value.trim() || null : null
}

// Returns display text, or null when there is no deadline.
// Date-only values are read as local dates so the day does not shift with the time zone.
// Text that is not a date, such as "Rolling", is shown as written.
export function formatDeadline(deadline) {
  if (deadline === null || deadline === undefined) return null
  const text = String(deadline).trim()
  if (!text) return null

  const dateOnly = DATE_ONLY.exec(text)
  let date
  if (dateOnly) {
    const [year, month, day] = dateOnly.slice(1).map(Number)
    date = new Date(year, month - 1, day)
    const isRealDate =
      date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
    if (!isRealDate) return text
  } else {
    date = new Date(text)
  }

  return Number.isNaN(date.getTime()) ? text : dateFormatter.format(date)
}

// Only http(s) links are rendered, so a bad record cannot inject a javascript: URL.
export function safeExternalUrl(value) {
  if (!value) return null
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null
  } catch {
    return null
  }
}
