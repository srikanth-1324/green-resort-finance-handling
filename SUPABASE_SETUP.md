# ⚙️ Supabase Configuration Guide

Complete setup guide for Supabase email verification and authentication.

---

## 🚀 Initial Setup

### 1. Enable Email Verification in Supabase

1. Go to https://supabase.com/dashboard
2. Select your project: `bchmtdxewbfurhurwmuu`
3. Go to **Authentication** → **Providers** → **Email**
4. Toggle **"Enable Email Provider"** ON
5. Under **Confirm signup**, select:
   - ✅ **Enable email confirmations**
   - Set **Expire in** to `86400` (24 hours)

### 2. Configure Email Settings

1. Go to **Authentication** → **Email Templates**
2. Update **Confirmation URL** (optional but recommended):
   ```
   {{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=signup
   ```

### 3. Configure SMTP for Email Sending

1. Go to **Project Settings** → **Email**
2. Choose SMTP provider:
   - **Custom SMTP** (Use Gmail or other provider)
   - Or **SendGrid** / **Resend**

**Using Gmail (Recommended):**

1. Create a Gmail App Password:
   - Go to https://myaccount.google.com
   - Click **Security** (left sidebar)
   - Enable **2-Step Verification** (if not done)
   - Find **App passwords** (appears after 2FA enabled)
   - Select Mail and device
   - Copy the 16-character password

2. In Supabase:
   - **SMTP Host**: `smtp.gmail.com`
   - **SMTP Port**: `587`
   - **SMTP User**: `your-email@gmail.com`
   - **SMTP Password**: `your-16-char-app-password`
   - **From Email Address**: `your-email@gmail.com`
   - **From Email Name**: `CashFlow Pro`

3. Click **Test Connection** to verify

### 4. Enable Realtime for user updates (Already done!)

Go to **Database** → **Replication** → Enable for:
- ✅ `user_profiles` table
- ✅ `daily_summary` table
- ✅ `transactions` table

---

## 📧 Email Verification Flow

### User Journey

```
1. User signs up
   ↓
2. Account created in Supabase
   ↓
3. Verification email sent automatically
   ↓
4. User clicks verification link
   ↓
5. Email verified, account activated
   ↓
6. User can now login and use dashboard
```

### What Happens

**On Signup:**
- Form validates input
- Creates user in Supabase Auth
- Creates profile in `user_profiles` table
- Supabase sends verification email automatically
- User redirected to verify-email page

**On Email Click:**
- Verification link redirects to `/auth/callback`
- Supabase validates token
- Sets `email_confirmed_at` timestamp
- User can now login

**On Login:**
- System checks `email_confirmed_at`
- Only verified users can access dashboard

---

## 🔧 Configuration Files

### .env.local (Already Set)
```
NEXT_PUBLIC_SUPABASE_URL=https://bchmtdxewbfurhurwmuu.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### For Production:
```
NEXT_PUBLIC_APP_URL=https://yourdomain.com
```

---

## 📋 Database Tables Ready

### user_profiles
```sql
- id (UUID, PK, FK from auth.users)
- email (Text)
- emergency_email (Text)
- backup_enabled (Boolean)
- created_at (Timestamp)
- updated_at (Timestamp)
```

### transactions
```sql
- id (UUID, PK)
- user_id (UUID, FK)
- amount (Decimal)
- type (income|expense)
- particulars (Text)
- category (Text)
- remarks (Text)
- date (Date)
- day (Text)
- created_at (Timestamp)
- timestamp (Timestamp)
```

### daily_summary
```sql
- id (UUID, PK)
- user_id (UUID, FK)
- date (Date)
- opening_balance (Decimal)
- total_income (Decimal)
- total_expenses (Decimal)
- closing_balance (Decimal)
- daily_remarks (Text)
- email_sent (Boolean)
- created_at (Timestamp)
```

---

## 🔐 Row Level Security (RLS) Policies

### Enable RLS on All Tables

```sql
-- Enable RLS
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_summary ENABLE ROW LEVEL SECURITY;

-- Policies for user_profiles
CREATE POLICY "Users can only access their own profile"
ON user_profiles FOR ALL USING (auth.uid() = id);

-- Policies for transactions
CREATE POLICY "Users can only access their own transactions"
ON transactions FOR ALL USING (auth.uid() = user_id);

