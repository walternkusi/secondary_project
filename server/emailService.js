import nodemailer from 'nodemailer';

// Email configuration
// NOTE: For production, use environment variables
// IMPORTANT: Use Gmail App Password, not your regular password!
// Get it from: https://myaccount.google.com/security → App passwords
const EMAIL_CONFIG = {
  service: 'gmail', // or 'outlook', 'yahoo', etc.
  auth: {
    user: process.env.EMAIL_USER || 'umusarerw@gmail.com', // ← Your Gmail address
    pass: process.env.EMAIL_PASS || 'asqxoidcdnmferhp'  // ← App Password (no spaces)
  }
};
// Create transporter
let transporter = null;

function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport(EMAIL_CONFIG);
  }
  return transporter;
}

// Email templates
function getDriverActivationEmailHTML({ name, email, activationCode }) {
  
  return `
<!DOCTYPE html>
<html>
<head>
  <style>
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
    }
    .header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 30px;
      text-align: center;
      border-radius: 10px 10px 0 0;
    }
    .header h1 {
      margin: 0;
      font-size: 28px;
    }
    .content {
      background: #f8f9fa;
      padding: 30px;
      border-radius: 0 0 10px 10px;
    }
    .welcome-box {
      background: white;
      padding: 25px;
      border-radius: 8px;
      margin: 20px 0;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    .cta-button {
      display: inline-block;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 15px 40px;
      text-decoration: none;
      border-radius: 8px;
      font-weight: bold;
      margin: 20px 0;
      text-align: center;
    }
    .features {
      background: white;
      padding: 20px;
      border-radius: 8px;
      margin: 20px 0;
    }
    .feature-item {
      padding: 10px 0;
      border-bottom: 1px solid #e2e8f0;
    }
    .feature-item:last-child {
      border-bottom: none;
    }
    .footer {
      text-align: center;
      padding: 20px;
      color: #666;
      font-size: 14px;
    }
    .credentials {
      background: #fff3cd;
      border: 2px solid #ffc107;
      padding: 15px;
      border-radius: 8px;
      margin: 15px 0;
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>🚗 Welcome to UMUSARE!</h1>
    <p style="margin: 10px 0 0 0; font-size: 18px;">You're Now an Official Driver</p>
  </div>
  
  <div class="content">
    <div class="welcome-box">
      <h2 style="color: #667eea; margin-top: 0;">Hello ${name}! 👋</h2>
      <p style="font-size: 16px;">
        Congratulations! You have been successfully added to the UMUSARE driver network. 
        We're excited to have you join our community of professional drivers.
      </p>
    </div>

    <div class="credentials">
      <h3 style="margin-top: 0; color: #856404;">🔐 Your Activation Code</h3>
      <p style="margin: 5px 0;"><strong>Email:</strong> ${email}</p>
      <div style="background: white; padding: 20px; border-radius: 8px; text-align: center; margin: 15px 0;">
        <p style="margin: 0 0 10px 0; color: #666; font-size: 14px;">Your 6-Digit Activation Code:</p>
        <h1 style="margin: 0; color: #667eea; font-size: 48px; letter-spacing: 8px; font-family: 'Courier New', monospace;">
          ${activationCode}
        </h1>
      </div>
      <p style="margin: 10px 0 0 0; font-size: 14px; color: #856404;">
        ⚠️ This code expires in 7 days. Use it to activate your account and set your password.
      </p>
    </div>

    <div style="text-align: center;">
      <a href="http://localhost:5173/driver-activation" class="cta-button">
        🚀 Activate Your Account
      </a>
    </div>

    <div class="features">
      <h3 style="color: #667eea; margin-top: 0;">What You Can Do:</h3>
      
      <div class="feature-item">
        <strong>📊 Driver Dashboard</strong>
        <p style="margin: 5px 0 0 0; color: #666;">
          View your profile, manage rides, and track your earnings
        </p>
      </div>
      
      <div class="feature-item">
        <strong>💬 Driver Community Chat</strong>
        <p style="margin: 5px 0 0 0; color: #666;">
          Connect with other UMUSARE drivers, share tips, and stay updated
        </p>
      </div>
      
      <div class="feature-item">
        <strong>🚦 Accept Ride Requests</strong>
        <p style="margin: 5px 0 0 0; color: #666;">
          Start accepting and completing rides to earn money
        </p>
      </div>
      
      <div class="feature-item">
        <strong>⭐ Build Your Rating</strong>
        <p style="margin: 5px 0 0 0; color: #666;">
          Provide excellent service and build your reputation
        </p>
      </div>
    </div>

    <div style="background: #e7f3ff; padding: 15px; border-radius: 8px; margin: 20px 0;">
      <h4 style="margin-top: 0; color: #0066cc;">🎯 Next Steps:</h4>
      <ol style="margin: 10px 0; padding-left: 20px;">
        <li>Click the "Activate Your Account" button above</li>
        <li>Enter your email and the 6-digit activation code</li>
        <li>Create your own secure password</li>
        <li>Login to your driver dashboard</li>
        <li>Complete your driver profile</li>
        <li>Join the driver community chat</li>
        <li>Start accepting rides!</li>
      </ol>
    </div>

    <div style="background: white; padding: 15px; border-radius: 8px; border-left: 4px solid #667eea;">
      <p style="margin: 0; font-size: 14px;">
        <strong>Need Help?</strong><br>
        Contact our support team at <a href="mailto:support@umusare.rw">support@umusare.rw</a>
        or call us at +250 788 000 000
      </p>
    </div>
  </div>

  <div class="footer">
    <p>
      <strong>UMUSARE</strong> - Safe Rides, Trusted Drivers<br>
      Kigali, Rwanda<br>
      <a href="https://umusare.rw">www.umusare.rw</a>
    </p>
    <p style="font-size: 12px; color: #999;">
      This email was sent to ${email}. If you did not expect this email, please contact us immediately.
    </p>
  </div>
</body>
</html>
  `;
}

