const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

// Example niche tool: Text Analysis Tool
// This represents the valuable tool that charges fees

router.post('/analyze-text', async (req, res) => {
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

    const { text } = req.body;

    if (!text) {
      return res.status(400).json({ error: 'Text is required' });
    }

    // Check plan limits
    const planLimits = {
      free: 0,
      starter: 10,
      pro: 100,
      enterprise: Infinity
    };

    if (user.usageCount >= planLimits[user.plan] && user.plan !== 'free') {
      return res.status(402).json({ error: 'Usage limit exceeded. Upgrade your plan.' });
    }

    if (user.plan === 'free') {
      return res.status(402).json({ error: 'Please subscribe to a plan to use this tool' });
    }

    // Perform text analysis (example)
    const wordCount = text.split(' ').length;
    const charCount = text.length;
    const sentences = text.split(/[.!?]+/).filter(s => s.trim()).length;
    const avgWordsPerSentence = (wordCount / sentences).toFixed(2);

    // Update usage
    user.usageCount += 1;
    await user.save();

    res.json({
      analysis: {
        wordCount,
        charCount,
        sentences,
        avgWordsPerSentence,
        sentiment: 'neutral', // Placeholder
        readabilityScore: 65 // Placeholder
      },
      remainingUsage: planLimits[user.plan] - user.usageCount
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get tool features/documentation
router.get('/features', async (req, res) => {
  const tools = [
    {
      name: 'Text Analysis',
      description: 'Analyze text for word count, sentiment, readability score, and more',
      endpoint: '/analyze-text',
      requiresAuth: true
    },
    {
      name: 'Data Processing',
      description: 'Process and transform large datasets',
      endpoint: '/process-data',
      requiresAuth: true
    },
    {
      name: 'Content Generation',
      description: 'Generate content ideas and summaries',
      endpoint: '/generate-content',
      requiresAuth: true
    }
  ];

  res.json(tools);
});

module.exports = router;
