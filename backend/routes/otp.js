const express = require('express');
const router = express.Router();

const otpStore = new Map();

function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

router.post('/send', async (req, res) => {
  const { contact, method } = req.body;

  try {
    const otp = generateOTP();
    const expiresAt = Date.now() + 5 * 60 * 1000;

    otpStore.set(contact, {
      otp,
      method,
      expiresAt,
      attempts: 0
    });

    console.log(`OTP for ${contact} (${method}): ${otp}`);

    res.json({ 
      success: true,
      message: `OTP sent to your ${method}`,
      otp: otp
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.post('/verify', async (req, res) => {
  const { contact, otp, method } = req.body;

  try {
    const storedData = otpStore.get(contact);

    if (!storedData) {
      return res.status(400).json({ error: 'No OTP found for this contact' });
    }

    if (Date.now() > storedData.expiresAt) {
      otpStore.delete(contact);
      return res.status(400).json({ error: 'OTP has expired' });
    }

    if (storedData.attempts >= 5) {
      otpStore.delete(contact);
      return res.status(400).json({ 
        error: 'Too many attempts', 
        maxAttemptsReached: true,
        remainingAttempts: 0 
      });
    }

    if (storedData.otp !== otp) {
      storedData.attempts++;
      const remainingAttempts = 5 - storedData.attempts;
      otpStore.set(contact, storedData);
      return res.status(400).json({ 
        error: `Invalid OTP. ${remainingAttempts} attempts remaining.`, 
        invalidOtp: true,
        remainingAttempts: remainingAttempts
      });
    }

    otpStore.delete(contact);

    req.session.user = { contact, method };

    res.json({ 
      success: true,
      message: 'Successfully authenticated'
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

setInterval(() => {
  const now = Date.now();
  for (const [contact, data] of otpStore.entries()) {
    if (now > data.expiresAt) {
      otpStore.delete(contact);
    }
  }
}, 60000);

module.exports = router;