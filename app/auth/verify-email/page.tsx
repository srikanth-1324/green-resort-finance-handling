'use client'

import { useEffect, useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { Mail, CheckCircle, AlertCircle, Clock } from 'lucide-react'

export const dynamic = 'force-dynamic'

function VerifyEmailContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const email = searchParams.get('email')
  const [mounted, setMounted] = useState(false)
  const [resending, setResending] = useState(false)
  const [resendSuccess, setResendSuccess] = useState(false)
  const [resendError, setResendError] = useState('')
  const [timer, setTimer] = useState(300) // 5 minutes

  useEffect(() => {
    setMounted(true)
    
    // Countdown timer
    const interval = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          clearInterval(interval)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  const handleResendEmail = async () => {
    if (!email) return

    setResending(true)
    setResendError('')
    setResendSuccess(false)

    try {
      // Use resend to send verification email
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: email,
        options: {
          emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback?next=/dashboard`,
        }
      })

      if (error) throw error

      setResendSuccess(true)
      setTimer(300) // Reset timer

      setTimeout(() => setResendSuccess(false), 3000)
    } catch (err) {
      setResendError(err instanceof Error ? err.message : 'Failed to resend verification email')
    } finally {
      setResending(false)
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

  const minutes = Math.floor(timer / 60)
  const seconds = timer % 60

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-secondary-50 to-danger-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8 animate-slideInDown">
          <div className="flex justify-center mb-4">
            <div className="bg-gradient-primary p-4 rounded-lg">
              <Mail className="text-white" size={40} />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Verify Your Email</h1>
          <p className="text-gray-600 mt-2">Confirm your email to activate your account</p>
        </div>

        {/* Verification Card */}
        <div className="card p-8 shadow-xl animate-slideInUp">
          {/* Success Message */}
          {resendSuccess && (
            <div className="mb-6 p-4 bg-primary-50 border border-primary-200 rounded-lg flex gap-3 text-primary-700 animate-slideInDown">
              <CheckCircle size={20} className="flex-shrink-0" />
              <span className="text-sm font-semibold">Verification email sent! Check your inbox.</span>
            </div>
          )}

          {/* Error Message */}
          {resendError && (
            <div className="mb-6 p-4 bg-danger-50 border border-danger-200 rounded-lg flex gap-3 text-danger-700 animate-slideInDown">
              <AlertCircle size={20} className="flex-shrink-0" />
              <span className="text-sm">{resendError}</span>
            </div>
          )}

          {/* Main Content */}
          <div className="space-y-6">
            {/* Email Display */}
            <div className="p-4 bg-gray-50 rounded-lg text-center">
              <p className="text-xs text-gray-600 mb-1">Verification email sent to:</p>
              <p className="font-semibold text-gray-900 break-all">{email || 'your email'}</p>
            </div>

            {/* Instructions */}
            <div className="space-y-3 text-gray-700">
              <div className="flex gap-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center font-semibold text-sm">
                  1
                </div>
                <div>
                  <p className="font-semibold text-sm">Check your email</p>
                  <p className="text-xs text-gray-600 mt-1">Look for an email from CashFlow Pro</p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-secondary-100 text-secondary-600 flex items-center justify-center font-semibold text-sm">
                  2
                </div>
                <div>
                  <p className="font-semibold text-sm">Click the verification link</p>
                  <p className="text-xs text-gray-600 mt-1">This link will confirm your email address</p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-danger-100 text-danger-600 flex items-center justify-center font-semibold text-sm">
                  3
                </div>
                <div>
                  <p className="font-semibold text-sm">Start using CashFlow Pro</p>
                  <p className="text-xs text-gray-600 mt-1">Your account will be activated immediately</p>
                </div>
              </div>
            </div>

            {/* Check Email Automatically */}
            <div className="p-4 bg-secondary-50 border border-secondary-200 rounded-lg">
              <p className="text-sm text-secondary-900">
                <span className="font-semibold">💡 Tip:</span> You can close this page and return to login after verifying your email. Your account will be ready to use!
              </p>
            </div>

            {/* Resend Email Section */}
            <div className="border-t border-gray-200 pt-6">
              <p className="text-sm text-gray-600 text-center mb-4">Didn't receive the email?</p>

              {timer > 0 ? (
                <div className="p-3 bg-gray-50 rounded-lg text-center">
                  <div className="flex items-center justify-center gap-2 text-gray-600">
                    <Clock size={16} />
                    <span className="text-sm font-semibold">
                      Wait {minutes}:{seconds.toString().padStart(2, '0')} to resend
                    </span>
                  </div>
                </div>
              ) : (
                <button
                  onClick={handleResendEmail}
                  disabled={resending}
                  className="w-full btn-primary rounded-lg py-2 font-semibold flex items-center justify-center gap-2"
                >
                  {resending ? '🔄 Sending...' : '📧 Resend Verification Email'}
                </button>
              )}
            </div>

            {/* Back to Login */}
            <div className="text-center text-sm">
              <span className="text-gray-600">Already verified? </span>
              <Link href="/auth/login" className="font-semibold text-primary-600 hover:text-primary-700">
                Sign In
              </Link>
            </div>
          </div>
        </div>

        {/* Help Section */}
        <div className="mt-8 p-4 bg-white rounded-lg border border-gray-200 text-center">
          <p className="text-sm text-gray-600">
            <span className="font-semibold">📞 Need help?</span> Check your spam/junk folder. If you still don't see the email, try resending after a few minutes.
          </p>
        </div>
      </div>
    </div>
  )
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <VerifyEmailContent />
    </Suspense>
  )
}
