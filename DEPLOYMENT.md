# Deployment Guide

Learn how to deploy your SaaS platform to production.

## 🚀 Deploy to Heroku (Easiest)

### Prerequisites
- Heroku account (free at heroku.com)
- Heroku CLI installed

### Steps

1. **Install Heroku CLI**
   ```bash
   # Download from https://devcenter.heroku.com/articles/heroku-cli
   ```

2. **Login to Heroku**
   ```bash
   heroku login
   ```

3. **Create Heroku App**
   ```bash
   heroku create your-app-name
   ```

4. **Add MongoDB Atlas (Free)**
   - Go to https://www.mongodb.com/cloud/atlas
   - Create free cluster
   - Get connection string
   - Set Heroku config:
     ```bash
     heroku config:set MONGODB_URI="mongodb+srv://username:password@cluster.mongodb.net/dbname"
     ```

5. **Set Environment Variables**
   ```bash
   heroku config:set JWT_SECRET="your-production-secret"
   heroku config:set STRIPE_SECRET_KEY="sk_live_YOUR_KEY"
   heroku config:set STRIPE_PUBLISHABLE_KEY="pk_live_YOUR_KEY"
   heroku config:set STRIPE_WEBHOOK_SECRET="whsec_YOUR_SECRET"
   heroku config:set NODE_ENV="production"
   ```

6. **Deploy**
   ```bash
   git push heroku main
   # Or if using different branch:
   # git push heroku your-branch:main
   ```

7. **View Logs**
   ```bash
   heroku logs --tail
   ```

8. **Open Your App**
   ```bash
   heroku open
   ```

Your app is live! 🎉

---

## 🚀 Deploy to Railway (Recommended)

### Steps

1. **Sign up** at https://railway.app

2. **Connect GitHub**
   - Login to Railway
   - Click "New Project"
   - "Deploy from GitHub"
   - Select your repository

3. **Create MongoDB Database**
   - Click "Add Service"
   - Select "MongoDB"
   - Railway creates it automatically

4. **Set Environment Variables**
   - Click your project
   - Go to "Variables"
   - Add:
     ```
     JWT_SECRET=your-secret
     STRIPE_SECRET_KEY=sk_live_...
     STRIPE_PUBLISHABLE_KEY=pk_live_...
     STRIPE_WEBHOOK_SECRET=whsec_...
     NODE_ENV=production
     PORT=3000
     ```

5. **Deploy**
   - Railway auto-deploys on git push!
   - View deployment logs in dashboard

---

## 🚀 Deploy to Vercel (Frontend Only)

For static/frontend assets only:

1. Sign up at https://vercel.com
2. Import Git repository
3. Deploy with one click
4. Use backend API on separate server

(Not recommended for full-stack, use Railway or Heroku)

---

## 📦 Deploy to AWS EC2

### Setup

1. **Launch EC2 Instance**
   - Ubuntu 20.04 LTS
   - t2.micro (free tier)

2. **SSH into Instance**
   ```bash
   ssh -i your-key.pem ubuntu@your-instance-ip
   ```

3. **Install Node.js**
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_16.x | sudo -E bash -
   sudo apt-get install -y nodejs
   ```

4. **Install MongoDB**
   ```bash
   sudo apt-get install -y mongodb
   sudo systemctl start mongodb
   ```

5. **Clone Repository**
   ```bash
   git clone your-repo.git
   cd hello-world-app
   npm install
   ```

6. **Setup Environment**
   ```bash
   cp .env.example .env
   # Edit .env with production keys
   nano .env
   ```

7. **Run with PM2**
   ```bash
   sudo npm install -g pm2
   pm2 start src/server.js
   pm2 startup
   pm2 save
   ```

8. **Setup NGINX as Reverse Proxy**
   ```bash
   sudo apt-get install nginx
   ```
   
   Edit `/etc/nginx/sites-available/default`:
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;

       location / {
           proxy_pass http://localhost:5000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
       }
   }
   ```

