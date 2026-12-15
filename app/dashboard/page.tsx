'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { useAuthStore, useTransactionStore, useProfileStore } from '@/lib/store'
import { Transaction, DailySummary, UserProfile } from '@/lib/types'
import DashboardLayout from '@/components/DashboardLayout'
import DashboardHeader from '@/components/dashboard/DashboardHeader'
import BalanceCards from '@/components/dashboard/BalanceCards'
import TransactionForm from '@/components/dashboard/TransactionForm'
import TransactionList from '@/components/dashboard/TransactionList'
import DailySummarySection from '@/components/dashboard/DailySummarySection'
import ChartsSection from '@/components/dashboard/ChartsSection'
import SummaryTabs from '@/components/dashboard/SummaryTabs'
import { format } from 'date-fns'
import { 
  SummaryPeriod, 
  getDateRange, 
  calculateSummary, 
  isToday, 
  isFuture,
  SummaryData 
} from '@/lib/utils/summaryCalculations'

export default function DashboardPage() {
  const router = useRouter()
  const { user, setUser, loading, setLoading } = useAuthStore()
  const { transactions, selectedDate, setTransactions, setSelectedDate, setDailySummary } = useTransactionStore()
  const { profile, setProfile } = useProfileStore()
  const [mounted, setMounted] = useState(false)
  const [dashboardLoading, setDashboardLoading] = useState(true)
  const [openingBalance, setOpeningBalance] = useState(0)
  const [showForm, setShowForm] = useState(false)
  const [summaryPeriod, setSummaryPeriod] = useState<SummaryPeriod>('today')
  const [summaryData, setSummaryData] = useState<SummaryData>({
    income: 0,
    expense: 0,
    netChange: 0,
    count: 0,
  })

  const [allTransactions, setAllTransactions] = useState<Transaction[]>([])

  useEffect(() => {
    setMounted(true)
    checkAuthAndLoadData()
  }, [])

  useEffect(() => {
    if (selectedDate) {
      loadTransactions(selectedDate)
    }
  }, [selectedDate])

  useEffect(() => {
    // When summary period changes, load all transactions for that period
    loadAllTransactionsForPeriod()
  }, [summaryPeriod])

  useEffect(() => {
    // Calculate summary for the selected period
    const range = getDateRange(summaryPeriod)
    // Use allTransactions if available (for week/month/year views), otherwise use current transactions
    const transactionsToUse = allTransactions.length > 0 ? allTransactions : transactions
    const summary = calculateSummary(transactionsToUse, range.start, range.end)
    setSummaryData(summary)
  }, [summaryPeriod, transactions, allTransactions])

  const checkAuthAndLoadData = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        router.push('/auth/login')
        return
      }

      // Check if email is verified
      if (!user.email_confirmed_at) {
        router.push(`/auth/verify-email?email=${encodeURIComponent(user.email || '')}`)
        return
      }

      setUser(user)

      // Load user profile
      const { data: profileData, error: profileError } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', user.id)
        .single()

      if (!profileError && profileData) {
        setProfile(profileData as UserProfile)
      }

      // Load transactions for selected date
      await loadTransactions(selectedDate)
    } catch (error) {
      console.error('Auth check error:', error)
      router.push('/auth/login')
    } finally {
      setDashboardLoading(false)
      setLoading(false)
    }
  }

  const loadTransactions = async (date: string) => {
    if (!user) return

    try {
      const { data, error } = await supabase
        .from('transactions')
        .select('*')
        .eq('user_id', user.id)
        .eq('date', date)
        .order('created_at', { ascending: false })

      if (error) throw error

      setTransactions((data || []) as Transaction[])

      // Calculate opening balance from previous day
      const previousDate = new Date(date)
      previousDate.setDate(previousDate.getDate() - 1)
      const prevDateStr = format(previousDate, 'yyyy-MM-dd')

      const { data: prevSummary } = await supabase
        .from('daily_summary')
        .select('closing_balance')
        .eq('user_id', user.id)
        .eq('date', prevDateStr)
        .single()

      const calculatedOpeningBalance = prevSummary?.closing_balance || 0
      setOpeningBalance(calculatedOpeningBalance)

      // Calculate and save daily summary immediately with the correct opening balance
      const totalIncome = (data || [])
        .filter((t: Transaction) => t.type === 'income')
        .reduce((sum, t: Transaction) => sum + t.amount, 0)

      const totalExpenses = (data || [])
        .filter((t: Transaction) => t.type === 'expense')
        .reduce((sum, t: Transaction) => sum + t.amount, 0)

      const closingBalance = calculatedOpeningBalance + totalIncome - totalExpenses

      const { data: existingSummary } = await supabase
        .from('daily_summary')
        .select('*')
        .eq('user_id', user.id)
        .eq('date', date)
        .single()

      const summary: DailySummary = {
        id: existingSummary?.id || crypto.randomUUID(),
        user_id: user.id,
        date: date,
        opening_balance: calculatedOpeningBalance,
        total_income: totalIncome,
        total_expenses: totalExpenses,
        closing_balance: closingBalance,
        daily_remarks: existingSummary?.daily_remarks || null,
        email_sent: existingSummary?.email_sent || false,
        created_at: existingSummary?.created_at || new Date().toISOString(),
      }

      setDailySummary(summary)

      // Auto-save daily summary to database
      await supabase
        .from('daily_summary')
        .upsert({
          id: summary.id,
          user_id: user.id,
          date: date,
          opening_balance: summary.opening_balance,
          total_income: summary.total_income,
          total_expenses: summary.total_expenses,
          closing_balance: summary.closing_balance,
          daily_remarks: summary.daily_remarks,
          email_sent: summary.email_sent,
          created_at: summary.created_at,
        }, { onConflict: 'user_id,date' })
    } catch (error) {
      console.error('Load transactions error:', error)
    }
  }

  const loadAllTransactionsForPeriod = async () => {
    if (!user) return

    try {
      const range = getDateRange(summaryPeriod)
      const { data, error } = await supabase
        .from('transactions')
        .select('*')
        .eq('user_id', user.id)
        .gte('date', range.start)
        .lte('date', range.end)
        .order('date', { ascending: false })

      if (error) throw error

      setAllTransactions((data || []) as Transaction[])
    } catch (error) {
      console.error('Load all transactions error:', error)
    }
  }

  const loadDailySummary = async () => {
    // Daily summary is now calculated and saved in loadTransactions
    // This function is kept for backward compatibility but most logic moved to loadTransactions
    // to ensure opening balance and daily summary are always in sync
  }

  const handleAddTransaction = async (dataArray: any[]) => {
    if (!user) return

    try {
      const transactions: Transaction[] = dataArray.map((data) => ({
        id: crypto.randomUUID(),
        user_id: user.id,
        amount: data.amount,
        type: data.type,
        particulars: data.particulars,
        category: data.category || null,
        remarks: data.remarks || null,
        date: selectedDate,
        day: format(new Date(selectedDate), 'EEEE'),
        bank_account: data.bank_account || 'cash',
        created_at: new Date().toISOString(),
        timestamp: new Date().toISOString(),
      }))

      const { error } = await supabase.from('transactions').insert(transactions)

      if (error) throw error

      await loadTransactions(selectedDate)
      setShowForm(false)
    } catch (error) {
      console.error('Add transaction error:', error)
      alert('Failed to add transactions')
    }
  }

  const handleDateChange = async (date: string) => {
    // Prevent selecting future dates
    if (isFuture(date)) {
      alert('Cannot select future dates')
      return
    }
    setSelectedDate(date)
    await loadTransactions(date)
  }

  if (!mounted || loading || dashboardLoading) {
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

  if (!user) {
    return null
  }

  const totalIncome = transactions.filter((t) => t.type === 'income').reduce((sum, t) => sum + t.amount, 0)
  const totalExpenses = transactions.filter((t) => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0)
  const closingBalance = openingBalance + totalIncome - totalExpenses

  return (
    <DashboardLayout user={user}>
      <div className="space-y-6 pb-20">
        {/* Header */}
        <DashboardHeader onDateChange={handleDateChange} selectedDate={selectedDate} />

        {/* Balance Cards */}
        <BalanceCards
          opening={openingBalance}
          income={totalIncome}
          expenses={totalExpenses}
          closing={closingBalance}
        />

        {/* Summary Tabs */}
        <SummaryTabs 
          period={summaryPeriod}
          onPeriodChange={setSummaryPeriod}
          data={summaryData}
        />

        {/* Add Transaction Button - For Today and Past Dates */}
        <div className="flex gap-4">
          <button
            onClick={() => setShowForm(!showForm)}
            className="btn-primary rounded-lg flex items-center gap-2"
          >
            {showForm ? '✕ Cancel' : '+ Add Entry'}
          </button>
        </div>

        {/* Transaction Form */}
        {showForm && (
          <TransactionForm 
            onSubmit={handleAddTransaction}
            selectedDate={selectedDate}
          />
        )}

        {/* Daily Summary */}
        <DailySummarySection selectedDate={selectedDate} />

        {/* Charts */}
        <ChartsSection transactions={transactions} />

        {/* Transaction List */}
        <TransactionList transactions={transactions} selectedDate={selectedDate} onReload={() => loadTransactions(selectedDate)} />
      </div>
    </DashboardLayout>
  )
}
