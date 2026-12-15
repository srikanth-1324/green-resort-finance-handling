'use client'

import { SummaryPeriod, SummaryData } from '@/lib/utils/summaryCalculations'

interface SummaryTabsProps {
  period: SummaryPeriod
  onPeriodChange: (period: SummaryPeriod) => void
  data: SummaryData
}

export default function SummaryTabs({ period, onPeriodChange, data }: SummaryTabsProps) {
  const tabs: { id: SummaryPeriod; label: string }[] = [
    { id: 'today', label: 'Today' },
    { id: 'week', label: 'This Week' },
    { id: 'month', label: 'This Month' },
    { id: 'year', label: 'This Year' },
  ]

  return (
    <div className="card p-6 animate-slideInUp">
      {/* Tab Buttons */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onPeriodChange(tab.id)}
            className={`px-4 py-2 rounded-lg font-semibold transition-all ${
              period === tab.id
                ? 'bg-primary-600 text-white shadow-md'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Total Income */}
        <div className="bg-gradient-to-br from-primary-50 to-primary-100 rounded-lg p-4 border border-primary-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-semibold text-gray-700">Total Income</span>
            <span className="text-2xl">💰</span>
          </div>
          <p className="text-3xl font-bold text-primary-600">₹{data.income.toLocaleString('en-IN')}</p>
          <p className="text-xs text-gray-600 mt-1">{data.income > 0 ? 'Income generated' : '0 income entries'}</p>
        </div>

        {/* Total Expenses */}
        <div className="bg-gradient-to-br from-danger-50 to-danger-100 rounded-lg p-4 border border-danger-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-semibold text-gray-700">Total Expenses</span>
            <span className="text-2xl">💸</span>
          </div>
          <p className="text-3xl font-bold text-danger-600">₹{data.expense.toLocaleString('en-IN')}</p>
          <p className="text-xs text-gray-600 mt-1">{data.expense > 0 ? 'Expenses incurred' : '0 expense entries'}</p>
        </div>

        {/* Net Change */}
        <div
          className={`bg-gradient-to-br rounded-lg p-4 border ${
            data.netChange >= 0
              ? 'from-green-50 to-green-100 border-green-200'
              : 'from-orange-50 to-orange-100 border-orange-200'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-semibold text-gray-700">Net Change</span>
            <span className="text-2xl">{data.netChange >= 0 ? '📈' : '📉'}</span>
          </div>
          <p className={`text-3xl font-bold ${data.netChange >= 0 ? 'text-green-600' : 'text-orange-600'}`}>
            {data.netChange >= 0 ? '+' : '-'}₹{Math.abs(data.netChange).toLocaleString('en-IN')}
          </p>
          <p className="text-xs text-gray-600 mt-1">{data.netChange >= 0 ? 'Surplus' : 'Deficit'}</p>
        </div>

        {/* Transaction Count */}
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4 border border-blue-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-semibold text-gray-700">Transactions</span>
            <span className="text-2xl">📊</span>
          </div>
          <p className="text-3xl font-bold text-blue-600">{data.count}</p>
          <p className="text-xs text-gray-600 mt-1">{data.count === 1 ? '1 entry' : `${data.count} entries`}</p>
        </div>
      </div>
    </div>
  )
}
