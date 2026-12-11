import { apiRequest } from './apiClient.js'

/**
 * A scholarship as the UI uses it. Anything the backend did not provide is
 * null (or an empty list), never a made-up value.
 *
 * @typedef {Object} Scholarship
 * @property {string} id
 * @property {string|null} title
 * @property {string|null} provider
 * @property {number|string|null} amount  number, or free text such as "Up to $5,000"
 * @property {string|null} currency       ISO 4217 code, when the backend sends one
 * @property {string|null} deadline       ISO date, or free text such as "Rolling"
 * @property {string[]} eligibility
 * @property {string|null} url
 */

// The backend's field names, in one place. Change them here if the API schema differs.
const FIELD_ALIASES = {
  id: ['id', 'scholarship_id'],
  title: ['title', 'name'],
  provider: ['provider', 'organization'],
  amount: ['amount'],
  currency: ['currency'],
  deadline: ['deadline'],
  eligibility: ['eligibility'],
  url: ['url', 'link'],
}

function pick(record, field) {
  for (const key of FIELD_ALIASES[field]) {
    const value = record[key]
    if (value !== undefined && value !== null && value !== '') return value
  }
  return null
}

function toText(value) {
  if (typeof value === 'string') return value.trim() || null
  if (typeof value === 'number' && Number.isFinite(value)) return String(value)
  return null
}

function toAmount(value) {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null
  if (typeof value === 'string') return value.trim() || null
  return null
}

function toEligibilityList(value) {
  if (value === null) return []
  return (Array.isArray(value) ? value : [value])
    .filter((item) => typeof item === 'string' || typeof item === 'number')
    .map((item) => String(item).trim())
    .filter(Boolean)
}

/** @returns {Scholarship} */
export function normalizeScholarship(record, index = 0) {
  const id = toText(pick(record, 'id'))
  return {
    id: id ?? `row-${index}`,
    title: toText(pick(record, 'title')),
    provider: toText(pick(record, 'provider')),
    amount: toAmount(pick(record, 'amount')),
    currency: toText(pick(record, 'currency')),
    deadline: toText(pick(record, 'deadline')),
    eligibility: toEligibilityList(pick(record, 'eligibility')),
    url: toText(pick(record, 'url')),
  }
}

// Accepts a bare array or an object that wraps the array.
function extractRecords(payload) {
  const list = Array.isArray(payload)
    ? payload
    : ['items', 'results', 'scholarships', 'data'].map((key) => payload?.[key]).find(Array.isArray)

  if (!list) throw new Error('The server returned scholarships in an unexpected format.')
  return list.filter((record) => record !== null && typeof record === 'object' && !Array.isArray(record))
}

/** GET /scholarships @returns {Promise<Scholarship[]>} */
export async function getScholarships({ signal } = {}) {
  const payload = await apiRequest('/scholarships', { signal })
  return extractRecords(payload).map(normalizeScholarship)
}
