const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USERNAME,
    pass: process.env.EMAIL_PASSWORD,
  },
});

exports.sendVerificationEmail = async (email, token, name) => {
  try {
    const verificationUrl = `${
      process.env.FRONTEND_URL || "http://localhost:4000"
    }/verify-email?token=${token}`;

    const mailOptions = {
      from: `"THEHOOD" <${process.env.EMAIL_USERNAME}>`,
      to: email,
      subject: "Xác thực email đăng ký tài khoản",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e9e9e9;">
          <h2 style="text-align: center; color: #333;">Xác Thực Email</h2>
          <p>Xin chào ${name},</p>
          <p>Cảm ơn bạn đã đăng ký tài khoản tại Nome Store. Để hoàn tất quá trình đăng ký, vui lòng xác thực email của bạn bằng cách nhấp vào nút bên dưới:</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${verificationUrl}" style="background-color: #000; color: #fff; padding: 12px 24px; text-decoration: none; border-radius: 4px;">
              Xác Thực Email
            </a>
          </div>
          <p>Hoặc bạn có thể sao chép và dán liên kết sau vào trình duyệt:</p>
          <p style="word-wrap: break-word; background-color: #f5f5f5; padding: 10px; border-radius: 4px;">${verificationUrl}</p>
          <p><strong>Quan trọng: Liên kết này sẽ hết hạn sau 5 phút. Nếu bạn không xác thực trong thời gian quy định, bạn sẽ cần đăng ký lại.</strong></p>
          <p>Nếu bạn không thực hiện yêu cầu này, bạn có thể bỏ qua email này.</p>
          <p>Trân trọng,<br>Nome Store Team</p>
        </div>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log("Email sent: %s", info.messageId);
    return true;
  } catch (error) {
    console.error("Error sending email:", error);
    return false;
  }
};

exports.sendPasswordResetEmail = async (email, token, name) => {
  try {
    const resetUrl = `${
      process.env.FRONTEND_URL || "http://localhost:4000"
    }/reset-password?token=${token}`;

    const mailOptions = {
      from: `"THEHOOD" <${process.env.EMAIL_USERNAME}>`,
      to: email,
      subject: "Đặt lại mật khẩu",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e9e9e9;">
          <h2 style="text-align: center; color: #333;">Đặt Lại Mật Khẩu</h2>
          <p>Xin chào ${name},</p>
          <p>Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản THEHOOD của bạn. Vui lòng nhấp vào nút bên dưới để đặt lại mật khẩu:</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetUrl}" style="background-color: #000; color: #fff; padding: 12px 24px; text-decoration: none; border-radius: 4px;">
              Đặt Lại Mật Khẩu
            </a>
          </div>
          <p>Hoặc bạn có thể sao chép và dán liên kết sau vào trình duyệt:</p>
          <p style="word-wrap: break-word; background-color: #f5f5f5; padding: 10px; border-radius: 4px;">${resetUrl}</p>
          <p><strong>Lưu ý: Link này sẽ hết hạn sau 5 phút.</strong></p>
          <p>Nếu bạn không yêu cầu đặt lại mật khẩu, bạn có thể bỏ qua email này.</p>
          <p>Trân trọng,<br>THEHOOD Team</p>
        </div>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log("Password reset email sent: %s", info.messageId);
    return true;
  } catch (error) {
    console.error("Error sending password reset email:", error);
    throw error;
  }
};
