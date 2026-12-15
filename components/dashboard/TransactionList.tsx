'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Transaction } from '@/lib/types'
import { Trash2, Edit2, MessageSquare, Check, X } from 'lucide-react'
import { format } from 'date-fns'
import { isFuture } from '@/lib/utils/summaryCalculations'

interface TransactionListProps {
  transactions: Transaction[]
  selectedDate: string
  onReload: () => void
  openingBalance?: number
}

export default function TransactionList({ transactions, selectedDate, onReload, openingBalance = 0 }: TransactionListProps) {
  const [deleting, setDeleting] = useState<string | null>(null)
  const [editing, setEditing] = useState<string | null>(null)
  const [editData, setEditData] = useState<any>(null)

  const handleDelete = async (id: string) => {
    // Prevent deleting future date transactions
    const transaction = transactions.find(t => t.id === id)
    if (transaction && isFuture(transaction.date)) {
      alert('Cannot delete transactions for future dates')
      return
    }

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

  const handleEdit = (transaction: Transaction) => {
    setEditing(transaction.id)
    setEditData({ ...transaction })
  }

  const handleCancelEdit = () => {
    setEditing(null)
    setEditData(null)
  }

  const handleEditChange = (field: string, value: any) => {
    setEditData((prev: any) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleSaveEdit = async (id: string) => {
    // Prevent editing future date transactions
    const transaction = transactions.find(t => t.id === id)
    if (transaction && isFuture(transaction.date)) {
      alert('Cannot edit transactions for future dates')
      return
    }

    // Validation
    if (!editData.amount || editData.amount <= 0) {
      alert('Amount must be a positive number')
      return
    }

    if (!editData.particulars.trim()) {
      alert('Please enter particulars/description')
      return
    }

    try {
      const { error } = await supabase
        .from('transactions')
        .update({
          type: editData.type,
          amount: parseFloat(editData.amount.toString()),
          particulars: editData.particulars.trim(),
          remarks: editData.remarks?.trim() || null,
          bank_account: editData.bank_account,
          modified_at: new Date().toISOString(),
          is_modified: true,
        })
        .eq('id', id)

      if (error) throw error

      setEditing(null)
      setEditData(null)
      onReload()
    } catch (error) {
      console.error('Update error:', error)
      alert('Failed to update transaction')
    }
  }

  const getBankAccountIcon = (account: string) => {
    return account === 'cash' ? '💵 Cash Account' : '🏦 HDFC Account'
  }

  if (transactions.length === 0) {
    return (
      <div className="space-y-6">
        {/* Opening Balance Info */}
        <div className="card p-4 bg-gradient-to-r from-blue-50 to-blue-50 border border-blue-200 animate-slideInUp">
          <div className="flex items-start gap-3">
            <span className="text-2xl">📊</span>
            <div>
              <h4 className="font-semibold text-gray-900">Opening Balance</h4>
              <p className="text-sm text-gray-600 mt-1">
                ₹{openingBalance.toLocaleString('en-IN')}
              </p>
              <p className="text-xs text-gray-500 mt-2">
                💡 <span className="italic">Opening balance is calculated from yesterday's last entry at 8pm (previous day's closing balance). This becomes today's starting balance.</span>
              </p>
            </div>
          </div>
        </div>

        {/* No entries message */}
        <div className="card p-12 text-center animate-slideInUp">
          <div className="text-gray-400 text-6xl mb-4">📝</div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">No entries for this day</h3>
          <p className="text-gray-600">Start by adding your first income or expense entry</p>
        </div>
      </div>
    )
  }

  const incomeTransactions = transactions.filter((t) => t.type === 'income')
  const expenseTransactions = transactions.filter((t) => t.type === 'expense')

  const totalIncome = incomeTransactions.reduce((sum, t) => sum + t.amount, 0)
  const totalExpense = expenseTransactions.reduce((sum, t) => sum + t.amount, 0)

  return (
    <div className="space-y-6">
      {/* Opening Balance Info */}
      <div className="card p-4 bg-gradient-to-r from-blue-50 to-blue-50 border border-blue-200 animate-slideInUp">
        <div className="flex items-start gap-3">
          <span className="text-2xl">📊</span>
          <div>
            <h4 className="font-semibold text-gray-900">Opening Balance</h4>
            <p className="text-sm text-gray-600 mt-1">
              ₹{openingBalance.toLocaleString('en-IN')}
            </p>
            <p className="text-xs text-gray-500 mt-2">
              💡 <span className="italic">Opening balance is calculated from yesterday's last entry at 8pm (previous day's closing balance). This becomes today's starting balance.</span>
            </p>
          </div>
        </div>
      </div>

      {/* Income Section */}
      {incomeTransactions.length > 0 && (
        <div className="card p-6 animate-slideInUp">
          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <span className="text-2xl">💰</span> Income Entries
          </h3>

          <div className="space-y-3">
            {incomeTransactions.map((transaction) => (
              <div key={transaction.id}>
                {editing === transaction.id ? (
                  // Edit Mode
                  <div className="border-2 border-primary-300 rounded-lg p-4 bg-primary-50">
                    <div className="space-y-3">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-gray-700 mb-1">Type</label>
                          <div className="flex gap-2">
                            {['income', 'expense'].map((type) => (
                              <label key={type} className="flex items-center gap-1 text-sm cursor-pointer">
                                <input
                                  type="radio"
                                  value={type}
                                  checked={editData.type === type}
                                  onChange={(e) => handleEditChange('type', e.target.value)}
                                  className="w-3 h-3"
                                />
                                <span>{type === 'income' ? '💰' : '💸'}</span>
                              </label>
                            ))}
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-gray-700 mb-1">Bank Account</label>
                          <div className="flex gap-2">
                            {[
                              { value: 'cash', label: '💵' },
                              { value: 'hdfc', label: '🏦' },
                            ].map((account) => (
                              <label key={account.value} className="flex items-center gap-1 text-sm cursor-pointer">
                                <input
                                  type="radio"
                                  value={account.value}
                                  checked={editData.bank_account === account.value}
                                  onChange={(e) => handleEditChange('bank_account', e.target.value)}
                                  className="w-3 h-3"
                                />
                                <span>{account.label}</span>
                              </label>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">Amount (₹)</label>
                        <input
                          type="number"
                          value={editData.amount}
                          onChange={(e) => handleEditChange('amount', parseFloat(e.target.value))}
                          className="input-field text-sm w-full"
                          step="0.01"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">Particulars</label>
                        <textarea
                          value={editData.particulars}
                          onChange={(e) => handleEditChange('particulars', e.target.value)}
                          className="input-field text-sm w-full"
                          rows={2}
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">Remarks</label>
                        <textarea
                          value={editData.remarks || ''}
                          onChange={(e) => handleEditChange('remarks', e.target.value)}
                          className="input-field text-sm w-full"
                          rows={2}
                        />
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => handleSaveEdit(transaction.id)}
                          className="flex-1 btn-primary text-sm flex items-center justify-center gap-1 py-2"
                        >
                          <Check size={16} /> Save
                        </button>
                        <button
                          onClick={handleCancelEdit}
                          className="flex-1 btn-secondary text-sm flex items-center justify-center gap-1 py-2"
                        >
                          <X size={16} /> Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  // View Mode
                  <div className="transaction-row group">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className="font-semibold text-gray-900">{transaction.particulars}</span>
                        <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                          {getBankAccountIcon(transaction.bank_account)}
                        </span>
                        {transaction.is_modified && (
                          <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-1 rounded">
                            ✏️ Modified
                          </span>
                        )}
                        {transaction.remarks && (
                          <span className="inline-flex items-center gap-1 text-gray-500 text-xs">
                            <MessageSquare size={14} />
                          </span>
                        )}
                      </div>
                      {transaction.remarks && <p className="text-sm text-gray-500">📝 {transaction.remarks}</p>}
                      <div className="text-xs text-gray-500 mt-1">
                        Created: {format(new Date(transaction.created_at), 'MMM d, yyyy HH:mm')}
                        {transaction.is_modified && transaction.modified_at && (
                          <> • Modified: {format(new Date(transaction.modified_at), 'MMM d, yyyy HH:mm')}</>
                        )}
                      </div>
                    </div>
                    <div className="text-right mr-4">
                      <p className="font-bold text-primary-600 text-lg">+ ₹{transaction.amount.toLocaleString('en-IN')}</p>
                      <p className="text-xs text-gray-500">{format(new Date(transaction.created_at), 'HH:mm')}</p>
                    </div>
                    <button
                      onClick={() => handleEdit(transaction)}
                      className="p-2 opacity-0 group-hover:opacity-100 transition-opacity text-primary-600 hover:bg-primary-50 rounded"
                    >
                      <Edit2 size={18} />
                    </button>
                    <button
                      onClick={() => handleDelete(transaction.id)}
                      disabled={deleting === transaction.id}
                      className="p-2 opacity-0 group-hover:opacity-100 transition-opacity text-danger-600 hover:bg-danger-50 rounded"
                    >
                      {deleting === transaction.id ? '...' : <Trash2 size={18} />}
                    </button>
                  </div>
                )}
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
              <div key={transaction.id}>
                {editing === transaction.id ? (
                  // Edit Mode
                  <div className="border-2 border-primary-300 rounded-lg p-4 bg-primary-50">
                    <div className="space-y-3">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-gray-700 mb-1">Type</label>
                          <div className="flex gap-2">
                            {['income', 'expense'].map((type) => (
                              <label key={type} className="flex items-center gap-1 text-sm cursor-pointer">
                                <input
                                  type="radio"
                                  value={type}
                                  checked={editData.type === type}
                                  onChange={(e) => handleEditChange('type', e.target.value)}
                                  className="w-3 h-3"
                                />
                                <span>{type === 'income' ? '💰' : '💸'}</span>
                              </label>
                            ))}
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-gray-700 mb-1">Bank Account</label>
                          <div className="flex gap-2">
                            {[
                              { value: 'cash', label: '💵' },
                              { value: 'hdfc', label: '🏦' },
                            ].map((account) => (
                              <label key={account.value} className="flex items-center gap-1 text-sm cursor-pointer">
                                <input
                                  type="radio"
                                  value={account.value}
                                  checked={editData.bank_account === account.value}
                                  onChange={(e) => handleEditChange('bank_account', e.target.value)}
                                  className="w-3 h-3"
                                />
                                <span>{account.label}</span>
                              </label>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">Amount (₹)</label>
                        <input
                          type="number"
                          value={editData.amount}
                          onChange={(e) => handleEditChange('amount', parseFloat(e.target.value))}
                          className="input-field text-sm w-full"
                          step="0.01"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">Particulars</label>
                        <textarea
                          value={editData.particulars}
                          onChange={(e) => handleEditChange('particulars', e.target.value)}
                          className="input-field text-sm w-full"
                          rows={2}
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">Remarks</label>
                        <textarea
                          value={editData.remarks || ''}
                          onChange={(e) => handleEditChange('remarks', e.target.value)}
                          className="input-field text-sm w-full"
                          rows={2}
                        />
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => handleSaveEdit(transaction.id)}
                          className="flex-1 btn-primary text-sm flex items-center justify-center gap-1 py-2"
                        >
                          <Check size={16} /> Save
                        </button>
                        <button
                          onClick={handleCancelEdit}
                          className="flex-1 btn-secondary text-sm flex items-center justify-center gap-1 py-2"
                        >
                          <X size={16} /> Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  // View Mode
                  <div className="transaction-row group">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className="font-semibold text-gray-900">{transaction.particulars}</span>
                        <span className="text-xs bg-orange-100 text-orange-700 px-2 py-1 rounded">
                          {getBankAccountIcon(transaction.bank_account)}
                        </span>
                        {transaction.is_modified && (
                          <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-1 rounded">
                            ✏️ Modified
                          </span>
                        )}
                        {transaction.remarks && (
                          <span className="inline-flex items-center gap-1 text-gray-500 text-xs">
                            <MessageSquare size={14} />
                          </span>
                        )}
                      </div>
                      {transaction.remarks && <p className="text-sm text-gray-500">📝 {transaction.remarks}</p>}
                      <div className="text-xs text-gray-500 mt-1">
                        Created: {format(new Date(transaction.created_at), 'MMM d, yyyy HH:mm')}
                        {transaction.is_modified && transaction.modified_at && (
                          <> • Modified: {format(new Date(transaction.modified_at), 'MMM d, yyyy HH:mm')}</>
                        )}
                      </div>
                    </div>
                    <div className="text-right mr-4">
                      <p className="font-bold text-danger-600 text-lg">- ₹{transaction.amount.toLocaleString('en-IN')}</p>
                      <p className="text-xs text-gray-500">{format(new Date(transaction.created_at), 'HH:mm')}</p>
                    </div>
                    <button
                      onClick={() => handleEdit(transaction)}
                      className="p-2 opacity-0 group-hover:opacity-100 transition-opacity text-primary-600 hover:bg-primary-50 rounded"
                    >
                      <Edit2 size={18} />
                    </button>
                    <button
                      onClick={() => handleDelete(transaction.id)}
                      disabled={deleting === transaction.id}
                      className="p-2 opacity-0 group-hover:opacity-100 transition-opacity text-danger-600 hover:bg-danger-50 rounded"
                    >
                      {deleting === transaction.id ? '...' : <Trash2 size={18} />}
                    </button>
                  </div>
                )}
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
