'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/lib/store'
import { Lock, CheckCircle, AlertCircle, Loader } from 'lucide-react'

export const dynamic = 'force-dynamic'

function ResetPasswordContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { setUser } = useAuthStore()
  const email = searchParams.get('email')
  
  const [mounted, setMounted] = useState(false)
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess(false)
    setLoading(true)

    try {
      // Validation
      if (!newPassword || !confirmPassword) {
        setError('Please fill in all fields')
        setLoading(false)
        return
      }

      if (newPassword !== confirmPassword) {
        setError('Passwords do not match')
        setLoading(false)
        return
      }

      if (newPassword.length < 8) {
        setError('Password must be at least 8 characters')
        setLoading(false)
        return
      }

      if (!/[A-Z]/.test(newPassword)) {
        setError('Password must contain at least one uppercase letter')
        setLoading(false)
        return
      }

      if (!/[0-9]/.test(newPassword)) {
        setError('Password must contain at least one number')
        setLoading(false)
        return
      }

      // Update password
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      })

      if (updateError) throw updateError

      setSuccess(true)
      setNewPassword('')
      setConfirmPassword('')

      // Redirect to login after 3 seconds
      setTimeout(() => {
        router.push('/auth/login')
      }, 3000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reset password')
    } finally {
      setLoading(false)
    }
  }

  if (!mounted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 via-secondary-50 to-danger-50 flex items-center justify-center">
        <div className="animate-pulse">
          <div className="h-12 w-12 bg-primary-500 rounded-full"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-secondary-50 to-danger-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8 animate-slideInDown">
          <div className="flex justify-center mb-4">
            <div className="bg-gradient-primary p-3 rounded-lg">
              <Lock className="text-white" size={32} />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Reset Password</h1>
          <p className="text-gray-600 mt-2">Create a new secure password for your account</p>
        </div>

        {/* Reset Card */}
        <div className="card p-8 shadow-xl animate-slideInUp">
          {success && (
            <div className="mb-6 p-4 bg-primary-50 border border-primary-200 rounded-lg flex gap-3 text-primary-700 animate-slideInDown">
              <CheckCircle size={20} className="flex-shrink-0" />
              <div>
                <p className="font-semibold text-sm">✅ Password reset successfully!</p>
                <p className="text-xs mt-1">Redirecting to login...</p>
              </div>
            </div>
          )}

          {error && (
            <div className="mb-6 p-4 bg-danger-50 border border-danger-200 rounded-lg flex gap-3 text-danger-700 animate-slideInDown">
              <AlertCircle size={20} className="flex-shrink-0" />
              <span className="text-sm">{error}</span>
            </div>
          )}

          {!success && (
            <form onSubmit={handleResetPassword} className="space-y-5">
              {/* Email Display */}
              <div className="p-3 bg-gray-50 rounded-lg text-center">
                <p className="text-xs text-gray-600">Password reset for:</p>
                <p className="font-semibold text-gray-900 break-all">{email || 'your account'}</p>
              </div>

              {/* New Password */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-300 placeholder:text-gray-400"
                  required
                  disabled={loading}
                />
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Confirm Password</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-300 placeholder:text-gray-400"
                  required
                  disabled={loading}
                />
              </div>

              {/* Password Requirements */}
              <div className="p-3 bg-secondary-50 border border-secondary-200 rounded-lg">
                <p className="text-xs font-semibold text-secondary-900 mb-2">Password must contain:</p>
                <ul className="text-xs text-secondary-800 space-y-1">
                  <li>✓ At least 8 characters</li>
                  <li>✓ One uppercase letter (A-Z)</li>
                  <li>✓ One number (0-9)</li>
                </ul>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full btn-primary rounded-lg py-3 font-semibold flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader size={20} className="animate-spin" />
                    Resetting Password...
                  </>
                ) : (
                  <>
                    <Lock size={20} />
                    Reset Password
                  </>
                )}
              </button>

              {/* Back to Login */}
              <p className="text-center text-sm">
                <span className="text-gray-600">Remember your password? </span>
                <Link href="/auth/login" className="font-semibold text-primary-600 hover:text-primary-700">
                  Sign In
                </Link>
              </p>
            </form>
          )}

          {success && (
            <div className="text-center space-y-4">
              <p className="text-gray-600">Your password has been successfully reset.</p>
              <Link
                href="/auth/login"
                className="inline-block px-6 py-2 btn-primary rounded-lg font-semibold"
              >
                Go to Login
              </Link>
            </div>
          )}
        </div>

        {/* Security Note */}
        <div className="mt-8 p-4 bg-white rounded-lg border border-gray-200 text-center">
          <p className="text-sm text-gray-600">
            <span className="font-semibold">🔐 Keep it secure:</span> Never share your password with anyone, and avoid using personal information.
          </p>
        </div>
      </div>
    </div>
  )
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ResetPasswordContent />
    </Suspense>
  )
}