-- Policies for daily_summary
CREATE POLICY "Users can only access their own summaries"
ON daily_summary FOR ALL USING (auth.uid() = user_id);
```

---

## ✅ Testing Email Verification Locally

### Step 1: Start Dev Server
```bash
npm run dev
```

### Step 2: Signup
- Go to `http://localhost:3000/auth/signup`
- Fill form with test data
- Use real email (you need to receive it!)
- Click "Create Account"

### Step 3: Check Email
- Check your inbox (may take 1-2 minutes)
- If not in inbox, check spam/junk folder
- Look for email from Supabase

### Step 4: Verify Email
- Click the verification link in email
- Should see success message
- Redirect to dashboard
- Or manually go to login and try

### Step 5: Confirm in Dashboard
- Login with verified email
- Should see dashboard
- Try adding a transaction

---

## 🐛 Troubleshooting

### "Verification email not received"

1. **Check settings:**
   - Is SMTP configured in Supabase?
   - Is "Enable email confirmations" ON?

2. **Check spam folder:**
   - Gmail puts some emails in spam
   - Add Supabase to contacts

3. **Check logs:**
   - Supabase → Logs → Functions
   - Look for email sending errors

4. **Try resending:**
   - In verify-email page, click "Resend"
   - Wait for timer to complete

### "Link doesn't work"

1. Check that `NEXT_PUBLIC_APP_URL` is correct
2. For local dev: `http://localhost:3000`
3. For production: Use your actual domain
4. Link expires after 24 hours

### "Can't login after verification"

1. Check that email is verified:
   - Supabase → Users table
   - Look for `email_confirmed_at` field
   - Should have a timestamp

2. Clear browser cache and cookies

3. Try signing up again with different email

### "SMTP connection failed"

1. Verify Gmail App Password:
   - Should be 16 characters with spaces
   - Example: `xxxx xxxx xxxx xxxx`

2. Check credentials in Supabase:
   - Host: `smtp.gmail.com` (no typos)
   - Port: `587`
   - User: Full email address
   - Password: App password (not Gmail password!)

3. Ensure 2FA is enabled on Gmail

---

## 📧 Customizing Email Template

### In Supabase:

1. Go to **Authentication** → **Email Templates**
2. Edit **"Confirm signup"** template:

```html
<h2>Welcome to CashFlow Pro!</h2>
<p>Confirm your email address to activate your account.</p>

<a href="{{ .ConfirmationURL }}">
  <button>Verify Email Address</button>
</a>

<p>Or copy this link: {{ .ConfirmationURL }}</p>
```

---

## 🔄 Reset User Verification (For Testing)

If you need to reset a user's verification status:

```sql
-- Delete user from auth.users (this deletes from Supabase Auth)
DELETE FROM auth.users WHERE email = 'test@example.com';

-- Or update email_confirmed_at to NULL (don't do this!)
-- UPDATE auth.users SET email_confirmed_at = NULL WHERE email = 'test@example.com';
```

---

## 🚀 Deployment Checklist

### Before Going Live:

- [ ] SMTP configured (Gmail, SendGrid, etc.)
- [ ] Email templates customized
- [ ] `NEXT_PUBLIC_APP_URL` set to production domain
- [ ] Email verification tested thoroughly
- [ ] RLS policies enabled
- [ ] Database backups configured
- [ ] Monitoring set up
- [ ] Error logs checked

### In Production:

- [ ] Users receive verification emails
- [ ] Email links work correctly
- [ ] Unverified users can't access dashboard
- [ ] Email delivery rate monitored
- [ ] Spam folder issues tracked

---

## 📞 Support Resources

### Supabase Docs
- [Email Auth](https://supabase.com/docs/guides/auth/auth-email)
- [Custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp)
- [Email Templates](https://supabase.com/docs/guides/auth/auth-email#email-templates)

### Gmail Setup
- [Gmail App Passwords](https://support.google.com/accounts/answer/185833)
- [Enable 2FA](https://support.google.com/accounts/answer/185839)

### Common Issues
- [Email not being sent](https://github.com/supabase/supabase/discussions)
- [SMTP troubleshooting](https://supabase.com/docs/guides/auth/auth-smtp#troubleshooting)

---

## ✨ Summary

Your system now has:

✅ Secure email verification
✅ Account activation flow
✅ User isolation with RLS
✅ Database protection
✅ SMTP email sending
✅ Customizable templates
✅ Testing and production ready

**All configured and ready to use!**

---

**Next Step:** Run `npm run dev` and test the signup → verify → login flow!
