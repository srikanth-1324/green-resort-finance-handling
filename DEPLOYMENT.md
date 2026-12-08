# Deployment Guide - CashFlow Pro

Complete guide to deploy CashFlow Pro to production.

## 🚀 Deployment Options

### Option 1: Vercel (Recommended - Free tier available)

**Best for:** Easy deployment, automatic scaling, free tier with generous limits

#### Steps:

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/yourusername/cash-flow-app.git
   git push -u origin main
   ```

2. **Deploy on Vercel**
   - Go to https://vercel.com
   - Click "New Project"
   - Import your GitHub repo
   - Set environment variables:
     ```
     NEXT_PUBLIC_SUPABASE_URL=https://bchmtdxewbfurhurwmuu.supabase.co
     NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
     SMTP_HOST=smtp.gmail.com
     SMTP_PORT=587
     SMTP_USER=bhanusrikanth12345@gmail.com
     SMTP_PASSWORD=qgov auqs igan fwta
     NEXT_PUBLIC_APP_URL=https://your-domain.vercel.app
     SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
     ```
   - Click Deploy

3. **Configure Custom Domain**
   - In Vercel project settings
   - Add your custom domain
   - Update DNS records as instructed

### Option 2: Netlify

**Best for:** Easy deployment, good free tier, quick setup

#### Steps:

1. **Connect GitHub**
   - Go to https://netlify.com
   - Click "New site from Git"
   - Choose GitHub and select repo

2. **Build Settings**
   - Build command: `npm run build`
   - Publish directory: `.next`

3. **Environment Variables**
   - In Site Settings → Build & deploy → Environment
   - Add all variables from `.env.local`

4. **Deploy**
   - Netlify will auto-deploy on push

### Option 3: Self-Hosted (DigitalOcean, Linode, etc.)

#### Steps:

1. **Create Server**
   - Create Ubuntu 22.04 LTS server
   - SSH into server
   - Install Node.js:
     ```bash
     curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
     sudo apt-get install -y nodejs
     ```

2. **Setup Application**
   ```bash
   cd /var/www
   git clone your-repo.git cash-flow-app
   cd cash-flow-app
   npm install
   npm run build
   ```

3. **Install PM2**
   ```bash
   npm install -g pm2
   pm2 start "npm start" --name "cash-flow-app"
   pm2 startup
   pm2 save
   ```

4. **Setup Nginx Reverse Proxy**
   ```bash
   sudo apt-get install nginx
   sudo nano /etc/nginx/sites-available/default
   ```
   
   Add:
   ```nginx
   server {
     listen 80;
     server_name your-domain.com;

     location / {
       proxy_pass http://localhost:3000;
       proxy_http_version 1.1;
       proxy_set_header Upgrade $http_upgrade;
       proxy_set_header Connection 'upgrade';
       proxy_set_header Host $host;
       proxy_cache_bypass $http_upgrade;
     }
   }
   ```

5. **Enable HTTPS with Let's Encrypt**
   ```bash
   sudo apt-get install certbot python3-certbot-nginx
   sudo certbot --nginx -d your-domain.com
   ```

### Option 4: Docker Deployment

#### Create Dockerfile:
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
```

#### Build and Run:
```bash
docker build -t cash-flow-app .
docker run -p 3000:3000 --env-file .env.local cash-flow-app
```

## 🔧 Production Configuration

### 1. Environment Variables (Never commit!)
```bash
# .env.production (create this file)
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
NEXT_PUBLIC_APP_URL=https://yourdomain.com
SMTP_HOST=...
SMTP_PORT=...
SMTP_USER=...
SMTP_PASSWORD=...
SUPABASE_SERVICE_ROLE_KEY=...
```

### 2. Database Backups

**Weekly Automated Backups:**
- Supabase automatically backs up daily
- Configure additional backups in Supabase console
- Test restore procedure quarterly