// Send driver activation email
export async function sendDriverActivationEmail(driverData) {
  try {
    const { name, email, activationCode } = driverData;
    
    const emailHTML = getDriverActivationEmailHTML({
      name,
      email,
      activationCode
    });

    const mailOptions = {
      from: `"UMUSARE Driver Network" <${EMAIL_CONFIG.auth.user}>`,
      to: email,
      subject: '🚗 Welcome to UMUSARE - Activate Your Driver Account!',
      html: emailHTML,
      text: `
Welcome to UMUSARE, ${name}!

You have been successfully added as a driver to the UMUSARE platform.

Your Activation Code: ${activationCode}

This code expires in 7 days.

Next Steps:
1. Visit: http://localhost:5173/driver-activation
2. Enter your email and activation code
3. Create your own secure password
4. Login to your driver dashboard

What you can do:
- View your driver dashboard
- Join the driver community chat
- Accept and complete ride requests
- Build your rating and reputation

Need help? Contact us at support@umusare.rw

Best regards,
UMUSARE Team
      `
    };

    const transport = getTransporter();
    const info = await transport.sendMail(mailOptions);
    
    console.log('✅ Driver activation email sent:', info.messageId);
    return {
      success: true,
      messageId: info.messageId,
      message: 'Activation email sent successfully'
    };
  } catch (error) {
    console.error('❌ Error sending driver activation email:', error);
    return {
      success: false,
      error: error.message,
      message: 'Failed to send activation email'
    };
  }
}

// Send admin announcement to all drivers
export async function sendDriverAnnouncement(announcement) {
  try {
    const { subject, message, driverEmails } = announcement;
    
    const emailHTML = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
    }
    .header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 20px;
      text-align: center;
      border-radius: 10px 10px 0 0;
    }
    .content {
      background: #f8f9fa;
      padding: 30px;
      border-radius: 0 0 10px 10px;
    }
    .message-box {
      background: white;
      padding: 20px;
      border-radius: 8px;
      margin: 20px 0;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
  </style>
</head>
<body>
  <div class="header">
    <h2 style="margin: 0;">📢 UMUSARE Announcement</h2>
  </div>
  <div class="content">
    <div class="message-box">
      <h3 style="color: #667eea;">${subject}</h3>
      <p>${message}</p>
    </div>
    <p style="text-align: center; color: #666; font-size: 14px;">
      UMUSARE Driver Network
    </p>
  </div>
</body>
</html>
    `;

    const transport = getTransporter();
    const promises = driverEmails.map(email => 
      transport.sendMail({
        from: `"UMUSARE Admin" <${EMAIL_CONFIG.auth.user}>`,
        to: email,
        subject: `📢 ${subject}`,
        html: emailHTML,
        text: `${subject}\n\n${message}\n\nUMUSARE Driver Network`
      })
    );

    await Promise.all(promises);
    
    console.log(`✅ Announcement sent to ${driverEmails.length} drivers`);
    return {
      success: true,
      message: `Announcement sent to ${driverEmails.length} drivers`
    };
  } catch (error) {
    console.error('❌ Error sending announcement:', error);
    return {
      success: false,
      error: error.message,
      message: 'Failed to send announcement'
    };
  }
}

// Test email configuration
export async function testEmailConfiguration() {
  try {
    const transport = getTransporter();
    await transport.verify();
    console.log('✅ Email service is ready');
    return { success: true, message: 'Email service is configured correctly' };
  } catch (error) {
    console.error('❌ Email service error:', error.message);
    return { success: false, error: error.message };
  }
}
