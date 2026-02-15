const nodemailer = require('nodemailer');

class EmailService {
    constructor() {
        // Check if credentials exist
        if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
            console.warn('⚠️  Email credentials not configured. OTPs will be logged to console only.');
            this.transporter = null;
            return;
        }

        this.transporter = nodemailer.createTransport({
            host: process.env.EMAIL_HOST || 'smtp.gmail.com',
            port: parseInt(process.env.EMAIL_PORT) || 587,
            secure: process.env.EMAIL_SECURE === 'true',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            },
            tls: {
                rejectUnauthorized: false // Allow self-signed certs in dev
            }
        });

        // Verify connection on startup
        this.verifyConnection();
    }

    async verifyConnection() {
        try {
            await this.transporter.verify();
            console.log('✅ Email service connected');
        } catch (error) {
            console.error('❌ Email service failed:', error.message);
            this.transporter = null;
        }
    }

    async sendOTP(email, otp, type) {
        // Always log to console for development
        console.log(`[DEV MODE] OTP for ${email}: ${otp}`);

        // If no transporter, just return true (dev mode)
        if (!this.transporter) {
            return true;
        }

        const subject = type === 'registration' 
            ? 'Verify Your Kawai Store Account' 
            : 'Your Login OTP';

        const html = `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
                <h2 style="color: #ff6b6b; text-align: center;">🎌 Kawai Store Nepal</h2>
                <p style="font-size: 16px; color: #333;">Your OTP code is:</p>
                <h1 style="color: #4ecdc4; font-size: 36px; letter-spacing: 8px; text-align: center; padding: 20px; background: #f8f9fa; border-radius: 8px; margin: 20px 0;">${otp}</h1>
                <p style="color: #666; text-align: center;">This code will expire in <strong>5 minutes</strong>.</p>
                <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
                <p style="font-size: 12px; color: #999; text-align: center;">
                    If you didn't request this, please ignore this email.<br>
                    Do not share this code with anyone.
                </p>
            </div>
        `;

        try {
            const info = await this.transporter.sendMail({
                from: `"Kawai Store" <${process.env.EMAIL_USER}>`,
                to: email,
                subject: subject,
                html: html,
                text: `Your Kawai Store OTP is: ${otp}. Valid for 5 minutes.`
            });
            
            console.log('📧 Email sent:', info.messageId);
            return true;
        } catch (error) {
            console.error('❌ Email sending failed:', error.message);
            // Return true so OTP flow continues in dev mode
            return true;
        }
    }
}

module.exports = new EmailService();