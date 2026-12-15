'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuthStore, useTransactionStore } from '@/lib/store'
import { DailySummary } from '@/lib/types'
import { Save, Loader } from 'lucide-react'

interface DailySummarySectionProps {
  selectedDate: string
}

export default function DailySummarySection({ selectedDate }: DailySummarySectionProps) {
  const { user } = useAuthStore()
  const { dailySummary, setDailySummary } = useTransactionStore()
  const [remarks, setRemarks] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (dailySummary) {
      setRemarks(dailySummary.daily_remarks || '')
    }
  }, [dailySummary, selectedDate]) // Re-run when selectedDate changes

  const handleSaveRemarks = async () => {
    if (!user || !dailySummary) return

    setSaving(true)
    try {
      const { error } = await supabase
        .from('daily_summary')
        .upsert({
          id: dailySummary.id,
          user_id: user.id,
          date: selectedDate,
          opening_balance: dailySummary.opening_balance,
          total_income: dailySummary.total_income,
          total_expenses: dailySummary.total_expenses,
          closing_balance: dailySummary.closing_balance,
          daily_remarks: remarks || null,
          email_sent: false,
          created_at: dailySummary.created_at,
        })

      if (error) throw error

      setDailySummary({
        ...dailySummary,
        daily_remarks: remarks || null,
      })

      alert('Daily remarks saved!')
    } catch (error) {
      console.error('Save remarks error:', error)
      alert('Failed to save remarks')
    } finally {
      setSaving(false)
    }
  }

  if (!dailySummary) return null

  return (
    <div className="card p-6 animate-slideInUp">
      <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
        <span className="text-2xl">📋</span> Daily Overview & Remarks
      </h3>

      <div className="space-y-4">
        {/* Summary Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6 p-4 bg-gray-50 rounded-lg">
          <div>
            <p className="text-xs text-gray-600 font-semibold">Opening</p>
            <p className="text-lg font-bold text-secondary-600">₹{dailySummary.opening_balance.toLocaleString('en-IN')}</p>
          </div>
          <div>
            <p className="text-xs text-gray-600 font-semibold">Income</p>
            <p className="text-lg font-bold text-primary-600">+ ₹{dailySummary.total_income.toLocaleString('en-IN')}</p>
          </div>
          <div>
            <p className="text-xs text-gray-600 font-semibold">Expenses</p>
            <p className="text-lg font-bold text-danger-600">- ₹{dailySummary.total_expenses.toLocaleString('en-IN')}</p>
          </div>
          <div>
            <p className="text-xs text-gray-600 font-semibold">Closing</p>
            <p className={`text-lg font-bold ${dailySummary.closing_balance >= 0 ? 'text-primary-600' : 'text-danger-600'}`}>
              ₹{dailySummary.closing_balance.toLocaleString('en-IN')}
            </p>
          </div>
        </div>

        {/* Remarks Textarea */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            💬 Daily Remarks & Overview
          </label>
          <textarea
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            placeholder="Write your observations, issues faced, notable events, or anything important from today's session..."
            className="input-field"
            rows={4}
          ></textarea>
          <p className="text-xs text-gray-500 mt-2">
            These remarks will be included in your daily email summary
          </p>
        </div>

        {/* Save Button */}
        <div className="flex gap-3">
          <button
            onClick={handleSaveRemarks}
            disabled={saving}
            className="flex items-center gap-2 btn-primary rounded-lg px-6 py-2 font-semibold"
          >
            {saving ? (
              <>
                <Loader size={18} className="animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save size={18} />
                Save Remarks
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
