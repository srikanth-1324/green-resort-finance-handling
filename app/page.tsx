'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/lib/store'
import Link from 'next/link'
import { TrendingUp, Zap, PieChart, FileText } from 'lucide-react'

export default function Home() {
  const router = useRouter()
  const { user, setUser, loading, setLoading } = useAuthStore()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    checkAuth()
  }, [])

  const checkAuth = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (user) {
        setUser(user)
        router.push('/dashboard')
      }
    } catch (error) {
      console.error('Auth check error:', error)
    } finally {
      setLoading(false)
    }
  }

  if (!mounted || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 via-secondary-50 to-danger-50 flex items-center justify-center">
        <div className="animate-pulse">
          <div className="h-12 w-12 bg-primary-500 rounded-full"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-secondary-50 to-danger-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="bg-gradient-primary p-2 rounded-lg">
                <PieChart className="text-white" size={24} />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent">
                CashFlow Pro
              </span>
            </div>
            <div className="flex gap-4">
              <Link
                href="/auth/login"
                className="px-4 py-2 text-primary-600 font-semibold hover:text-primary-700 transition"
              >
                Login
              </Link>
              <Link
                href="/auth/signup"
                className="px-6 py-2 btn-primary rounded-lg text-white"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center animate-slideInDown">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 text-gray-900">
            Your Resort's
            <span className="bg-gradient-to-r from-primary-600 via-secondary-600 to-danger-600 bg-clip-text text-transparent">
              {' '}
              Financial Guardian
            </span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Effortless cash flow management for resorts. Track income, expenses, and get instant insights with our
            intelligent accounting system.
          </p>
          <div className="flex gap-4 justify-center">
            <Link href="/auth/signup" className="px-8 py-3 btn-primary rounded-lg text-white text-lg">
              Start Free Trial
            </Link>
            <Link href="#benefits" className="px-8 py-3 border-2 border-primary-600 text-primary-600 font-semibold rounded-lg hover:bg-primary-50 transition">
              Learn More
            </Link>
          </div>
        </div>

        {/* Features Grid */}
        <div className="mt-20 grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: TrendingUp,
              title: 'Real-time Tracking',
              desc: 'Monitor income and expenses as they happen',
              color: 'primary',
            },
            {
              icon: FileText,
              title: 'Smart Reports',
              desc: 'Daily, weekly, monthly, and yearly summaries',
              color: 'secondary',
            },
            {
              icon: Zap,
              title: 'Auto Sync',
              desc: 'Instant data backup and email summaries',
              color: 'danger',
            },
            {
              icon: PieChart,
              title: 'Visual Analytics',
              desc: 'Beautiful charts and expense breakdowns',
              color: 'primary',
            },
          ].map((feature, idx) => {
            const Icon = feature.icon
            const colorClasses = {
              primary: 'from-primary-100 to-primary-50 text-primary-600',
              secondary: 'from-secondary-100 to-secondary-50 text-secondary-600',
              danger: 'from-danger-100 to-danger-50 text-danger-600',
            }

            return (
              <div
                key={idx}
                className="card p-6 hover:shadow-lg transition-all duration-300 hover:-translate-y-2 animate-slideInUp"
                style={{ animationDelay: `${idx * 100}ms` }}
              >
                <div className={`bg-gradient-to-br ${colorClasses[feature.color as keyof typeof colorClasses]} p-3 rounded-lg w-fit mb-4`}>
                  <Icon size={28} />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.desc}</p>
              </div>
            )
          })}
        </div>

        {/* Benefits Section */}
        <div id="benefits" className="mt-20 grid md:grid-cols-3 gap-8">
          <div className="card p-8 animate-fadeInScale">
            <div className="text-4xl font-bold text-primary-600 mb-2">99.9%</div>
            <p className="text-gray-600">Enterprise-grade uptime guarantee</p>
          </div>
          <div className="card p-8 animate-fadeInScale" style={{ animationDelay: '100ms' }}>
            <div className="text-4xl font-bold text-secondary-600 mb-2">24/7</div>
            <p className="text-gray-600">Automated backups and security</p>
          </div>
          <div className="card p-8 animate-fadeInScale" style={{ animationDelay: '200ms' }}>
            <div className="text-4xl font-bold text-danger-600 mb-2">∞</div>
            <p className="text-gray-600">Unlimited transactions & history</p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-primary-600 to-secondary-600 py-16 mt-20">
        <div className="max-w-4xl mx-auto px-4 text-center text-white">
          <h2 className="text-4xl font-bold mb-4">Ready to simplify your accounting?</h2>
          <p className="text-lg mb-8 opacity-90">Join resorts that trust CashFlow Pro for their daily financial management</p>
          <Link href="/auth/signup" className="inline-block px-8 py-3 bg-white text-primary-600 font-bold rounded-lg hover:shadow-lg transition">
            Sign Up Now - It's Free
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p>&copy; 2026 CashFlow Pro. Built for resort accountants by developers who understand your needs.</p>
        </div>
      </footer>
    </div>
  )
}
