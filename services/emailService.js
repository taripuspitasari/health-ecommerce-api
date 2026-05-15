import nodemailer from "nodemailer";

class EmailService {
  constructor() {
    // create transporter
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port: process.env.SMTP_PORT || 587,
      secure: false, // true for 465, false for other ports
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  async sendPaymentConfirmation(order) {
    try {
      const mailOptions = {
        from: '"Health E-Commerce" <noreply@healthshop.com>',
        to: order.customerEmail,
        subject: `Payment Confirmerd - Order #${order.orderId}`,
        html: `
        <h2>Terimakasih atas pembayaran anda!</h2>
        <p>Order ID: <strong>${order.orderId}</strong></p>
        <p>Total: <strong>Rp ${order.amount.toLocaleString("id-ID")}</strong></p>
        <p>Status: <strong>Paid</strong></p>
        <p>Pesanan Anda sedang diproses dan akan segera dikirim.</p>
        `,
      };

      await this.transporter.sendMail(mailOptions);
      console.log("Email sent: ", order.customerEmail);
      return {success: true};
    } catch (error) {
      console.error("Email Error:", error.message);
      return {success: false, error: error.message};
    }
  }
}

export default new EmailService();