9. **Enable HTTPS (Let's Encrypt)**
   ```bash
   sudo apt-get install certbot python3-certbot-nginx
   sudo certbot --nginx -d your-domain.com
   ```

10. **Restart NGINX**
    ```bash
    sudo systemctl restart nginx
    ```

---

## ✅ Pre-Deployment Checklist

- [ ] Update all API keys to production
- [ ] Change `NODE_ENV` to "production"
- [ ] Update `JWT_SECRET` to strong random string
- [ ] Test payment flow with live Stripe keys
- [ ] Enable HTTPS/SSL
- [ ] Set up database backups
- [ ] Configure Stripe webhook for production URL
- [ ] Update `STRIPE_PUBLISHABLE_KEY` in `public/js/main.js`
- [ ] Test all authentication flows
- [ ] Test subscription creation
- [ ] Test premium tool access
- [ ] Set up error logging (Sentry/LogRocket)
- [ ] Enable CORS for your domain only
- [ ] Set up monitoring/uptime checks

---

## 🔒 Production Security

### 1. HTTPS/SSL
All production apps MUST use HTTPS:
```bash
# Heroku: Automatic
# Railway: Automatic
# AWS: Use Let's Encrypt (certbot)
```

### 2. Environment Variables
Never commit secrets to Git:
```bash
# .env should be in .gitignore
# Use platform-specific secret management
```

### 3. Database Security
- Use strong passwords
- Enable encryption at rest
- Enable backups
- Restrict network access
- Monitor access logs

### 4. API Security
- Use HTTPS only
- Validate all inputs
- Rate limiting (added in future)
- CORS restrictions
- SQL injection protection

### 5. Payment Security
- Never log card numbers
- Use Stripe tokenization
- Monitor for fraud
- Regular security audits

---

## 📊 Monitoring & Logging

### Application Monitoring
- **Heroku**: Built-in logs and metrics
- **Railway**: Dashboard monitoring
- **AWS**: CloudWatch

### Error Tracking
```bash
npm install sentry
# Add to server.js
# Set SENTRY_DSN in .env
```

### Performance Monitoring
```bash
npm install newrelic
# Monitor response times, database queries
```

---

## 🔄 CI/CD Pipeline

### GitHub Actions Example

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy
on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Deploy to Heroku
        uses: akhileshns/heroku-deploy@v3.12.12
        with:
          heroku_api_key: ${{ secrets.HEROKU_API_KEY }}
          heroku_app_name: "your-app-name"
          heroku_email: "your-email@example.com"
```

---

## 🚨 Troubleshooting

### App crashes on deploy
```bash
# Check logs
heroku logs --tail
# Or Railway/AWS CloudWatch
```

### Database connection fails
- Verify MONGODB_URI is correct
- Check IP whitelist (MongoDB Atlas)
- Test connection string locally

### Stripe payments not working
- Verify production API keys
- Check webhook is configured
- Enable API logging in Stripe Dashboard

### Slow response times
- Check database indexes
- Enable caching
- Optimize queries
- Use CDN for static files

---

## 📈 Scaling

As you grow:

1. **Database**: Upgrade MongoDB plan
2. **Cache**: Add Redis for sessions
3. **CDN**: Cloudflare for static files
4. **Containers**: Docker + Kubernetes
5. **Microservices**: Split services

---

## 💰 Cost Estimate (Monthly)

| Service | Free | Basic | Pro |
|---------|------|-------|-----|
| Hosting | $7 (Heroku) | $50+ | $100+ |
| Database | Free (Atlas) | $10+ | $50+ |
| Stripe | 2.9% + $0.30 per transaction | Same | Same |
| CDN | Free (Cloudflare) | - | - |
| **Total** | **~$10-15** | **$60+** | **$150+** |

---

## 🎯 Next Steps

1. Deploy to Heroku/Railway
2. Test all features in production
3. Set up monitoring
4. Enable analytics (Google Analytics, Mixpanel)
5. Start marketing your SaaS!

---

Questions? Check the official docs:
- [Heroku Docs](https://devcenter.heroku.com/)
- [Railway Docs](https://docs.railway.app/)
- [AWS EC2 Docs](https://docs.aws.amazon.com/ec2/)

Good luck! 🚀
