const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Subscription = require('../models/Subscription');
const Payment = require('../models/Payment');

const router = express.Router();

// Get user dashboard data
router.get('/', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const subscription = await Subscription.findById(user.subscription);
    const payments = await Payment.find({ userId: user._id }).sort({ createdAt: -1 });

    res.json({
      user: {
        name: user.name,
        email: user.email,
        plan: user.plan,
        usageCount: user.usageCount,
        createdAt: user.createdAt
      },
      subscription: subscription ? {
        plan: subscription.plan,
        status: subscription.status,
        currentPeriodEnd: subscription.currentPeriodEnd,
        amount: subscription.amount
      } : null,
      recentPayments: payments.slice(0, 5)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get usage statistics
router.get('/usage', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const planLimits = {
      free: 0,
      starter: 10,
      pro: 100,
      enterprise: 'unlimited'
    };

    const limit = planLimits[user.plan];
    const usage = user.usageCount;
    const percentageUsed = limit === 'unlimited' ? 0 : (usage / limit * 100).toFixed(2);

    res.json({
      plan: user.plan,
      usage,
      limit: limit === 'unlimited' ? 'Unlimited' : limit,
      percentageUsed: limit === 'unlimited' ? 'N/A' : percentageUsed + '%',
      resetDate: 'Monthly'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Cancel subscription
router.post('/cancel-subscription', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const subscription = await Subscription.findById(user.subscription);
    if (!subscription) {
      return res.status(400).json({ error: 'No active subscription' });
    }

    // Update subscription status
    subscription.status = 'canceled';
    subscription.canceledAt = new Date();
    await subscription.save();

    // Downgrade user plan
    user.plan = 'free';
    user.subscription = null;
    await user.save();

    res.json({ message: 'Subscription canceled successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
