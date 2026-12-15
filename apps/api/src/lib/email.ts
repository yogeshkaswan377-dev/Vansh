import nodemailer from "nodemailer";
import { env } from "../env.js";
import { logger } from "./logger.js";

const transporter = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: env.SMTP_PORT,
  secure: env.SMTP_PORT === 465,
  auth: {
    user: env.SMTP_USER,
    pass: env.SMTP_PASS,
  },
});

export interface SendEmailArgs {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail({ to, subject, html }: SendEmailArgs): Promise<void> {
  if (env.NODE_ENV === "test") {
    logger.info({ to, subject, html }, "🧪 Mock email (test mode)");
    return;
  }

  try {
    await transporter.sendMail({
      from: env.EMAIL_FROM,
      to,
      subject,
      html,
    });
    logger.info({ to, subject }, "📧 Email sent");
  } catch (err) {
    logger.error({ err, to, subject }, "❌ Email send failed");
    throw err;
  }
}