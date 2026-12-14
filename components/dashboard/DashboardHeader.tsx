'use client'

import { useState } from 'react'
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react'
import { format, addDays, subDays } from 'date-fns'
import { isToday } from '@/lib/utils/summaryCalculations'

interface DashboardHeaderProps {
  selectedDate: string
  onDateChange: (date: string) => void
}

export default function DashboardHeader({ selectedDate, onDateChange }: DashboardHeaderProps) {
  const [showDatePicker, setShowDatePicker] = useState(false)
  const today = format(new Date(), 'yyyy-MM-dd')

  const handlePreviousDay = () => {
    const newDate = format(subDays(new Date(selectedDate), 1), 'yyyy-MM-dd')
    onDateChange(newDate)
  }

  const handleNextDay = () => {
    const newDate = format(addDays(new Date(selectedDate), 1), 'yyyy-MM-dd')
    // Don't allow going past today
    if (newDate <= today) {
      onDateChange(newDate)
    }
  }

  const handleToday = () => {
    onDateChange(today)
  }

  const handleDateSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    onDateChange(e.target.value)
    setShowDatePicker(false)
  }

  const displayDate = format(new Date(selectedDate), 'EEEE, MMMM d, yyyy')
  const canGoNext = !isToday(selectedDate)

  return (
    <div className="card p-6 animate-slideInDown">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="section-title">📅 Daily Cash Flow</h1>
          <p className="text-gray-600">{displayDate}</p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {/* Date Navigation */}
          <div className="flex items-center gap-2 bg-gray-50 p-2 rounded-lg">
            <button
              onClick={handlePreviousDay}
              className="p-2 hover:bg-white rounded transition"
              title="Previous day"
            >
              <ChevronLeft size={20} className="text-gray-600" />
            </button>

            <button
              onClick={() => setShowDatePicker(!showDatePicker)}
              className="flex items-center gap-2 px-4 py-2 hover:bg-white rounded transition font-semibold text-gray-700"
            >
              <Calendar size={18} />
              <span className="hidden sm:inline">{format(new Date(selectedDate), 'MMM d')}</span>
            </button>

            <button
              onClick={handleNextDay}
              disabled={!canGoNext}
              className={`p-2 rounded transition ${
                canGoNext ? 'hover:bg-white text-gray-600' : 'text-gray-300 cursor-not-allowed'
              }`}
              title={canGoNext ? 'Next day' : 'Cannot select future dates'}
            >
              <ChevronRight size={20} />
            </button>
          </div>

          {/* Today Button */}
          <button
            onClick={handleToday}
            className={`px-4 py-2 font-semibold rounded-lg transition ${
              isToday(selectedDate)
                ? 'bg-primary-600 text-white'
                : 'bg-primary-100 text-primary-700 hover:bg-primary-200'
            }`}
          >
            Today
          </button>

          {/* Hidden Date Picker */}
          {showDatePicker && (
            <input
              type="date"
              value={selectedDate}
              onChange={handleDateSelect}
              max={today}
              autoFocus
              className="input-field"
            />
          )}
        </div>
      </div>
    </div>
  )
}
