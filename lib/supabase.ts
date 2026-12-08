import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Database = {
  public: {
    Tables: {
      transactions: {
        Row: {
          id: string
          user_id: string
          amount: number
          type: 'income' | 'expense'
          particulars: string
          category: string | null
          remarks: string | null
          date: string
          day: string
          created_at: string
          timestamp: string
        }
        Insert: {
          id?: string
          user_id: string
          amount: number
          type: 'income' | 'expense'
          particulars: string
          category?: string | null
          remarks?: string | null
          date: string
          day: string
          created_at?: string
          timestamp?: string
        }
        Update: {
          id?: string
          user_id?: string
          amount?: number
          type?: 'income' | 'expense'
          particulars?: string
          category?: string | null
          remarks?: string | null
          date?: string
          day?: string
          created_at?: string
          timestamp?: string
        }
      }
      daily_summary: {
        Row: {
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
        Insert: {
          id?: string
          user_id: string
          date: string
          opening_balance: number
          total_income: number
          total_expenses: number
          closing_balance: number
          daily_remarks?: string | null
          email_sent?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          date?: string
          opening_balance?: number
          total_income?: number
          total_expenses?: number
          closing_balance?: number
          daily_remarks?: string | null
          email_sent?: boolean
          created_at?: string
        }
      }
      user_profiles: {
        Row: {
          id: string
          email: string
          emergency_email: string
          backup_enabled: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          emergency_email: string
          backup_enabled?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          emergency_email?: string
          backup_enabled?: boolean
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}
