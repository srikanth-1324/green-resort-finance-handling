'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/lib/store'
import DashboardLayout from '@/components/DashboardLayout'
import { Calendar, Download, FileText } from 'lucide-react'
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, startOfYear, endOfYear } from 'date-fns'
import { DailySummary } from '@/lib/types'

export default function ReportsPage() {
  const router = useRouter()
  const { user, loading, setLoading } = useAuthStore()
  const [mounted, setMounted] = useState(false)
  const [summaries, setSummaries] = useState<DailySummary[]>([])
  const [dateRange, setDateRange] = useState('month')
  const [loadingSummaries, setLoadingSummaries] = useState(true)

  useEffect(() => {
    setMounted(true)
    checkAuth()
  }, [])

  useEffect(() => {
    if (user && mounted) {
      loadSummaries()
    }
  }, [user, mounted, dateRange])

  const checkAuth = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) {
        router.push('/auth/login')
      }
    } catch (error) {
      router.push('/auth/login')
    } finally {
      setLoading(false)
    }
  }

  const loadSummaries = async () => {
    if (!user) return

    setLoadingSummaries(true)
    try {
      const today = new Date()
      let startDate, endDate

      switch (dateRange) {
        case 'today':
          startDate = today
          endDate = today
          break
        case 'week':
          startDate = startOfWeek(today)
          endDate = endOfWeek(today)
          break
        case 'month':
          startDate = startOfMonth(today)
          endDate = endOfMonth(today)
          break
        case 'year':
          startDate = startOfYear(today)
          endDate = endOfYear(today)
          break
        default:
          startDate = startOfMonth(today)
          endDate = endOfMonth(today)
      }

      const { data, error } = await supabase
        .from('daily_summary')
        .select('*')
        .eq('user_id', user.id)
        .gte('date', format(startDate, 'yyyy-MM-dd'))
        .lte('date', format(endDate, 'yyyy-MM-dd'))
        .order('date', { ascending: false })

      if (error) throw error

      setSummaries((data || []) as DailySummary[])
    } catch (error) {
      console.error('Load summaries error:', error)
    } finally {
      setLoadingSummaries(false)
    }
  }

  if (!mounted || loading) {
    return (
      <DashboardLayout user={user}>
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-pulse">
            <div className="h-12 w-12 bg-primary-500 rounded-full"></div>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  const totalIncome = summaries.reduce((sum, s) => sum + s.total_income, 0)
  const totalExpenses = summaries.reduce((sum, s) => sum + s.total_expenses, 0)
  const netChange = totalIncome - totalExpenses

  return (
    <DashboardLayout user={user}>
      <div className="space-y-6">
        {/* Header */}
        <div className="card p-6 animate-slideInDown">
          <h1 className="section-title">📊 Reports & Analysis</h1>
          <p className="text-gray-600">View your financial summaries</p>
        </div>

        {/* Period Selection */}
        <div className="card p-6">
          <div className="flex flex-wrap gap-3">
            {[
              { value: 'today', label: 'Today' },
              { value: 'week', label: 'This Week' },
              { value: 'month', label: 'This Month' },
              { value: 'year', label: 'This Year' },
            ].map((option) => (
              <button
                key={option.value}
                onClick={() => setDateRange(option.value)}
                className={`px-6 py-2 rounded-lg font-semibold transition ${
                  dateRange === option.value
                    ? 'btn-primary'
                    : 'border-2 border-gray-300 text-gray-700 hover:border-primary-500'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card p-6 animate-slideInUp">
            <p className="text-gray-600 font-semibold mb-2">Total Income</p>
            <p className="text-4xl font-bold text-primary-600">₹{totalIncome.toLocaleString('en-IN')}</p>
          </div>
          <div className="card p-6 animate-slideInUp" style={{ animationDelay: '100ms' }}>
            <p className="text-gray-600 font-semibold mb-2">Total Expenses</p>
            <p className="text-4xl font-bold text-danger-600">₹{totalExpenses.toLocaleString('en-IN')}</p>
          </div>
          <div className="card p-6 animate-slideInUp" style={{ animationDelay: '200ms' }}>
            <p className="text-gray-600 font-semibold mb-2">Net Change</p>
            <p className={`text-4xl font-bold ${netChange >= 0 ? 'text-primary-600' : 'text-danger-600'}`}>
              ₹{netChange.toLocaleString('en-IN')}
            </p>
          </div>
        </div>

        {/* Summaries List */}
        <div className="card p-6 animate-slideInUp">
          <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
            <Calendar size={24} className="text-secondary-600" />
            Daily Summaries
          </h3>

          {loadingSummaries ? (
            <div className="text-center py-12">
              <p className="text-gray-600">Loading...</p>
            </div>
          ) : summaries.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="mx-auto text-gray-300 mb-4" size={48} />
              <p className="text-gray-600">No data for this period</p>
            </div>
          ) : (
            <div className="space-y-3">
              {summaries.map((summary) => (
                <div key={summary.id} className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                      <p className="font-semibold text-gray-900">
                        {format(new Date(summary.date), 'EEEE, MMMM d, yyyy')}
                      </p>
                      {summary.daily_remarks && (
                        <p className="text-sm text-gray-600 mt-2">📝 {summary.daily_remarks}</p>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-4 text-right">
                      <div>
                        <p className="text-xs text-gray-500">Income</p>
                        <p className="font-bold text-primary-600">+ ₹{summary.total_income.toLocaleString('en-IN')}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Expenses</p>
                        <p className="font-bold text-danger-600">- ₹{summary.total_expenses.toLocaleString('en-IN')}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Balance</p>
                        <p className={`font-bold ${summary.closing_balance >= 0 ? 'text-secondary-600' : 'text-danger-600'}`}>
                          ₹{summary.closing_balance.toLocaleString('en-IN')}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}
