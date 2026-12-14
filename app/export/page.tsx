'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/lib/store'
import DashboardLayout from '@/components/DashboardLayout'
import { Download, Calendar, Loader } from 'lucide-react'
import { format, startOfMonth, endOfMonth } from 'date-fns'
import * as XLSX from 'xlsx'
import { Transaction, DailySummary } from '@/lib/types'

export default function ExportPage() {
  const router = useRouter()
  const { user, loading, setLoading } = useAuthStore()
  const [mounted, setMounted] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [startDate, setStartDate] = useState(format(startOfMonth(new Date()), 'yyyy-MM-dd'))
  const [endDate, setEndDate] = useState(format(endOfMonth(new Date()), 'yyyy-MM-dd'))

  useEffect(() => {
    setMounted(true)
    checkAuth()
  }, [])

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

  const handleExport = async () => {
    if (!user) return

    setExporting(true)
    try {
      // Fetch transactions
      const { data: transactions, error: txError } = await supabase
        .from('transactions')
        .select('*')
        .eq('user_id', user.id)
        .gte('date', startDate)
        .lte('date', endDate)
        .order('date', { ascending: false })

      if (txError) throw txError

      // Fetch summaries
      const { data: summaries, error: sumError } = await supabase
        .from('daily_summary')
        .select('*')
        .eq('user_id', user.id)
        .gte('date', startDate)
        .lte('date', endDate)
        .order('date', { ascending: false })

      if (sumError) throw sumError

      // Create workbook
      const workbook = XLSX.utils.book_new()

      // Sheet 1: Transactions
      const transactionData = (transactions as Transaction[]).map((t) => ({
        'Transaction Date': t.date,
        'Day': t.day,
        'Type': t.type.toUpperCase(),
        'Bank Account': t.bank_account === 'cash' ? 'Cash Account' : 'HDFC Account',
        'Particulars': t.particulars,
        'Amount': `₹${t.amount.toLocaleString('en-IN')}`,
        'Created At': format(new Date(t.created_at), 'dd/MM/yyyy HH:mm:ss'),
        'Modified At': t.modified_at ? format(new Date(t.modified_at), 'dd/MM/yyyy HH:mm:ss') : '-',
        'Is Modified': t.is_modified ? 'Yes' : 'No',
        'Remarks': t.remarks || '-',
        'Category': t.category || '-',
      }))

      const ws1 = XLSX.utils.json_to_sheet(transactionData)
      ws1['!cols'] = [
        { wch: 15 }, // Transaction Date
        { wch: 12 }, // Day
        { wch: 10 }, // Type
        { wch: 15 }, // Bank Account
        { wch: 25 }, // Particulars
        { wch: 12 }, // Amount
        { wch: 20 }, // Created At
        { wch: 20 }, // Modified At
        { wch: 12 }, // Is Modified
        { wch: 20 }, // Remarks
        { wch: 15 }, // Category
      ]
      XLSX.utils.book_append_sheet(workbook, ws1, 'Transactions')

      // Sheet 2: Daily Summaries
      const summaryData = (summaries as DailySummary[]).map((s) => ({
        'Date': s.date,
        'Opening Balance': s.opening_balance,
        'Total Income': s.total_income,
        'Total Expenses': s.total_expenses,
        'Closing Balance': s.closing_balance,
        'Remarks': s.daily_remarks || '',
      }))

      const ws2 = XLSX.utils.json_to_sheet(summaryData)
      ws2['!cols'] = [{ wch: 12 }, { wch: 15 }, { wch: 15 }, { wch: 15 }, { wch: 15 }, { wch: 30 }]
      XLSX.utils.book_append_sheet(workbook, ws2, 'Daily Summary')

      // Sheet 3: Summary Stats
      const totalIncome = (transactions as Transaction[])
        .filter((t) => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0)

      const totalExpenses = (transactions as Transaction[])
        .filter((t) => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0)

      const statsData = [
        { Metric: 'Total Transactions', Value: transactions?.length || 0 },
        { Metric: 'Total Income', Value: totalIncome },
        { Metric: 'Total Expenses', Value: totalExpenses },
        { Metric: 'Net Change', Value: totalIncome - totalExpenses },
        { Metric: 'Report Period', Value: `${startDate} to ${endDate}` },
      ]

      const ws3 = XLSX.utils.json_to_sheet(statsData)
      ws3['!cols'] = [{ wch: 20 }, { wch: 20 }]
      XLSX.utils.book_append_sheet(workbook, ws3, 'Summary Stats')

      // Download
      XLSX.writeFile(
        workbook,
        `CashFlow_Report_${format(new Date(), 'yyyy-MM-dd_HHmmss')}.xlsx`
      )

      alert('Export successful!')
    } catch (error) {
      console.error('Export error:', error)
      alert('Failed to export data')
    } finally {
      setExporting(false)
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

  return (
    <DashboardLayout user={user}>
      <div className="max-w-2xl mx-auto">
        <div className="space-y-6">
          {/* Header */}
          <div className="card p-6 animate-slideInDown">
            <h1 className="section-title">📥 Export Data to Excel</h1>
            <p className="text-gray-600">Download your transaction records and summaries</p>
          </div>

          {/* Export Card */}
          <div className="card p-8 animate-slideInUp">
            <div className="space-y-6">
              {/* Info Box */}
              <div className="p-4 bg-secondary-50 border border-secondary-200 rounded-lg text-secondary-700">
                <p className="font-semibold mb-2">📊 What's included in the export:</p>
                <ul className="text-sm space-y-1">
                  <li>✓ All transactions (income & expenses)</li>
                  <li>✓ Transaction creation date & time</li>
                  <li>✓ Modification date & time (if edited)</li>
                  <li>✓ Bank account for each transaction (Cash/HDFC)</li>
                  <li>✓ Daily summaries with remarks</li>
                  <li>✓ Summary statistics</li>
                  <li>✓ Complete audit trail with timestamps</li>
                </ul>
              </div>

              {/* Date Range Selection */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    <Calendar className="inline mr-2" size={16} />
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    <Calendar className="inline mr-2" size={16} />
                    End Date
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    max={format(new Date(), 'yyyy-MM-dd')}
                    className="input-field"
                  />
                  <p className="text-xs text-gray-500 mt-1">📅 Can only select today or past dates</p>
                </div>
              </div>

              {/* Export Button */}
              <button
                onClick={handleExport}
                disabled={exporting}
                className="w-full btn-primary rounded-lg py-3 font-semibold flex items-center justify-center gap-2 text-lg"
              >
                {exporting ? (
                  <>
                    <Loader size={24} className="animate-spin" />
                    Generating Excel...
                  </>
                ) : (
                  <>
                    <Download size={24} />
                    Download as Excel
                  </>
                )}
              </button>

              {/* Features List */}
              <div className="border-t pt-6">
                <p className="text-sm font-semibold text-gray-700 mb-4">Why export to Excel?</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { icon: '📋', title: 'Easy Sharing', desc: 'Share reports with accountant or team' },
                    { icon: '🔍', title: 'Deep Analysis', desc: 'Create custom charts and pivots' },
                    { icon: '💾', title: 'Backup', desc: 'Keep offline copy of your records' },
                    { icon: '📊', title: 'Auditing', desc: 'Complete transaction history' },
                  ].map((feature, idx) => (
                    <div key={idx} className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-lg mb-1">{feature.icon}</p>
                      <p className="font-semibold text-gray-900 text-sm">{feature.title}</p>
                      <p className="text-xs text-gray-600">{feature.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
