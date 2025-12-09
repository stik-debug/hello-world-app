# SaaS Platform - Quick Start Guide

## 🚀 5-Minute Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Set Up Database
- **Option A (Local MongoDB)**: Make sure MongoDB is running
  ```bash
  mongod
  ```
- **Option B (MongoDB Atlas)**: 
  - Create account at https://www.mongodb.com/cloud/atlas
  - Get connection string
  - Update MONGODB_URI in `.env`

### 3. Get Stripe API Keys
1. Sign up at https://stripe.com
2. Go to Dashboard > API keys
3. Copy your test keys
4. Update STRIPE_SECRET_KEY and STRIPE_PUBLISHABLE_KEY in `.env`
5. Also update STRIPE_PUBLISHABLE_KEY in `public/js/main.js` (search for 'pk_test_')

### 4. Start Server
```bash
npm start
```

Open http://localhost:5000 in your browser!

## 🧪 Testing Workflow

### Step 1: Register & Login
- Click "Login / Register"
- Create a new account
- Login with your credentials

### Step 2: Subscribe to a Plan
- Click "Pricing"
- Choose a plan (Starter = $29/mo)
- Click "Subscribe"
- Use test card: **4242 4242 4242 4242**
- Expiry: any future date (e.g., 12/25)
- CVC: any 3 digits (e.g., 123)

### Step 3: Use the Tool
- Go to Dashboard
- Click "Use Text Analysis Tool"
- Paste some text
- Click "Analyze Text"
- See results!

## 📋 What's Included

✅ Complete backend with Express, MongoDB, Stripe
✅ User authentication with JWT
✅ Subscription management
✅ Payment processing
✅ Usage tracking & plan limits
✅ Responsive frontend
✅ Text analysis example tool
✅ Dashboard with statistics

## 🎯 Key Files

| File | Purpose |
|------|---------|
| `src/server.js` | Express server setup |
| `src/routes/auth.js` | Login/Register endpoints |
| `src/routes/payment.js` | Stripe integration |
| `src/routes/api.js` | Premium tools (Text Analysis) |
| `src/models/User.js` | User schema |
| `public/index.html` | Frontend UI |
| `public/js/main.js` | Frontend logic |

## 💡 Pro Tips

1. **Change JWT Secret**: Update `JWT_SECRET` in `.env` for production
2. **Add More Tools**: Duplicate `analyze-text` endpoint in `src/routes/api.js`
3. **Custom Plans**: Edit pricing in `src/routes/payment.js`
4. **Branding**: Update colors in `public/css/style.css`
5. **Email Notifications**: Add nodemailer for transactional emails

## 🔗 Useful Links

- **Stripe Dashboard**: https://dashboard.stripe.com
- **MongoDB Atlas**: https://www.mongodb.com/cloud/atlas
- **Postman** (API testing): https://www.postman.com/
- **Stripe Docs**: https://stripe.com/docs
- **Express Docs**: https://expressjs.com/

## ❓ Common Issues

**Port 5000 already in use?**
```bash
# Change PORT in .env
PORT=3000
```

**MongoDB connection fails?**
```bash
# Make sure mongod is running
mongod

# Or update MONGODB_URI to use Atlas
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/dbname
```

**Stripe payment fails?**
- Verify API keys are in `.env`
- Check Stripe Dashboard for webhook logs
- Use test cards (4242...)

## 🚀 Next Steps

1. ✅ Get it running locally
2. Deploy to Heroku/Vercel/Railway
3. Set up custom domain
4. Add email notifications
5. Implement custom analytics
6. Scale with more premium tools

## 📞 Support

Check README.md for detailed documentation and API endpoints!

Happy coding! 🎉
