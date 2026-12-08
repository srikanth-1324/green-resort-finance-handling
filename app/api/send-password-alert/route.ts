import nodemailer from 'nodemailer'

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
})

export async function POST(request: Request) {
  try {
    const { email, emergencyEmail } = await request.json()

    if (!email) {
      return Response.json({ error: 'Email is required' }, { status: 400 })
    }

    const recipientEmail = emergencyEmail || email
    const resetLink = `${process.env.NEXT_PUBLIC_APP_URL}/auth/reset-password?email=${encodeURIComponent(email)}`

    const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      line-height: 1.6;
      color: #333;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 20px;
    }
    .container {
      max-width: 600px;
      margin: 0 auto;
      background: white;
      border-radius: 12px;
      box-shadow: 0 10px 40px rgba(0,0,0,0.1);
      overflow: hidden;
    }
    .header {
      background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
      color: white;
      padding: 30px;
      text-align: center;
    }
    .header h1 {
      margin: 0;
      font-size: 24px;
    }
    .content {
      padding: 30px;
    }
    .alert-box {
      background: #fef2f2;
      border-left: 4px solid #ef4444;
      padding: 15px;
      margin-bottom: 20px;
      border-radius: 6px;
    }
    .alert-box p {
      color: #991b1b;
      margin: 0;
      font-weight: 500;
    }
    .message {
      color: #666;
      margin-bottom: 20px;
      line-height: 1.8;
    }
    .cta-button {
      display: inline-block;
      background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%);
      color: white;
      padding: 12px 30px;
      border-radius: 6px;
      text-decoration: none;
      font-weight: 600;
      margin: 20px 0;
      text-align: center;
    }
    .link {
      word-break: break-all;
      color: #0ea5e9;
      font-size: 12px;
      margin-top: 10px;
    }
    .footer {
      background: #f9fafb;
      padding: 20px;
      text-align: center;
      font-size: 12px;
      color: #666;
      border-top: 1px solid #e5e7eb;
    }
    .security-tips {
      background: #f0fdf4;
      border: 1px solid #22c55e;
      padding: 15px;
      border-radius: 6px;
      margin: 20px 0;
      font-size: 14px;
      color: #15803d;
    }
    .security-tips h3 {
      margin-top: 0;
      color: #16a34a;
    }
    .security-tips ul {
      margin: 10px 0;
      padding-left: 20px;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🔐 Security Alert</h1>
      <p>Incorrect Password Attempt</p>
    </div>

    <div class="content">
      <div class="alert-box">
        <p>⚠️ An incorrect password was used to attempt changing your account password.</p>
      </div>

      <div class="message">
        <p>Hi,</p>
        <p>Someone attempted to change the password for your CashFlow Pro account using an incorrect password. This could be you, or it could indicate an unauthorized access attempt.</p>
        
        <p><strong>If this was you:</strong> Click the link below to safely change your password.</p>
        
        <p><strong>If this was NOT you:</strong> Your account is secure because an incorrect password was used. We recommend changing your password immediately using the link below.</p>
      </div>

      <div style="text-align: center;">
        <a href="${resetLink}" class="cta-button">
          🔑 Change Password Now
        </a>
        <div class="link">
          Or copy this link: <br>${resetLink}
        </div>
      </div>

      <div class="security-tips">
        <h3>🛡️ Security Tips</h3>
        <ul>
          <li>Never share your password with anyone</li>
          <li>Use a strong, unique password (8+ characters, mix of letters and numbers)</li>
          <li>Change your password immediately if you don't recognize this activity</li>
          <li>Keep your recovery email updated</li>
        </ul>
      </div>

      <div class="message" style="color: #999; font-size: 13px; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
        <p>This link will expire in 24 hours.</p>
        <p>If you didn't attempt to change your password, please secure your account by changing your password using the link above.</p>
      </div>
    </div>

    <div class="footer">
      <p>This is an automated security email from CashFlow Pro.</p>
      <p>© 2024 CashFlow Pro. All rights reserved.</p>
    </div>
  </div>
</body>
</html>
    `

    const mailOptions = {
      from: process.env.SMTP_FROM,
      to: recipientEmail,
      subject: '🔐 Security Alert - CashFlow Pro: Incorrect Password Attempt',
      html: htmlContent,
    }

    await transporter.sendMail(mailOptions)

    return Response.json(
      { message: 'Security alert email sent successfully' },
      { status: 200 }
    )
  } catch (error) {
    console.error('Send email error:', error)
    return Response.json(
      { error: 'Failed to send email' },
      { status: 500 }
    )
  }
}
