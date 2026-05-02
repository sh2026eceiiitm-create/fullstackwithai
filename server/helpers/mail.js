const nodemailer = require('nodemailer');

const sendResetEmail = async (email, resetUrl) => {
  // Console logging the link makes it easy to test locally even without real email credentials
  console.log('--------------------------------------------------');
  console.log(`PASSWORD RESET REQUESTED FOR: ${email}`);
  console.log(`RESET LINK: ${resetUrl}`);
  console.log('--------------------------------------------------');

  // Try to send real email if credentials exist
  if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    try {
      const transporter = nodemailer.createTransport({
        host: 'smtp.gmail.com',
        port: 465,
        secure: true,
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS
        }
      });

      const mailOptions = {
        from: `"LUXE Support" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: 'Password Reset Request',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eaeaea; border-radius: 10px;">
            <h2 style="color: #333;">Reset Your Password</h2>
            <p style="color: #555; font-size: 16px;">You are receiving this because you (or someone else) have requested the reset of the password for your account.</p>
            <p style="color: #555; font-size: 16px;">Please click on the button below to complete the process. This link is valid for 1 hour.</p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${resetUrl}" style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; font-weight: bold; font-size: 16px;">Reset Password</a>
            </div>
            <p style="color: #888; font-size: 14px;">If you did not request this, please ignore this email and your password will remain unchanged.</p>
          </div>
        `
      };

      await transporter.sendMail(mailOptions);
      console.log('Reset email sent successfully.');
      return true;
    } catch (error) {
      console.error('Error sending reset email:', error);
      return false;
    }
  } else {
    console.log('No EMAIL_USER or EMAIL_PASS found in .env. Falling back to console log only.');
    return true; // Return true because we successfully logged it to console
  }
};

module.exports = { sendResetEmail };
