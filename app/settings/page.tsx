'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { useAuthStore, useProfileStore } from '@/lib/store'
import DashboardLayout from '@/components/DashboardLayout'
import { Settings, Mail, Lock, Save, Loader, CheckCircle, AlertCircle } from 'lucide-react'
import { UserProfile } from '@/lib/types'

export default function SettingsPage() {
  const router = useRouter()
  const { user, loading, setLoading } = useAuthStore()
  const { profile, setProfile, updateEmergencyEmail } = useProfileStore()
  const [mounted, setMounted] = useState(false)
  const [emergencyEmail, setEmergencyEmail] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [saving, setSaving] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [passwordStep, setPasswordStep] = useState<'verify' | 'change'>('verify')

  useEffect(() => {
    setMounted(true)
    checkAuth()
  }, [])

  useEffect(() => {
    if (profile) {
      setEmergencyEmail(profile.emergency_email)
    }
  }, [profile])

  const checkAuth = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        router.push('/auth/login')
        return
      }

      // Load profile
      const { data: profileData, error: profileError } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', user.id)
        .single()

      if (!profileError && profileData) {
        setProfile(profileData as UserProfile)
        setEmergencyEmail(profileData.emergency_email)
      }
    } catch (error) {
      console.error('Auth check error:', error)
      router.push('/auth/login')
    } finally {
      setLoading(false)
    }
  }

  const handleSaveEmergencyEmail = async () => {
    if (!user || !profile) return

    setErrorMessage('')
    setSuccessMessage('')
    setSaving(true)

    try {
      if (!emergencyEmail.trim()) {
        setErrorMessage('Emergency email cannot be empty')
        return
      }

      const { error } = await supabase
        .from('user_profiles')
        .update({
          emergency_email: emergencyEmail,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id)

      if (error) throw error

      updateEmergencyEmail(emergencyEmail)
      setSuccessMessage('✅ Emergency email updated successfully!')

      setTimeout(() => setSuccessMessage(''), 3000)
    } catch (error) {
      console.error('Update error:', error)
      setErrorMessage('Failed to update emergency email')
    } finally {
      setSaving(false)
    }
  }

  const handleVerifyCurrentPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user || !currentPassword) {
      setErrorMessage('Please enter your current password')
      return
    }

    setSavingPassword(true)
    setErrorMessage('')

    try {
      // Try to login with current password to verify it
      const { error } = await supabase.auth.signInWithPassword({
        email: user.email!,
        password: currentPassword,
      })

      if (error) {
        // Password is incorrect - send email
        setErrorMessage('❌ Current password is incorrect')

        // Send security alert email
        try {
          const response = await fetch('/api/send-password-alert', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email: user.email,
              emergencyEmail: profile?.emergency_email,
            }),
          })

          if (response.ok) {
            setErrorMessage(
              '❌ Current password is incorrect. A security alert email has been sent with a link to change your password. Check your email.'
            )
          }
        } catch (emailError) {
          console.error('Failed to send alert email:', emailError)
        }

        setSavingPassword(false)
        return
      }

      // Password is correct - move to change step
      setPasswordStep('change')
      setSuccessMessage('✅ Current password verified. Enter your new password.')
      setCurrentPassword('')

      setTimeout(() => setSuccessMessage(''), 3000)
    } catch (error) {
      console.error('Password verification error:', error)
      setErrorMessage('An error occurred. Please try again.')
    } finally {
      setSavingPassword(false)
    }
  }

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return

    setErrorMessage('')
    setSuccessMessage('')
    setSavingPassword(true)

    try {
      if (!newPassword || !confirmPassword) {
        setErrorMessage('Please fill in all password fields')
        return
      }

      if (newPassword !== confirmPassword) {
        setErrorMessage('New passwords do not match')
        return
      }

      if (newPassword.length < 8) {
        setErrorMessage('Password must be at least 8 characters')
        return
      }

      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      })

      if (error) throw error

      setSuccessMessage('✅ Password updated successfully!')
      setNewPassword('')
      setConfirmPassword('')
      setPasswordStep('verify')

      setTimeout(() => setSuccessMessage(''), 3000)
    } catch (error) {
      console.error('Password change error:', error)
      setErrorMessage(error instanceof Error ? error.message : 'Failed to update password')
    } finally {
      setSavingPassword(false)
    }
  }

  if (!mounted || loading) {
    return (
      <DashboardLayout user={user}>
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-pulse">
            <div className="h-12 w-12 bg-primary-500 rounded-full"></div>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout user={user}>
      <div className="max-w-2xl mx-auto">
        <div className="space-y-6">
          {/* Header */}
          <div className="card p-6 animate-slideInDown">
            <h1 className="section-title">⚙️ Settings</h1>
            <p className="text-gray-600">Manage your account and preferences</p>
          </div>

          {/* Messages */}
          {successMessage && (
            <div className="p-4 bg-primary-50 border border-primary-200 rounded-lg flex gap-3 text-primary-700 animate-slideInDown">
              <CheckCircle size={20} />
              <span>{successMessage}</span>
            </div>
          )}

          {errorMessage && (
            <div className="p-4 bg-danger-50 border border-danger-200 rounded-lg text-danger-700 animate-slideInDown">
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Account Info */}
          <div className="card p-6 animate-slideInUp">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Mail size={24} className="text-secondary-600" />
              Account Information
            </h2>

            <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
              <div>
                <label className="text-sm text-gray-600 font-semibold">Email Address</label>
                <p className="text-lg font-semibold text-gray-900 mt-1">{user?.email}</p>
                <p className="text-xs text-gray-500 mt-1">Your login email</p>
              </div>
            </div>
          </div>

          {/* Emergency Email */}
          <div className="card p-6 animate-slideInUp" style={{ animationDelay: '100ms' }}>
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Mail size={24} className="text-primary-600" />
              Emergency Email & Backups
            </h2>

            <div className="space-y-4">
              <p className="text-gray-600 text-sm">
                This email will receive your daily cash flow summaries and weekly database backups
              </p>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Emergency Email Address</label>
                <input
                  type="email"
                  value={emergencyEmail}
                  onChange={(e) => setEmergencyEmail(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="backup@email.com"
                />
              </div>

              <button
                onClick={handleSaveEmergencyEmail}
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
                    Save Emergency Email
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Change Password */}
          <div className="card p-6 animate-slideInUp" style={{ animationDelay: '200ms' }}>
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Lock size={24} className="text-danger-600" />
              Change Password
            </h2>

            <div className="space-y-4">
              {passwordStep === 'verify' ? (
                <form onSubmit={handleVerifyCurrentPassword} className="space-y-4">
                  <p className="text-sm text-gray-600">
                    For security, please verify your current password first.
                  </p>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Current Password</label>
                    <input
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={savingPassword}
                    className="flex items-center gap-2 btn-primary rounded-lg px-6 py-2 font-semibold"
                  >
                    {savingPassword ? (
                      <>
                        <Loader size={18} className="animate-spin" />
                        Verifying...
                      </>
                    ) : (
                      <>
                        <Lock size={18} />
                        Verify Password
                      </>
                    )}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleChangePassword} className="space-y-4">
                  <p className="text-sm text-primary-600 font-semibold">✅ Password verified. Now set your new password.</p>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">New Password</label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Confirm New Password</label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    />
                  </div>

                  <p className="text-xs text-gray-500">Password must be at least 8 characters</p>

                  <div className="flex gap-3">
                    <button
                      type="submit"
                      disabled={savingPassword}
                      className="flex items-center gap-2 btn-primary rounded-lg px-6 py-2 font-semibold"
                    >
                      {savingPassword ? (
                        <>
                          <Loader size={18} className="animate-spin" />
                          Updating...
                        </>
                      ) : (
                        <>
                          <Lock size={18} />
                          Update Password
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPasswordStep('verify')}
                      className="flex items-center gap-2 px-6 py-2 border-2 border-gray-300 text-gray-700 font-semibold rounded-lg hover:border-gray-400 transition"
                    >
                      Back
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Features */}
          <div className="card p-6 animate-slideInUp" style={{ animationDelay: '300ms' }}>
            <h2 className="text-xl font-bold text-gray-900 mb-4">✨ Active Features</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { icon: '📧', title: 'Daily Email Summary', status: 'Active' },
                { icon: '💾', title: 'Weekly Backups', status: 'Active' },
                { icon: '📊', title: 'Real-time Sync', status: 'Active' },
                { icon: '🔐', title: 'End-to-End Encryption', status: 'Active' },
              ].map((feature, idx) => (
                <div key={idx} className="p-4 border border-primary-200 rounded-lg bg-primary-50">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-lg mb-1">{feature.icon}</p>
                      <p className="font-semibold text-gray-900">{feature.title}</p>
                    </div>
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold bg-primary-100 text-primary-700">
                      {feature.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
