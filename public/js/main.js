const API_URL = 'http://localhost:5000/api';
let stripe = null;
let elements = null;
let cardElement = null;

// Initialize Stripe
async function initStripe() {
  const response = await fetch(`${API_URL}/payment/plans`);
  const plans = await response.json();
  
  stripe = Stripe('pk_test_your_publishable_key'); // Replace with your key
  elements = stripe.elements();
  cardElement = elements.create('card');
}

// Page Navigation
function showPage(pageName) {
  document.querySelectorAll('.page').forEach(page => page.style.display = 'none');
  const page = document.getElementById(pageName);
  if (page) page.style.display = 'block';
  
  if (pageName === 'auth') {
    document.getElementById('loginForm').style.display = 'block';
    document.getElementById('registerBox').style.display = 'none';
  }

  if (pageName === 'dashboard') {
    loadDashboard();
  }
}

// Auth Functions
async function handleLogin(event) {
  event.preventDefault();
  const form = event.target;
  const email = form.querySelector('input[type="email"]').value;
  const password = form.querySelector('input[type="password"]').value;

  try {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();
    if (response.ok) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      updateAuthUI();
      showPage('dashboard');
      form.reset();
    } else {
      alert('Login failed: ' + (data.error || 'Unknown error'));
    }
  } catch (error) {
    console.error('Login error:', error);
    alert('Login failed. Please try again.');
  }
}

async function handleRegister(event) {
  event.preventDefault();
  const form = event.target;
  const name = form.querySelector('input[type="text"]').value;
  const email = form.querySelector('input[type="email"]').value;
  const password = form.querySelector('input[type="password"]').value;

  try {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    });

    const data = await response.json();
    if (response.ok) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      updateAuthUI();
      showPage('dashboard');
      form.reset();
    } else {
      alert('Registration failed: ' + (data.errors ? data.errors[0].msg : data.error));
    }
  } catch (error) {
    console.error('Registration error:', error);
    alert('Registration failed. Please try again.');
  }
}

function toggleAuthForm() {
  const loginBox = document.querySelector('.auth-box');
  const registerBox = document.getElementById('registerBox');
  if (loginBox.style.display !== 'none') {
    loginBox.style.display = 'none';
    registerBox.style.display = 'block';
  } else {
    loginBox.style.display = 'block';
    registerBox.style.display = 'none';
  }
}

function updateAuthUI() {
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  
  const authLink = document.getElementById('authLink');
  const dashboardLink = document.getElementById('dashboardLink');
  const logoutBtn = document.getElementById('logoutBtn');

  if (token) {
    authLink.style.display = 'none';
    dashboardLink.style.display = 'block';
    logoutBtn.style.display = 'block';
  } else {
    authLink.style.display = 'block';
    dashboardLink.style.display = 'none';
    logoutBtn.style.display = 'none';
  }
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  updateAuthUI();
  showPage('home');
}

// Dashboard Functions
async function showDashboard() {
  const token = localStorage.getItem('token');
  if (!token) {
    showPage('auth');
    return;
  }
  showPage('dashboard');
}

async function loadDashboard() {
  const token = localStorage.getItem('token');
  if (!token) {
    showPage('auth');
    return;
  }

  try {
    const response = await fetch(`${API_URL}/dashboard/`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });

    const data = await response.json();
    
    // Update plan display
    document.getElementById('planName').textContent = data.user.plan.toUpperCase();
    document.getElementById('userEmail').textContent = data.user.email;

    // Update usage
    const usageResponse = await fetch(`${API_URL}/dashboard/usage`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const usageData = await usageResponse.json();
    
    const limit = usageData.limit === 'Unlimited' ? 100 : usageData.limit;
    const percentage = Math.min((usageData.usage / limit) * 100, 100);
    document.getElementById('usageBar').style.width = percentage + '%';
    document.getElementById('usageText').textContent = `${usageData.usage} / ${usageData.limit} calls`;

  } catch (error) {
    console.error('Dashboard load error:', error);
  }
}

// Payment Functions
async function subscribeToPlan(planId) {
  const token = localStorage.getItem('token');
  if (!token) {
    showPage('auth');
    return;
  }

  // Show payment modal
  document.getElementById('planIdInput').value = planId;
  document.getElementById('paymentModal').style.display = 'flex';
  
  // Mount card element if not already done
  if (cardElement && !cardElement._mount) {
    cardElement.mount('#card-element');
  }
}

function closePaymentModal() {
  document.getElementById('paymentModal').style.display = 'none';
}

document.getElementById('paymentForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const token = localStorage.getItem('token');
  const planId = document.getElementById('planIdInput').value;

  try {
    // Create payment method
    const { paymentMethod, error } = await stripe.createPaymentMethod({
      type: 'card',
      card: cardElement
    });

    if (error) {
      alert('Payment failed: ' + error.message);
      return;
    }

    // Subscribe to plan
    const response = await fetch(`${API_URL}/payment/subscribe`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        planId: planId,
        paymentMethodId: paymentMethod.id
      })
    });

    const data = await response.json();
    if (response.ok) {
      alert('Subscription successful!');
      closePaymentModal();
      loadDashboard();
    } else {
      alert('Subscription failed: ' + (data.error || 'Unknown error'));
    }
  } catch (error) {
    console.error('Payment error:', error);
    alert('Payment failed. Please try again.');
  }
});

// Tool Functions
async function analyzeTool() {
  const token = localStorage.getItem('token');
  if (!token) {
    showPage('auth');
    return;
  }

  const text = document.getElementById('textInput').value;
  if (!text.trim()) {
    alert('Please enter some text to analyze');
    return;
  }

  try {
    const response = await fetch(`${API_URL}/tools/analyze-text`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ text })
    });

    const data = await response.json();
    if (response.ok) {
      // Display results
      document.getElementById('resultWordCount').textContent = data.analysis.wordCount;
      document.getElementById('resultCharCount').textContent = data.analysis.charCount;
      document.getElementById('resultSentences').textContent = data.analysis.sentences;
      document.getElementById('resultAvgWords').textContent = data.analysis.avgWordsPerSentence;
      document.getElementById('resultReadability').textContent = data.analysis.readabilityScore;
      document.getElementById('toolResult').style.display = 'block';
    } else {
      alert('Analysis failed: ' + (data.error || 'Unknown error'));
    }
  } catch (error) {
    console.error('Tool error:', error);
    alert('Analysis failed. Please try again.');
  }
}

// Initialize on load
window.addEventListener('DOMContentLoaded', () => {
  initStripe();
  updateAuthUI();
  showPage('home');
});
