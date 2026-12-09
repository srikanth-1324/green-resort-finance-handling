'use client'

import { useEffect, useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/lib/store'
import { CheckCircle, AlertCircle, Loader } from 'lucide-react'

export const dynamic = 'force-dynamic'

function CallbackContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { setUser } = useAuthStore()
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [message, setMessage] = useState('Verifying your email...')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    handleCallback()
  }, [])

  const handleCallback = async () => {
    try {
      // Get the session from the URL
      const { data, error } = await supabase.auth.getSession()

      if (error) throw error

      if (data.session?.user) {
        // User is authenticated
        setUser(data.session.user)
        setStatus('success')
        setMessage('✅ Email verified successfully!')

        // Redirect to dashboard after 2 seconds
        setTimeout(() => {
          const nextUrl = searchParams.get('next') || '/dashboard'
          router.push(nextUrl)
        }, 2000)
      } else {
        // No session found
        setStatus('error')
        setMessage('❌ Verification failed. Please try signing up again.')

        // Redirect to signup after 3 seconds
        setTimeout(() => {
          router.push('/auth/signup')
        }, 3000)
      }
    } catch (err) {
      console.error('Callback error:', err)
      setStatus('error')
      setMessage('❌ An error occurred during verification.')

      setTimeout(() => {
        router.push('/auth/signup')
      }, 3000)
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
        <div className="card p-12 shadow-xl text-center animate-slideInUp">
          {status === 'loading' && (
            <>
              <Loader size={48} className="mx-auto text-primary-600 mb-6 animate-spin" />
              <h1 className="text-2xl font-bold text-gray-900 mb-2">Verifying Email</h1>
              <p className="text-gray-600">{message}</p>
            </>
          )}

          {status === 'success' && (
            <>
              <CheckCircle size={48} className="mx-auto text-primary-600 mb-6" />
              <h1 className="text-2xl font-bold text-gray-900 mb-2">Email Verified!</h1>
              <p className="text-gray-600 mb-6">{message}</p>
              <p className="text-sm text-gray-500">Redirecting to dashboard...</p>
            </>
          )}

          {status === 'error' && (
            <>
              <AlertCircle size={48} className="mx-auto text-danger-600 mb-6" />
              <h1 className="text-2xl font-bold text-gray-900 mb-2">Verification Failed</h1>
              <p className="text-gray-600 mb-6">{message}</p>
              <p className="text-sm text-gray-500">Redirecting to signup...</p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default function CallbackPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <CallbackContent />
    </Suspense>
  )
}
