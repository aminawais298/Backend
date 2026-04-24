import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.EMAIL_PORT || '587'),
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const FROM = process.env.EMAIL_FROM || 'Intellorium Business School <noreply@intellorium.com>';

export async function sendWelcomeEmail(email: string, firstName: string) {
  await transporter.sendMail({
    from: FROM,
    to: email,
    subject: 'Welcome to Intellorium Business School!',
    html: `
      <div style="font-family: Poppins, sans-serif; background: #0A0A0A; color: #fff; padding: 40px; border-radius: 12px;">
        <h1 style="color: #FF6B1A;">Welcome, ${firstName}!</h1>
        <p>You've taken the first step toward building your business.</p>
        <p>Your application has been received. Our team will review it within 2-3 business days.</p>
        <a href="${process.env.FRONTEND_URL}/dashboard" style="background: #FF6B1A; color: #fff; padding: 12px 24px; border-radius: 8px; text-decoration: none;">Go to Dashboard</a>
        <hr style="border-color: #333; margin: 30px 0;" />
        <p style="color: #FFD4A8; font-size: 14px;">Intellorium Business School — First Business School to Provide Practical Experience</p>
      </div>
    `,
  });
}

export async function sendApplicationStatusEmail(email: string, firstName: string, status: string) {
  const statusMessages: Record<string, string> = {
    APPROVED: 'Congratulations! Your application has been approved.',
    REJECTED: 'Unfortunately, your application was not selected for this cohort.',
    UNDER_REVIEW: 'Your application is now under review.',
  };

  await transporter.sendMail({
    from: FROM,
    to: email,
    subject: `Application Update — ${status}`,
    html: `
      <div style="font-family: Poppins, sans-serif; background: #0A0A0A; color: #fff; padding: 40px; border-radius: 12px;">
        <h2 style="color: #FF6B1A;">Application Update</h2>
        <p>Hi ${firstName},</p>
        <p>${statusMessages[status] || 'Your application status has been updated.'}</p>
        <a href="${process.env.FRONTEND_URL}/dashboard" style="background: #FF6B1A; color: #fff; padding: 12px 24px; border-radius: 8px; text-decoration: none;">View Dashboard</a>
      </div>
    `,
  });
}

export async function sendPaymentConfirmationEmail(email: string, firstName: string, amount: number) {
  await transporter.sendMail({
    from: FROM,
    to: email,
    subject: 'Payment Confirmed — Intellorium Business School',
    html: `
      <div style="font-family: Poppins, sans-serif; background: #0A0A0A; color: #fff; padding: 40px; border-radius: 12px;">
        <h2 style="color: #FF6B1A;">Payment Confirmed!</h2>
        <p>Hi ${firstName},</p>
        <p>Your payment of PKR ${amount.toLocaleString()} has been confirmed. Welcome to Intellorium!</p>
        <a href="${process.env.FRONTEND_URL}/dashboard" style="background: #FF6B1A; color: #fff; padding: 12px 24px; border-radius: 8px; text-decoration: none;">Start Learning</a>
      </div>
    `,
  });
}
