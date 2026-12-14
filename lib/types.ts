export interface Transaction {
  id: string
  user_id: string
  amount: number
  type: 'income' | 'expense'
  particulars: string
  category: string | null
  remarks: string | null
  date: string
  day: string
  bank_account: 'cash' | 'hdfc'
  created_at: string
  timestamp: string
  created_date?: string
  modified_at?: string
  is_modified?: boolean
}

export interface DailySummary {
  id: string
  user_id: string
  date: string
  opening_balance: number
  total_income: number
  total_expenses: number
  closing_balance: number
  daily_remarks: string | null
  email_sent: boolean
  created_at: string
}

export interface UserProfile {
  id: string
  email: string
  emergency_email: string
  backup_enabled: boolean
  created_at: string
  updated_at: string
}

export interface DashboardData {
  date: string
  opening_balance: number
  total_income: number
  total_expenses: number
  closing_balance: number
  transactions: Transaction[]
}
