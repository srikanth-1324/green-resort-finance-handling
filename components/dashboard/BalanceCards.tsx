'use client'

import { TrendingUp, TrendingDown, Wallet, ArrowUpRight } from 'lucide-react'

interface BalanceCardsProps {
  opening: number
  income: number
  expenses: number
  closing: number
}

export default function BalanceCards({ opening, income, expenses, closing }: BalanceCardsProps) {
  const formatAmount = (amount: number) => `₹${amount.toLocaleString('en-IN')}`

  const cards = [
    {
      title: 'Opening Balance',
      amount: opening,
      icon: Wallet,
      bgGradient: 'from-blue-100 to-blue-50',
      iconColor: 'text-secondary-600',
      trend: null,
    },
    {
      title: 'Total Income',
      amount: income,
      icon: TrendingUp,
      bgGradient: 'from-green-100 to-green-50',
      iconColor: 'text-primary-600',
      trend: '+',
    },
    {
      title: 'Total Expenses',
      amount: expenses,
      icon: TrendingDown,
      bgGradient: 'from-red-100 to-red-50',
      iconColor: 'text-danger-600',
      trend: '-',
    },
    {
      title: 'Closing Balance',
      amount: closing,
      icon: ArrowUpRight,
      bgGradient: closing >= 0 ? 'from-purple-100 to-purple-50' : 'from-orange-100 to-orange-50',
      iconColor: closing >= 0 ? 'text-purple-600' : 'text-orange-600',
      trend: closing >= 0 ? '+' : '-',
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
      {cards.map((card, idx) => {
        const Icon = card.icon
        return (
          <div
            key={idx}
            className="card p-6 overflow-hidden animate-slideInUp hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
            style={{ animationDelay: `${idx * 100}ms` }}
          >
            {/* Background Gradient */}
            <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${card.bgGradient} opacity-50 rounded-full -mr-12 -mt-12`}></div>

            {/* Content */}
            <div className="relative z-10">
              <div className="flex items-start justify-between mb-4">
                <h3 className="text-gray-600 font-semibold text-sm">{card.title}</h3>
                <div className={`p-3 bg-gradient-to-br ${card.bgGradient} rounded-lg`}>
                  <Icon className={`${card.iconColor}`} size={20} />
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-3xl font-bold text-gray-900">{formatAmount(card.amount)}</p>
                {card.trend && (
                  <p className="text-xs font-semibold text-gray-500">
                    {card.trend} this session
                  </p>
                )}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
