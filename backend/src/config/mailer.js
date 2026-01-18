const nodemailer = require("nodemailer");

/**
 * Creates a nodemailer transporter using
 * the logged-in user's SMTP configuration
 */
const createTransporter = (user) => {
  if (!user) {
    throw new Error("User data is required to create mail transporter");
  }

  if (!user.email_provider || !user.smtp_user || !user.smtp_pass) {
    throw new Error("User email settings are not configured");
  }

  switch (user.email_provider) {
    case "GMAIL":
      return nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: user.smtp_user,
          pass: user.smtp_pass,
        },
      });

    case "ZOHO":
      return nodemailer.createTransport({
        host: "smtp.zoho.in",
        port: 587,
        secure: false,
        auth: {
          user: user.smtp_user,
          pass: user.smtp_pass,
        },
      });

    default:
      throw new Error(`Unsupported email provider: ${user.email_provider}`);
  }
};

module.exports = {
  createTransporter,
};
