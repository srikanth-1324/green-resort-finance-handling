import nodemailer from 'nodemailer'
import { DailySummary, Transaction } from './types'

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
})

export interface DailyEmailData {
  userEmail: string
  emergencyEmail: string
  dailySummary: DailySummary
  transactions: Transaction[]
}

export async function sendDailyEmailSummary(data: DailyEmailData) {
  const { userEmail, emergencyEmail, dailySummary, transactions } = data

  const incomeTransactions = transactions.filter((t) => t.type === 'income')
  const expenseTransactions = transactions.filter((t) => t.type === 'expense')

  const htmlContent = generateEmailTemplate({
    date: dailySummary.date,
    openingBalance: dailySummary.opening_balance,
    totalIncome: dailySummary.total_income,
    totalExpenses: dailySummary.total_expenses,
    closingBalance: dailySummary.closing_balance,
    dailyRemarks: dailySummary.daily_remarks,
    incomeTransactions,
    expenseTransactions,
  })

  const mailOptions = {
    from: process.env.SMTP_FROM,
    to: emergencyEmail || userEmail,
    subject: `Cash Flow Summary - ${new Date(dailySummary.date).toLocaleDateString('en-IN')}`,
    html: htmlContent,
  }

  return transporter.sendMail(mailOptions)
}

interface EmailTemplateData {
  date: string
  openingBalance: number
  totalIncome: number
  totalExpenses: number
  closingBalance: number
  dailyRemarks: string | null
  incomeTransactions: Transaction[]
  expenseTransactions: Transaction[]
}

