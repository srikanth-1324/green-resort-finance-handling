import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Cash Flow Manager - Resort Accounting System',
  description: 'Complete cash flow management system for resort accounting with daily summaries, expense tracking, and reporting.',
  keywords: ['accounting', 'cash flow', 'resort', 'finance', 'expense tracking'],
  icons: {
    icon: '/favicon.svg',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body className="bg-gradient-to-br from-slate-50 to-slate-100">{children}</body>
    </html>
  )
}
