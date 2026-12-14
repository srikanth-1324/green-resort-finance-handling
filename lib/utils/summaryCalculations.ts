import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, startOfYear, endOfYear } from 'date-fns'
import { Transaction } from '@/lib/types'

export type SummaryPeriod = 'today' | 'week' | 'month' | 'year'

export interface DateRange {
  start: string
  end: string
  label: string
}

export interface SummaryData {
  income: number
  expense: number
  netChange: number
  count: number
}

/**
 * Get start and end dates for a given period
 */
export const getDateRange = (period: SummaryPeriod): DateRange => {
  const today = new Date()
  
  switch (period) {
    case 'today':
      const todayStr = format(today, 'yyyy-MM-dd')
      return {
        start: todayStr,
        end: todayStr,
        label: format(today, 'MMM dd, yyyy'),
      }
    case 'week':
      return {
        start: format(startOfWeek(today), 'yyyy-MM-dd'),
        end: format(endOfWeek(today), 'yyyy-MM-dd'),
        label: `${format(startOfWeek(today), 'MMM dd')} - ${format(endOfWeek(today), 'MMM dd, yyyy')}`,
      }
    case 'month':
      return {
        start: format(startOfMonth(today), 'yyyy-MM-dd'),
        end: format(endOfMonth(today), 'yyyy-MM-dd'),
        label: format(today, 'MMMM yyyy'),
      }
    case 'year':
      return {
        start: format(startOfYear(today), 'yyyy-MM-dd'),
        end: format(endOfYear(today), 'yyyy-MM-dd'),
        label: format(today, 'yyyy'),
      }
  }
}

/**
 * Calculate summary totals for transactions in a date range
 */
export const calculateSummary = (transactions: Transaction[], startDate: string, endDate: string): SummaryData => {
  const filtered = transactions.filter((t) => {
    const tDate = t.date
    return tDate >= startDate && tDate <= endDate
  })

  const income = filtered
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0)

  const expense = filtered
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0)

  return {
    income,
    expense,
    netChange: income - expense,
    count: filtered.length,
  }
}

/**
 * Check if a date is today or in the past
 */
export const isToday = (date: string): boolean => {
  const today = format(new Date(), 'yyyy-MM-dd')
  return date === today
}

/**
 * Check if a date is in the future
 */
export const isFuture = (date: string): boolean => {
  const today = new Date(format(new Date(), 'yyyy-MM-dd'))
  const checkDate = new Date(date)
  return checkDate > today
}

/**
 * Check if a date is today or earlier
 */
export const isTodayOrPast = (date: string): boolean => {
  const today = new Date(format(new Date(), 'yyyy-MM-dd'))
  const checkDate = new Date(date)
  return checkDate <= today
}

/**
 * Get max date allowed (today)
 */
export const getMaxDate = (): string => {
  return format(new Date(), 'yyyy-MM-dd')
}
