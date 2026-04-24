import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  pool: true,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});





// Verify connection configuration
transporter.verify(function (error, success) {
  if (error) {
    console.error('❌ SMTP Connection Error:', error);
  } else {
    console.log('✅ SMTP Server is ready to take our messages');
  }
});

export type OTPType = 'signup' | 'login' | 'reset';

export async function sendOTP(to: string, otp: string, type: OTPType = 'signup'): Promise<void> {
  console.log(`[DEV] ${type.toUpperCase()} OTP for ${to}: ${otp}`);
  
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.warn('⚠️ SMTP credentials missing. OTP only logged to console.');
    return;
  }

  const subjectMap = {
    signup: `🔐 Welcome! Your Signup Code: ${otp}`,
    login: `🔐 Login Verification Code: ${otp}`,
    reset: `🔐 Password Reset Code: ${otp}`,
  };

  const titleMap = {
    signup: 'Create Your Account',
    login: 'Secure Login',
    reset: 'Password Reset',
  };

  const mailOptions = {
    from: process.env.SMTP_USER,
    to,
    subject: subjectMap[type],
    text: `Your ${titleMap[type]} code is ${otp}. It will expire in 5 minutes.`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px;">
        <h2 style="color: #0f172a;">${titleMap[type]}</h2>
        <p style="color: #475569; font-size: 16px;">Hello,</p>
        <p style="color: #475569; font-size: 16px;">Use the following code to complete your <b>${type}</b> process. This code is valid for <b>5 minutes</b>.</p>
        <div style="background: #f8fafc; padding: 20px; text-align: center; border-radius: 8px; margin: 24px 0;">
          <span style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #2563eb;">${otp}</span>
        </div>
        <p style="color: #64748b; font-size: 14px;">If you didn't request this code, please ignore this email.</p>
        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 24px 0;">
        <p style="color: #94a3b8; font-size: 12px;">&copy; 2024 TransparentChain Voting System. Secure. Immutable. Transparent.</p>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`📧 ${type.toUpperCase()} OTP sent to ${to}`);
  } catch (err) {
    console.error(`❌ Failed to send ${type} email to ${to}:`, err);
  }
}

