const express = require('express');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY || 'sk_test_your_key');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Subscription = require('../models/Subscription');
const Payment = require('../models/Payment');

const router = express.Router();

// Pricing plans
const plans = {
  starter: { name: 'Starter', price: 2999, billingCycle: 'monthly', features: 10 },
  pro: { name: 'Pro', price: 7999, billingCycle: 'monthly', features: 100 },
  enterprise: { name: 'Enterprise', price: 19999, billingCycle: 'monthly', features: 'unlimited' }
};

// Get pricing plans
router.get('/plans', (req, res) => {
  res.json(plans);
});

// Create Stripe customer and subscription
router.post('/subscribe', async (req, res) => {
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

    const { planId, paymentMethodId } = req.body;

    if (!plans[planId]) {
      return res.status(400).json({ error: 'Invalid plan' });
    }

    // Create or get Stripe customer
    let stripeCustomerId = user.stripeCustomerId;
    if (!stripeCustomerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        name: user.name
      });
      stripeCustomerId = customer.id;
      user.stripeCustomerId = stripeCustomerId;
      await user.save();
    }

    // Create subscription
    const subscription = await stripe.subscriptions.create({
      customer: stripeCustomerId,
      items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: plans[planId].name,
              description: `${plans[planId].features} API calls per month`
            },
            unit_amount: plans[planId].price,
            recurring: {
              interval: 'month',
              interval_count: 1
            }
          },
          quantity: 1
        }
      ],
      payment_method: paymentMethodId,
      expand: ['latest_invoice.payment_intent']
    });

    // Save subscription to database
    const dbSubscription = new Subscription({
      userId: user._id,
      stripeSubscriptionId: subscription.id,
      plan: planId,
      status: subscription.status,
      amount: plans[planId].price,
      billingCycle: 'monthly',
      currentPeriodStart: new Date(subscription.current_period_start * 1000),
      currentPeriodEnd: new Date(subscription.current_period_end * 1000)
    });
    await dbSubscription.save();

    // Update user
    user.plan = planId;
    user.subscription = dbSubscription._id;
    await user.save();

    res.json({
      message: 'Subscription created successfully',
      subscription: {
        id: subscription.id,
        status: subscription.status,
        plan: planId
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create one-time payment intent
router.post('/payment-intent', async (req, res) => {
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

    const { amount, description } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ error: 'Invalid amount' });
    }

    // Create or get Stripe customer
    let stripeCustomerId = user.stripeCustomerId;
    if (!stripeCustomerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        name: user.name
      });
      stripeCustomerId = customer.id;
      user.stripeCustomerId = stripeCustomerId;
      await user.save();
    }

    // Create payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: amount,
      currency: 'usd',
      customer: stripeCustomerId,
      description: description || 'Tool usage payment'
    });

    // Record payment in database
    const payment = new Payment({
      userId: user._id,
      stripePaymentId: paymentIntent.id,
      amount: amount,
      type: 'one-time',
      status: 'pending',
      description: description
    });
    await payment.save();

    res.json({
      clientSecret: paymentIntent.client_secret,
      paymentId: paymentIntent.id
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Webhook for Stripe events
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  try {
    const event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);

    if (event.type === 'payment_intent.succeeded') {
      const paymentIntent = event.data.object;
      
      // Update payment status
      await Payment.findOneAndUpdate(
        { stripePaymentId: paymentIntent.id },
        { status: 'succeeded' }
      );
    }

    if (event.type === 'customer.subscription.updated') {
      const subscription = event.data.object;
      
      // Update subscription status
      await Subscription.findOneAndUpdate(
        { stripeSubscriptionId: subscription.id },
        { status: subscription.status }
      );
    }

    res.json({ received: true });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;
