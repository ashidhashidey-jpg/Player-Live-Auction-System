const otpEmailTemplate = ({ name, otp, expiresInMinutes }) => ({
  subject: 'Verify your email — Player Live Auction System',
  html: `
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 8px;">
      <h2 style="color: #1e293b;">Verify your email</h2>
      <p>Hi ${name},</p>
      <p>Use the code below to verify your email address. It expires in ${expiresInMinutes} minutes.</p>
      <div style="font-size: 32px; font-weight: bold; letter-spacing: 8px; text-align: center; padding: 16px; background: #f1f5f9; border-radius: 6px; margin: 16px 0;">${otp}</div>
      <p>If you did not create this account, you can safely ignore this email.</p>
      <p style="color: #64748b; font-size: 12px;">Player Live Auction System</p>
    </div>
  `,
  text: `Hi ${name}, your verification code is ${otp}. It expires in ${expiresInMinutes} minutes.`,
});

const passwordResetEmailTemplate = ({ name, resetUrl, expiresInMinutes }) => ({
  subject: 'Reset your password — Player Live Auction System',
  html: `
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 8px;">
      <h2 style="color: #1e293b;">Reset your password</h2>
      <p>Hi ${name},</p>
      <p>We received a request to reset your password. This link expires in ${expiresInMinutes} minutes.</p>
      <p style="text-align: center; margin: 24px 0;">
        <a href="${resetUrl}" style="background: #4f46e5; color: #fff; padding: 12px 24px; border-radius: 6px; text-decoration: none; display: inline-block;">Reset Password</a>
      </p>
      <p>If the button doesn't work, copy and paste this URL into your browser:</p>
      <p style="word-break: break-all; color: #4f46e5;">${resetUrl}</p>
      <p>If you did not request this, you can safely ignore this email — your password will remain unchanged.</p>
      <p style="color: #64748b; font-size: 12px;">Player Live Auction System</p>
    </div>
  `,
  text: `Hi ${name}, reset your password using this link (expires in ${expiresInMinutes} minutes): ${resetUrl}`,
});

const welcomeEmailTemplate = ({ name }) => ({
  subject: 'Welcome to Player Live Auction System 🎉',
  html: `
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 8px;">
      <h2 style="color: #1e293b;">Welcome, ${name}!</h2>
      <p>Your account is verified and ready to go. Here's what you can do next:</p>
      <ul style="color: #334155; line-height: 1.8;">
        <li>Complete your player profile with your photo and stats</li>
        <li>Browse upcoming tournaments and register</li>
        <li>Track your auction results in real time</li>
      </ul>
      <p>We're glad to have you here.</p>
      <p style="color: #64748b; font-size: 12px;">Player Live Auction System</p>
    </div>
  `,
  text: `Welcome, ${name}! Your account is verified and ready to go.`,
});

module.exports = { otpEmailTemplate, passwordResetEmailTemplate, welcomeEmailTemplate };