function generateEmailTemplate(data: EmailTemplateData): string {
  const dateFormatted = new Date(data.date).toLocaleDateString('en-IN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  const incomeRows = data.incomeTransactions
    .map(
      (t) =>
        `
    <tr style="border-bottom: 1px solid #e5e7eb;">
      <td style="padding: 12px; text-align: left;">${t.particulars}</td>
      <td style="padding: 12px; text-align: right; color: #16a34a; font-weight: 600;">₹${t.amount.toLocaleString('en-IN')}</td>
      <td style="padding: 12px; text-align: left; color: #666; font-size: 12px;">${t.remarks || '-'}</td>
    </tr>
  `
    )
    .join('')

  const expenseRows = data.expenseTransactions
    .map(
      (t) =>
        `
    <tr style="border-bottom: 1px solid #e5e7eb;">
      <td style="padding: 12px; text-align: left;">${t.particulars}</td>
      <td style="padding: 12px; text-align: right; color: #dc2626; font-weight: 600;">₹${t.amount.toLocaleString('en-IN')}</td>
      <td style="padding: 12px; text-align: left; color: #666; font-size: 12px;">${t.remarks || '-'}</td>
    </tr>
  `
    )
    .join('')

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      line-height: 1.6;
      color: #333;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 20px;
    }
    .container {
      max-width: 800px;
      margin: 0 auto;
      background: white;
      border-radius: 12px;
      box-shadow: 0 10px 40px rgba(0,0,0,0.1);
      overflow: hidden;
    }
    .header {
      background: linear-gradient(135deg, #22c55e 0%, #0ea5e9 100%);
      color: white;
      padding: 30px;
      text-align: center;
    }
    .header h1 {
      margin: 0;
      font-size: 28px;
      font-weight: 700;
    }
    .header p {
      margin: 5px 0 0 0;
      opacity: 0.9;
      font-size: 14px;
    }
    .content {
      padding: 30px;
    }
    .summary-box {
      background: linear-gradient(135deg, #f0f9ff 0%, #f0fdf4 100%);
      border-left: 4px solid #22c55e;
      padding: 20px;
      border-radius: 8px;
      margin-bottom: 30px;
    }
    .summary-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 15px;
      font-size: 16px;
    }
    .summary-row:last-child {
      margin-bottom: 0;
      border-top: 2px solid #e5e7eb;
      padding-top: 15px;
      font-weight: 700;
      font-size: 18px;
    }
    .label {
      color: #666;
      font-weight: 500;
    }
    .amount {
      font-weight: 600;
      font-size: 18px;
    }
    .income {
      color: #16a34a;
    }
    .expense {
      color: #dc2626;
    }
    .balance {
      color: #0284c7;
    }
    .remarks-section {
      background: #fef3c7;
      border-left: 4px solid #f59e0b;
      padding: 15px;
      border-radius: 6px;
      margin-bottom: 30px;
      font-size: 14px;
      line-height: 1.5;
    }
    .remarks-section strong {
      display: block;
      margin-bottom: 8px;
      color: #b45309;
    }
    .transactions-section {
      margin-bottom: 30px;
    }
    .transactions-section h3 {
      margin: 0 0 15px 0;
      color: #333;
      font-size: 16px;
      font-weight: 600;
      border-bottom: 2px solid #e5e7eb;
      padding-bottom: 10px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
    }
    th {
      background: #f3f4f6;
      padding: 12px;
      text-align: left;
      font-weight: 600;
      font-size: 13px;
      color: #374151;
    }
    .footer {
      background: #f9fafb;
      padding: 20px;
      text-align: center;
      font-size: 12px;
      color: #666;
      border-top: 1px solid #e5e7eb;
    }
    .btn {
      display: inline-block;
      background: #22c55e;
      color: white;
      padding: 10px 20px;
      border-radius: 6px;
      text-decoration: none;
      margin-top: 15px;
      font-weight: 600;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>📊 Daily Cash Flow Summary</h1>
      <p>${dateFormatted}</p>
    </div>

    <div class="content">
      <!-- Summary Box -->
      <div class="summary-box">
        <div class="summary-row">
          <span class="label">📈 Opening Balance</span>
          <span class="amount">₹${data.openingBalance.toLocaleString('en-IN')}</span>
        </div>
        <div class="summary-row">
          <span class="label">💰 Total Income</span>
          <span class="amount income">+ ₹${data.totalIncome.toLocaleString('en-IN')}</span>
        </div>
        <div class="summary-row">
          <span class="label">💸 Total Expenses</span>
          <span class="amount expense">- ₹${data.totalExpenses.toLocaleString('en-IN')}</span>
        </div>
        <div class="summary-row">
          <span class="label">📉 Closing Balance</span>
          <span class="amount balance">₹${data.closingBalance.toLocaleString('en-IN')}</span>
        </div>
      </div>

      ${
        data.dailyRemarks
          ? `
      <div class="remarks-section">
        <strong>📝 Daily Remarks:</strong>
        ${data.dailyRemarks}
      </div>
      `
          : ''
      }

      <!-- Income Transactions -->
      ${
        data.incomeTransactions.length > 0
          ? `
      <div class="transactions-section">
        <h3>💵 Income Transactions</h3>
        <table>
          <thead>
            <tr>
              <th>Particulars</th>
              <th style="text-align: right;">Amount</th>
              <th>Remarks</th>
            </tr>
          </thead>
          <tbody>
            ${incomeRows}
          </tbody>
        </table>
      </div>
      `
          : ''
      }

      <!-- Expense Transactions -->
      ${
        data.expenseTransactions.length > 0
          ? `
      <div class="transactions-section">
        <h3>💳 Expense Transactions</h3>
        <table>
          <thead>
            <tr>
              <th>Particulars</th>
              <th style="text-align: right;">Amount</th>
              <th>Remarks</th>
            </tr>
          </thead>
          <tbody>
            ${expenseRows}
          </tbody>
        </table>
      </div>
      `
          : ''
      }
    </div>

    <div class="footer">
      <p>This is an automated email from your Cash Flow Management System.</p>
      <p>&copy; 2024 Resort Cash Flow Manager. All rights reserved.</p>
    </div>
  </div>
</body>
</html>
  `
}
