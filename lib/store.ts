import { create } from 'zustand'
import { User } from '@supabase/supabase-js'
import { Transaction, DailySummary, UserProfile } from './types'

interface AuthStore {
  user: User | null
  loading: boolean
  setUser: (user: User | null) => void
  setLoading: (loading: boolean) => void
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  loading: true,
  setUser: (user) => set({ user }),
  setLoading: (loading) => set({ loading }),
}))

interface TransactionStore {
  transactions: Transaction[]
  selectedDate: string
  dailySummary: DailySummary | null
  setTransactions: (transactions: Transaction[]) => void
  setSelectedDate: (date: string) => void
  setDailySummary: (summary: DailySummary | null) => void
  addTransaction: (transaction: Transaction) => void
  updateTransaction: (transaction: Transaction) => void
  deleteTransaction: (id: string) => void
}

export const useTransactionStore = create<TransactionStore>((set) => ({
  transactions: [],
  selectedDate: new Date().toISOString().split('T')[0],
  dailySummary: null,
  setTransactions: (transactions) => set({ transactions }),
  setSelectedDate: (selectedDate) => set({ selectedDate }),
  setDailySummary: (dailySummary) => set({ dailySummary }),
  addTransaction: (transaction) =>
    set((state) => ({
      transactions: [transaction, ...state.transactions],
    })),
  updateTransaction: (transaction) =>
    set((state) => ({
      transactions: state.transactions.map((t) => (t.id === transaction.id ? transaction : t)),
    })),
  deleteTransaction: (id) =>
    set((state) => ({
      transactions: state.transactions.filter((t) => t.id !== id),
    })),
}))

interface ProfileStore {
  profile: UserProfile | null
  setProfile: (profile: UserProfile | null) => void
  updateEmergencyEmail: (email: string) => void
}

export const useProfileStore = create<ProfileStore>((set) => ({
  profile: null,
  setProfile: (profile) => set({ profile }),
  updateEmergencyEmail: (email) =>
    set((state) => ({
      profile: state.profile
        ? {
            ...state.profile,
            emergency_email: email,
          }
        : null,
    })),
}))
