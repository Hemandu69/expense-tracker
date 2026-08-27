/**
 * Safely escapes characters that have special meaning in regular expressions
 * to prevent ReDoS (Regular Expression Denial of Service) and regex injection.
 */
export function escapeRegex(text: string): string {
  if (!text || typeof text !== 'string') return ''
  return text.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&')
}

/**
 * Sanitizes cell values for CSV exports to prevent CSV / Spreadsheet Formula Injection (CWE-1236).
 * Prepends a single quote if the cell begins with =, +, -, @, tab, or carriage return.
 */
export function sanitizeCsvCell(value: unknown): string {
  if (value === null || value === undefined) return '""'
  let str = String(value)
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`
  }
  return `"${str.replace(/"/g, '""')}"`
}

/**
 * Validates whether a given string is a 24-character hexadecimal MongoDB ObjectId.
 */
export function isValidObjectId(id: string): boolean {
  if (typeof id !== 'string') return false
  return /^[0-9a-fA-F]{24}$/.test(id)
}