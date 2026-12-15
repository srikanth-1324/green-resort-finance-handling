'use client'

import { useState } from 'react'
import { Plus, X, Save } from 'lucide-react'
import { format } from 'date-fns'
import { isFuture } from '@/lib/utils/summaryCalculations'

interface TransactionEntry {
  id: string
  type: string
  amount: string | number
  particulars: string
  remarks: string
  category: string
  bank_account: string
}

interface TransactionFormProps {
  onSubmit: (data: any[]) => void
  selectedDate: string
}

export default function TransactionForm({ onSubmit, selectedDate }: TransactionFormProps) {
  const [entries, setEntries] = useState<TransactionEntry[]>([
    {
      id: '1',
      type: 'expense',
      amount: '',
      particulars: '',
      remarks: '',
      category: '',
      bank_account: 'cash',
    },
  ])
  const [loading, setLoading] = useState(false)

  const addNewEntry = () => {
    const newEntry: TransactionEntry = {
      id: Date.now().toString(),
      type: 'expense',
      amount: '',
      particulars: '',
      remarks: '',
      category: '',
      bank_account: 'cash',
    }
    setEntries([...entries, newEntry])
  }

  const removeEntry = (id: string) => {
    if (entries.length > 1) {
      setEntries(entries.filter((entry) => entry.id !== id))
    } else {
      alert('You must have at least one entry')
    }
  }

  const handleChange = (id: string, field: string, value: any) => {
    setEntries(
      entries.map((entry) => {
        if (entry.id === id) {
          if (field === 'amount') {
            return {
              ...entry,
              [field]: value === '' ? '' : parseFloat(value) || '',
            }
          }
          return {
            ...entry,
            [field]: value,
          }
        }
        return entry
      })
    )
  }

  const validateEntries = (): boolean => {
    for (const entry of entries) {
      if (!entry.amount || entry.amount === '') {
        alert('Please enter a valid amount for all entries')
        return false
      }

      if (typeof entry.amount !== 'number' || entry.amount <= 0) {
        alert('Amount must be a positive number')
        return false
      }

      if (!entry.particulars.trim()) {
        alert('Please enter particulars/description for all entries')
        return false
      }
    }
    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validation: Cannot add entries for future dates
    if (isFuture(selectedDate)) {
      alert('Cannot add entries for future dates')
      return
    }

    if (!validateEntries()) return

    setLoading(true)
    try {
      await onSubmit(
        entries.map((entry) => ({
          type: entry.type,
          amount: parseFloat(entry.amount.toString()),
          particulars: entry.particulars.trim(),
          remarks: entry.remarks.trim() || null,
          category: entry.category.trim() || null,
          bank_account: entry.bank_account,
          created_date: format(new Date(), 'yyyy-MM-dd'), // Set to today
        }))
      )

      // Reset form after successful submission
      setEntries([
        {
          id: '1',
          type: 'expense',
          amount: '',
          particulars: '',
          remarks: '',
          category: '',
          bank_account: 'cash',
        },
      ])
    } catch (error) {
      console.error('Submit error:', error)
      alert('Failed to save transactions')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card p-6 animate-slideInUp">
      <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
        <Plus size={24} className="text-primary-600" />
        Add New Entries
      </h3>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Add Next Entry Button */}
        <button
          type="button"
          onClick={addNewEntry}
          className="w-full mb-4 btn-secondary rounded-lg py-2 font-semibold flex items-center justify-center gap-2 hover:bg-gray-100"
        >
          <Plus size={20} />
          Add Next Entry
        </button>

        {/* Entries List */}
        <div className="space-y-4 max-h-96 overflow-y-auto">
          {entries.map((entry, index) => (
            <div key={entry.id} className="border-2 border-gray-200 rounded-lg p-4 bg-gray-50">
              <div className="flex justify-between items-center mb-4">
                <span className="font-semibold text-gray-700">Entry {index + 1}</span>
                {entries.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeEntry(entry.id)}
                    className="text-danger-600 hover:bg-danger-50 p-1 rounded"
                  >
                    <X size={20} />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                {/* Type Selection */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-2">Type</label>
                  <div className="flex gap-3">
                    {['income', 'expense'].map((type) => (
                      <label key={type} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          value={type}
                          checked={entry.type === type}
                          onChange={(e) => handleChange(entry.id, 'type', e.target.value)}
                          className="w-4 h-4"
                        />
                        <span className={`font-semibold text-sm ${entry.type === type ? (type === 'income' ? 'text-primary-600' : 'text-danger-600') : 'text-gray-600'}`}>
                          {type === 'income' ? '💰 Income' : '💸 Expense'}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Bank Account Selection */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-2">Bank Account</label>
                  <div className="flex gap-3">
                    {[
                      { value: 'cash', label: '💵 Cash Account' },
                      { value: 'hdfc', label: '🏦 HDFC Account' },
                    ].map((account) => (
                      <label key={account.value} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          value={account.value}
                          checked={entry.bank_account === account.value}
                          onChange={(e) => handleChange(entry.id, 'bank_account', e.target.value)}
                          className="w-4 h-4"
                        />
                        <span className={`font-semibold text-sm ${entry.bank_account === account.value ? 'text-primary-600' : 'text-gray-600'}`}>
                          {account.label}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              {/* Amount */}
              <div className="mb-4">
                <label className="block text-xs font-semibold text-gray-700 mb-2">Amount (₹)</label>
                <input
                  type="number"
                  value={entry.amount}
                  onChange={(e) => handleChange(entry.id, 'amount', e.target.value)}
                  placeholder="0.00"
                  step="0.01"
                  className="input-field w-full"
                  required
                />
              </div>

              {/* Particulars */}
              <div className="mb-4">
                <label className="block text-xs font-semibold text-gray-700 mb-2">Particulars/Description</label>
                <textarea
                  value={entry.particulars}
                  onChange={(e) => handleChange(entry.id, 'particulars', e.target.value)}
                  placeholder="e.g., Salary payment, Room maintenance, Vegetable purchase..."
                  className="input-field w-full"
                  rows={2}
                  required
                ></textarea>
              </div>

              {/* Remarks */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-2">Remarks (Optional)</label>
                <textarea
                  value={entry.remarks}
                  onChange={(e) => handleChange(entry.id, 'remarks', e.target.value)}
                  placeholder="Additional notes or observations..."
                  className="input-field w-full"
                  rows={2}
                ></textarea>
              </div>
            </div>
          ))}
        </div>

        {/* Submit */}
        <div className="flex gap-3 pt-4 border-t-2 border-gray-200">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 btn-primary rounded-lg py-3 font-semibold flex items-center justify-center gap-2"
          >
            <Save size={20} />
            {loading ? 'Saving...' : `Save (${entries.length} ${entries.length === 1 ? 'Entry' : 'Entries'})`}
          </button>
        </div>
      </form>
    </div>
  )
}
