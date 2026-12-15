'use client'

import { Transaction } from '@/lib/types'
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts'

interface ChartsSectionProps {
  transactions: Transaction[]
}

export default function ChartsSection({ transactions }: ChartsSectionProps) {
  // Income vs Expense pie chart
  const totalIncome = transactions.filter((t) => t.type === 'income').reduce((sum, t) => sum + t.amount, 0)
  const totalExpense = transactions.filter((t) => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0)

  const pieData = [
    { name: 'Income', value: totalIncome, type: 'income' },
    { name: 'Expenses', value: totalExpense, type: 'expense' },
  ].filter((item) => item.value > 0)

  // Define colors based on type
  const getColor = (type: string) => {
    return type === 'income' ? '#22c55e' : '#ef4444' // green for income, red for expenses
  }

  // Category breakdown
  const categoryData = transactions.reduce(
    (acc, t) => {
      const existing = acc.find((item) => item.name === (t.particulars || 'Other'))
      if (existing) {
        existing.value += t.amount
      } else {
        acc.push({
          name: t.particulars.substring(0, 15),
          value: t.amount,
          type: t.type,
        })
      }
      return acc
    },
    [] as Array<{ name: string; value: number; type: string }>
  )

  if (pieData.length === 0) return null

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-slideInUp">
      {/* Income vs Expense Pie Chart */}
      <div className="card p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-6">📊 Income vs Expenses</h3>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {pieData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={getColor(entry.type)} />
              ))}
            </Pie>
            <Tooltip formatter={(value: any) => `₹${value.toLocaleString('en-IN')}`} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Top Categories Bar Chart */}
      <div className="card p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-6">📈 Top Transactions</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={categoryData.slice(0, 6)}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis
              dataKey="name"
              angle={-45}
              textAnchor="end"
              height={80}
              interval={0}
              tick={{ fontSize: 12 }}
            />
            <YAxis />
            <Tooltip
              formatter={(value: any) => `₹${value.toLocaleString('en-IN')}`}
              cursor={{ fill: 'rgba(0, 0, 0, 0.1)' }}
            />
            <Bar dataKey="value" fill="#0ea5e9" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
