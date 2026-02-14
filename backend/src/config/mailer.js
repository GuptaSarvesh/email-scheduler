const nodemailer = require("nodemailer");

exports.createTransporter = (user) => {
  if (user.email_provider === "GMAIL") {
    return nodemailer.createTransport({
      service: "gmail",
      auth: { user: user.smtp_user, pass: user.smtp_pass },
    });
  }

  if (user.email_provider === "ZOHO") {
    return nodemailer.createTransport({
      host: "smtp.zoho.in",
      port: 587,
      secure: false,
      auth: { user: user.smtp_user, pass: user.smtp_pass },
    });
  }

  throw new Error("Email provider not configured");
};
