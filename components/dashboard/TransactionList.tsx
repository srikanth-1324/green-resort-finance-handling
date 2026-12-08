'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Transaction } from '@/lib/types'
import { Trash2, Edit2, MessageSquare } from 'lucide-react'
import { format } from 'date-fns'

interface TransactionListProps {
  transactions: Transaction[]
  selectedDate: string
  onReload: () => void
}

export default function TransactionList({ transactions, selectedDate, onReload }: TransactionListProps) {
  const [deleting, setDeleting] = useState<string | null>(null)

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this entry?')) return

    setDeleting(id)
    try {
      const { error } = await supabase.from('transactions').delete().eq('id', id)

      if (error) throw error

      onReload()
    } catch (error) {
      console.error('Delete error:', error)
      alert('Failed to delete transaction')
    } finally {
      setDeleting(null)
    }
  }

  if (transactions.length === 0) {
    return (
      <div className="card p-12 text-center animate-slideInUp">
        <div className="text-gray-400 text-6xl mb-4">📝</div>
        <h3 className="text-xl font-bold text-gray-900 mb-2">No entries for this day</h3>
        <p className="text-gray-600">Start by adding your first income or expense entry</p>
      </div>
    )
  }

  const incomeTransactions = transactions.filter((t) => t.type === 'income')
  const expenseTransactions = transactions.filter((t) => t.type === 'expense')

  const totalIncome = incomeTransactions.reduce((sum, t) => sum + t.amount, 0)
  const totalExpense = expenseTransactions.reduce((sum, t) => sum + t.amount, 0)

  return (
    <div className="space-y-6">
      {/* Income Section */}
      {incomeTransactions.length > 0 && (
        <div className="card p-6 animate-slideInUp">
          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <span className="text-2xl">💰</span> Income Entries
          </h3>

          <div className="space-y-3">
            {incomeTransactions.map((transaction) => (
              <div key={transaction.id} className="transaction-row group">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-gray-900">{transaction.particulars}</span>
                    {transaction.remarks && (
                      <span className="inline-flex items-center gap-1 text-gray-500 text-xs">
                        <MessageSquare size={14} />
                      </span>
                    )}
                  </div>
                  {transaction.remarks && <p className="text-sm text-gray-500">📝 {transaction.remarks}</p>}
                </div>
                <div className="text-right mr-4">
                  <p className="font-bold text-primary-600 text-lg">+ ₹{transaction.amount.toLocaleString('en-IN')}</p>
                  <p className="text-xs text-gray-500">{format(new Date(transaction.created_at), 'HH:mm')}</p>
                </div>
                <button
                  onClick={() => handleDelete(transaction.id)}
                  disabled={deleting === transaction.id}
                  className="p-2 opacity-0 group-hover:opacity-100 transition-opacity text-danger-600 hover:bg-danger-50 rounded"
                >
                  {deleting === transaction.id ? '...' : <Trash2 size={18} />}
                </button>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-4 border-t-2 border-primary-100">
            <p className="text-right text-lg font-bold text-primary-600">
              Total Income: ₹{totalIncome.toLocaleString('en-IN')}
            </p>
          </div>
        </div>
      )}

      {/* Expense Section */}
      {expenseTransactions.length > 0 && (
        <div className="card p-6 animate-slideInUp" style={{ animationDelay: '100ms' }}>
          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <span className="text-2xl">💸</span> Expense Entries
          </h3>

          <div className="space-y-3">
            {expenseTransactions.map((transaction) => (
              <div key={transaction.id} className="transaction-row group">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-gray-900">{transaction.particulars}</span>
                    {transaction.remarks && (
                      <span className="inline-flex items-center gap-1 text-gray-500 text-xs">
                        <MessageSquare size={14} />
                      </span>
                    )}
                  </div>
                  {transaction.remarks && <p className="text-sm text-gray-500">📝 {transaction.remarks}</p>}
                </div>
                <div className="text-right mr-4">
                  <p className="font-bold text-danger-600 text-lg">- ₹{transaction.amount.toLocaleString('en-IN')}</p>
                  <p className="text-xs text-gray-500">{format(new Date(transaction.created_at), 'HH:mm')}</p>
                </div>
                <button
                  onClick={() => handleDelete(transaction.id)}
                  disabled={deleting === transaction.id}
                  className="p-2 opacity-0 group-hover:opacity-100 transition-opacity text-danger-600 hover:bg-danger-50 rounded"
                >
                  {deleting === transaction.id ? '...' : <Trash2 size={18} />}
                </button>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-4 border-t-2 border-danger-100">
            <p className="text-right text-lg font-bold text-danger-600">
              Total Expenses: ₹{totalExpense.toLocaleString('en-IN')}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
