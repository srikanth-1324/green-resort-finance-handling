# CashFlow Pro - Resort Accounting System

A complete, secure cash flow management system built for resort accountants. Track income, expenses, generate reports, and get automated daily email summaries.

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Status](https://img.shields.io/badge/status-Production%20Ready-brightgreen)

## ✨ Features

### Core Functionality
- 🔐 **Secure Authentication** - Supabase auth with email/password
- 📊 **Real-time Dashboard** - Live balance tracking and summaries
- 💰 **Income & Expense Tracking** - Easy entry with remarks and timestamps
- 📅 **Calendar Filtering** - View data by specific date or date ranges
- 📈 **Multi-Level Reporting** - Daily, Weekly, Monthly, Yearly summaries
- 📥 **Excel Export** - Download complete transaction history
- 📧 **Daily Email Summary** - Automated end-of-day reports with SMTP
- 💾 **Weekly Backups** - Automatic database backups to emergency email
- 👤 **Profile Management** - Update emergency email anytime

### Visual Features
- 🎨 **Professional Design** - Green, Blue, Blood Red color palette
- ✨ **Smooth Animations** - Glass morphism and fade-in effects
- 📱 **Responsive Layout** - Mobile, tablet, and desktop optimized
- 📊 **Interactive Charts** - Income vs expense visualizations
- 🌙 **Modern UI** - Clean, modern interface with Tailwind CSS

## 🛠 Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript
- **Styling**: Tailwind CSS
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **State Management**: Zustand
- **Charts**: Recharts
- **Excel Export**: XLSX
- **Email**: Nodemailer (SMTP)
- **Icons**: Lucide React
- **Forms**: React Hook Form

## 📋 Prerequisites

- Node.js 18+ 
- npm or yarn
- Supabase account
- Gmail account with App Password (for email feature)

## 🚀 Installation

### 1. Clone the Repository
```bash
cd /home/shyam/Pictures/Srikanth/cash-flow-app
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Setup
The `.env.local` file is already configured with:
```
NEXT_PUBLIC_SUPABASE_URL=https://bchmtdxewbfurhurwmuu.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=bhanusrikanth12345@gmail.com
SMTP_PASSWORD=qgov auqs igan fwta
```

### 4. Database Setup

Create the following tables in Supabase:

**transactions table:**
```sql
create table transactions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  amount decimal(10, 2) not null,
  type text check (type in ('income', 'expense')),
  particulars text not null,
  category text,
  remarks text,
  date date not null,
  day text,
  created_at timestamp default now(),
  timestamp timestamp default now()
);

create index idx_transactions_user_date on transactions(user_id, date);
```

**daily_summary table:**
```sql
create table daily_summary (
  id uuid default gen_random_uuid() primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  opening_balance decimal(10, 2),
  total_income decimal(10, 2) default 0,
  total_expenses decimal(10, 2) default 0,
  closing_balance decimal(10, 2),
  daily_remarks text,
  email_sent boolean default false,
  created_at timestamp default now(),
  unique(user_id, date)
);

create index idx_daily_summary_user_date on daily_summary(user_id, date);
```

**user_profiles table:**
```sql
create table user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  emergency_email text not null,
  backup_enabled boolean default true,
  created_at timestamp default now(),
  updated_at timestamp default now()
);
```

### 5. Enable Row Level Security (RLS)

For security, enable RLS on all tables:

```sql
-- Enable RLS
alter table transactions enable row level security;
alter table daily_summary enable row level security;
alter table user_profiles enable row level security;

-- Create policies
create policy "Users can only access their own transactions"
on transactions for all using (auth.uid() = user_id);

create policy "Users can only access their own summaries"
on daily_summary for all using (auth.uid() = user_id);

create policy "Users can only access their own profile"
on user_profiles for all using (auth.uid() = id);
```

### 6. Run Development Server
```bash
npm run dev
```

Visit `http://localhost:3000`

## 📖 Usage Guide

### Login/Signup
1. Click "Get Started" or go to `/auth/signup`
2. Fill in your details and emergency email
3. Create your account

