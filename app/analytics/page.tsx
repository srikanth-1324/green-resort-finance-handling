'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/lib/store'
import DashboardLayout from '@/components/DashboardLayout'
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { format, subDays, parseISO } from 'date-fns'
import { Transaction } from '@/lib/types'

export default function AnalyticsPage() {
  const router = useRouter()
  const { user, loading, setLoading } = useAuthStore()
  const [mounted, setMounted] = useState(false)
  const [chartData, setChartData] = useState<any[]>([])
  const [categoryData, setCategoryData] = useState<any[]>([])
  const [loadingData, setLoadingData] = useState(true)

  useEffect(() => {
    setMounted(true)
    checkAuth()
  }, [])

  useEffect(() => {
    if (user && mounted) {
      loadAnalytics()
    }
  }, [user, mounted])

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

  const loadAnalytics = async () => {
    if (!user) return

    setLoadingData(true)
    try {
      const thirtyDaysAgo = format(subDays(new Date(), 30), 'yyyy-MM-dd')

      const { data, error } = await supabase
        .from('daily_summary')
        .select('*')
        .eq('user_id', user.id)
        .gte('date', thirtyDaysAgo)
        .order('date', { ascending: true })

      if (error) throw error

      // Format for line chart
      const lineData = data.map((item: any) => ({
        date: format(parseISO(item.date), 'MMM d'),
        income: item.total_income,
        expenses: item.total_expenses,
        balance: item.closing_balance,
      }))

      setChartData(lineData)

      // Calculate category stats from last 30 days transactions
      const { data: transactions, error: txError } = await supabase
        .from('transactions')
        .select('*')
        .eq('user_id', user.id)
        .gte('date', thirtyDaysAgo)

      if (!txError && transactions) {
        const expensesOnly = (transactions as Transaction[]).filter((t) => t.type === 'expense')
        const categories: { [key: string]: number } = {}

        expensesOnly.forEach((tx) => {
          const key = tx.particulars.substring(0, 15)
          categories[key] = (categories[key] || 0) + tx.amount
        })

        const categoryArray = Object.entries(categories)
          .map(([name, value]) => ({ name, value }))
          .sort((a, b) => b.value - a.value)
          .slice(0, 6)

        setCategoryData(categoryArray)
      }
    } catch (error) {
      console.error('Load analytics error:', error)
    } finally {
      setLoadingData(false)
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

  const COLORS = ['#22c55e', '#0ea5e9', '#ef4444', '#f59e0b', '#8b5cf6', '#ec4899']

  return (
    <DashboardLayout user={user}>
      <div className="space-y-6">
        {/* Header */}
        <div className="card p-6 animate-slideInDown">
          <h1 className="section-title">📈 Analytics & Trends</h1>
          <p className="text-gray-600">Analyze your last 30 days of financial activity</p>
        </div>

        {loadingData ? (
          <div className="text-center py-12">
            <div className="animate-pulse">
              <div className="h-12 w-12 bg-primary-500 rounded-full mx-auto"></div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Line Chart - Income vs Expenses */}
            <div className="card p-6 animate-slideInUp">
              <h3 className="text-lg font-bold text-gray-900 mb-6">💹 Income vs Expenses Trend</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip formatter={(value: any) => `₹${value.toLocaleString('en-IN')}`} />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="income"
                    stroke="#22c55e"
                    strokeWidth={2}
                    dot={{ fill: '#22c55e' }}
                    name="Income"
                  />
                  <Line
                    type="monotone"
                    dataKey="expenses"
                    stroke="#ef4444"
                    strokeWidth={2}
                    dot={{ fill: '#ef4444' }}
                    name="Expenses"
                  />
                  <Line
                    type="monotone"
                    dataKey="balance"
                    stroke="#0ea5e9"
                    strokeWidth={2}
                    dot={{ fill: '#0ea5e9' }}
                    name="Balance"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Pie Chart - Top Expense Categories */}
            {categoryData.length > 0 && (
              <div className="card p-6 animate-slideInUp" style={{ animationDelay: '100ms' }}>
                <h3 className="text-lg font-bold text-gray-900 mb-6">🥧 Top Expense Categories</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {categoryData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: any) => `₹${value.toLocaleString('en-IN')}`} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
