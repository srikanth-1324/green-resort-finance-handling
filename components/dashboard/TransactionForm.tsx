'use client'

import { useState } from 'react'
import { Plus, X } from 'lucide-react'

interface TransactionFormProps {
  onSubmit: (data: any) => void
  initialData?: any
}

export default function TransactionForm({ onSubmit, initialData }: TransactionFormProps) {
  const [formData, setFormData] = useState<{
    type: string
    amount: string | number
    particulars: string
    remarks: string
    category: string
    bank_account: string
  }>(
    initialData || {
      type: 'expense',
      amount: '',
      particulars: '',
      remarks: '',
      category: '',
      bank_account: 'cash',
    }
  )
  const [loading, setLoading] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    if (name === 'amount') {
      // Allow empty string or valid number
      setFormData((prev) => ({
        ...prev,
        [name]: value === '' ? '' : parseFloat(value) || '',
      }))
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validation
    if (!formData.amount || formData.amount === '') {
      alert('Please enter a valid amount')
      return
    }

    if (typeof formData.amount !== 'number' || formData.amount <= 0) {
      alert('Amount must be a positive number')
      return
    }

    if (!formData.particulars.trim()) {
      alert('Please enter particulars/description')
      return
    }

    setLoading(true)
    try {
      await onSubmit({
        type: formData.type,
        amount: parseFloat(formData.amount.toString()),
        particulars: formData.particulars.trim(),
        remarks: formData.remarks.trim() || null,
        category: formData.category.trim() || null,
        bank_account: formData.bank_account,
      })
      setFormData({
        type: 'expense',
        amount: '',
        particulars: '',
        remarks: '',
        category: '',
        bank_account: 'cash',
      })
    } catch (error) {
      console.error('Submit error:', error)
      alert('Failed to add transaction')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card p-6 animate-slideInUp">
      <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
        <Plus size={24} className="text-primary-600" />
        Add New Entry
      </h3>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Type Selection */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Type</label>
            <div className="flex gap-3">
              {['income', 'expense'].map((type) => (
                <label key={type} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="type"
                    value={type}
                    checked={formData.type === type}
                    onChange={handleChange}
                    className="w-4 h-4"
                  />
                  <span className={`font-semibold ${formData.type === type ? (type === 'income' ? 'text-primary-600' : 'text-danger-600') : 'text-gray-600'}`}>
                    {type === 'income' ? '💰 Income' : '💸 Expense'}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Bank Account Selection */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Bank Account</label>
            <div className="flex gap-3">
              {[
                { value: 'cash', label: '💵 Cash Account' },
                { value: 'axis', label: '🏦 Axis Account' },
              ].map((account) => (
                <label key={account.value} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="bank_account"
                    value={account.value}
                    checked={formData.bank_account === account.value}
                    onChange={handleChange}
                    className="w-4 h-4"
                  />
                  <span className={`font-semibold text-sm ${formData.bank_account === account.value ? 'text-primary-600' : 'text-gray-600'}`}>
                    {account.label}
                  </span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Amount */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Amount (₹)</label>
            <input
              type="number"
              name="amount"
              value={formData.amount}
              onChange={handleChange}
              placeholder="0.00"
              step="0.01"
              className="input-field"
              required
            />
          </div>
        </div>

        {/* Particulars */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Particulars/Description</label>
          <textarea
            name="particulars"
            value={formData.particulars}
            onChange={handleChange}
            placeholder="e.g., Salary payment, Room maintenance, Vegetable purchase..."
            className="input-field"
            rows={2}
            required
          ></textarea>
        </div>

        {/* Remarks */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Remarks (Optional)</label>
          <textarea
            name="remarks"
            value={formData.remarks}
            onChange={handleChange}
            placeholder="Additional notes or observations..."
            className="input-field"
            rows={2}
          ></textarea>
        </div>

        {/* Submit */}
        <div className="flex gap-3 pt-4">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 btn-primary rounded-lg py-3 font-semibold flex items-center justify-center gap-2"
          >
            <Plus size={20} />
            {loading ? (initialData ? 'Updating...' : 'Adding...') : (initialData ? 'Update Entry' : 'Add Entry')}
          </button>
        </div>
      </form>
    </div>
  )
}