**Manual Backup:**
```bash
# Using Supabase CLI
supabase db pull > backup-$(date +%Y-%m-%d).sql
```

### 3. Monitoring & Logs

**Vercel:**
- Automatic monitoring
- Real-time logs in dashboard
- Error tracking built-in

**Self-hosted:**
- Use PM2 monitoring
- Set up ELK stack or similar
- Monitor with New Relic or Datadog

### 4. Performance Optimization

```javascript
// next.config.js already configured with:
{
  swcMinify: true,          // Minify with SWC
  reactStrictMode: true,    // Strict mode
  compress: true,           // Enable gzip
  productionBrowserSourceMaps: false
}
```

### 5. Security Headers (Vercel)

Create `vercel.json`:
```json
{
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "X-Content-Type-Options",
          "value": "nosniff"
        },
        {
          "key": "X-Frame-Options",
          "value": "DENY"
        },
        {
          "key": "X-XSS-Protection",
          "value": "1; mode=block"
        }
      ]
    }
  ]
}
```

## 📊 Database Scaling

### As User Count Grows:

1. **Enable Connection Pooling**
   - Supabase → Project Settings → Database
   - Enable PgBouncer

2. **Add Read Replicas**
   - Supabase Pro plan
   - Distribute read queries

3. **Index Optimization**
   - Already done in migration scripts
   - Monitor query performance
   - Add indexes as needed

## 🔐 Security Checklist

- [ ] Enable 2FA on Supabase
- [ ] Rotate API keys quarterly
- [ ] Use strong passwords for all services
- [ ] Enable HTTPS everywhere
- [ ] Configure CORS properly
- [ ] Enable RLS on all tables
- [ ] Regular security audits
- [ ] Keep dependencies updated
- [ ] Monitor for vulnerabilities

## 📈 Scaling Strategy

### Phase 1: MVP (< 100 users)
- Vercel free tier
- Supabase free tier
- Local backups

### Phase 2: Growth (100-1000 users)
- Vercel Pro ($20/month)
- Supabase Pro ($25/month)
- Automated backups
- CDN for assets

### Phase 3: Enterprise (> 1000 users)
- Vercel Enterprise or self-hosted
- Supabase Enterprise
- Dedicated database
- Global CDN

## 🚨 Rollback Procedure

If deployment breaks production:

1. **Immediate Rollback**
   ```bash
   # Vercel
   vercel rollback

   # GitHub
   git revert <commit-hash>
   git push

   # Self-hosted
   pm2 restart cash-flow-app --force
   ```

2. **Check Database**
   - Verify data integrity
   - Check for incomplete migrations

3. **Notify Users** (if applicable)

## 📋 Pre-Deployment Checklist

- [ ] All tests passing
- [ ] Environment variables configured
- [ ] Database migrations run
- [ ] API keys rotated
- [ ] SSL certificate valid
- [ ] Email configuration verified
- [ ] Backups tested
- [ ] Performance optimized
- [ ] Security scan completed
- [ ] Load testing passed

## 🎯 Monitoring in Production

### Essential Metrics to Track:
- Page load time (target: < 2s)
- API response time (target: < 200ms)
- Error rate (target: < 0.1%)
- Uptime (target: 99.9%)
- Database query time
- Email delivery rate

### Setup Monitoring:
```bash
# Using Vercel Analytics
npm install @vercel/analytics

# Add to app/layout.tsx:
import { Analytics } from '@vercel/analytics/react'

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
```

## 📞 Support for Production Issues

1. **Supabase Status:** https://status.supabase.com
2. **Vercel Status:** https://status.vercel.com
3. **Uptime Monitoring:** Set up StatusPage.io

## 🔄 CI/CD Pipeline

### GitHub Actions (Optional)

Create `.github/workflows/deploy.yml`:
```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      - run: npm ci
      - run: npm run build
      - run: npm run lint
```

---

**Successfully deployed? Congratulations! 🎉**

Your CashFlow Pro system is now live and ready to handle resort accounting!