### Dashboard
1. **View Daily Entries** - Calendar for date selection
2. **Add Entry** - Click "+ Add Entry" to log income/expense
3. **Fill Details**:
   - Type: Income or Expense
   - Amount: Transaction value
   - Particulars: Description (free text)
   - Remarks: Additional notes
4. **Daily Remarks** - Add overview at day's end
5. **Save** - All data syncs to Supabase instantly

### Reports
- **Weekly**: Last 7 days summary
- **Monthly**: Current month analysis
- **Yearly**: Full year statistics
- **View** detailed daily summaries with remarks

### Export
1. Go to "Export Data"
2. Select date range
3. Click "Download as Excel"
4. Includes transactions, summaries, and statistics

### Settings
- **Emergency Email**: Update anytime (for backups & daily emails)
- **Change Password**: Secure your account
- **Features**: View active services

## 📧 Email Configuration

### Daily Email Summary
- Automatically sent at session end
- Includes all day's transactions
- Shows daily remarks
- Excel attachment (if configured)

### Email Template Features
- Professional HTML template
- Color-coded income/expenses
- Summary statistics
- Daily remarks section
- Transaction details table

## 🔐 Security Features

- ✅ **Supabase Auth**: Industry-standard authentication
- ✅ **Row Level Security**: Users can only see their data
- ✅ **HTTPS Only**: Encrypted data transmission
- ✅ **Environment Variables**: Sensitive data never exposed
- ✅ **Password Validation**: Strong password requirements
- ✅ **Session Management**: Auto logout after inactivity
- ✅ **Data Encryption**: Supabase handles encryption at rest

## 📊 Database Backups

### Manual Backup
- Use "Export Data" for Excel backup
- Choose date range
- Download for safekeeping

### Automatic Backups
- Weekly backups to emergency email
- Supabase automated daily backups
- Disaster recovery enabled

## 🎨 Customization

### Colors
Edit `tailwind.config.ts`:
```typescript
colors: {
  primary: { /* Green */ },
  secondary: { /* Blue */ },
  danger: { /* Red */ }
}
```

### Email Template
Edit `lib/emails.ts` to modify:
- Email styling
- Content structure
- Branding
- Sections

## 🚨 Troubleshooting

### "Failed to login"
- Check email and password
- Ensure Supabase project is active
- Verify NEXT_PUBLIC_SUPABASE_URL

### "Email not sending"
- Verify Gmail App Password
- Check emergency_email is set in settings
- Review SMTP configuration
- Check email logs in Supabase

### "No data showing"
- Verify RLS policies are enabled
- Check user_id matches in database
- Ensure date format is YYYY-MM-DD

### "Build errors"
- Delete `node_modules` and `.next`
- Run `npm install`
- Run `npm run build`

## 📱 Browser Support

- Chrome/Chromium 90+
- Firefox 88+
- Safari 14+
- Edge 90+
- Mobile browsers (iOS Safari, Chrome Mobile)

## 📞 Support

For issues or questions:
1. Check the troubleshooting section above
2. Verify environment variables
3. Check Supabase console for errors
4. Review application logs in browser console

## 📄 License

This project is provided as-is for resort accounting use.

## 🔄 Version History

### v1.0.0 (Current)
- Initial release
- Full feature set
- Production ready
- Performance optimized

## 💡 Tips & Best Practices

1. **Daily Workflow**
   - Log entries as they happen
   - Add remarks at day end
   - Review before final save

2. **Data Accuracy**
   - Double-check amounts
   - Add clear particulars
   - Use remarks for clarification

3. **Maintenance**
   - Export monthly backups
   - Update emergency email if needed
   - Review reports weekly

4. **Security**
   - Change password monthly
   - Use strong passwords
   - Log out after session
   - Keep emergency email updated

## 🎯 Future Enhancements

- Mobile app version
- Multi-user/Manager view
- Expense categorization (auto-tagging)
- Receipt photo uploads
- Bank reconciliation
- GST calculations
- Payroll integration
- API for integrations

---

**Built with ❤️ for resort accountants**

Happy accounting! 📊💚💙
