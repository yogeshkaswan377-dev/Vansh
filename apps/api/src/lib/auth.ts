import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import type { Db } from "mongodb";
import { env } from "../env.js";
import { sendEmail } from "./email.js";

export function createAuth(db: Db) {
  return betterAuth({
    appName: "Vansh",
    database: mongodbAdapter(db),
    baseURL: env.BETTER_AUTH_URL,
    trustedOrigins: [env.CLIENT_ORIGIN],

    emailVerification: {
      sendOnSignUp: true,
      sendVerificationEmail: async ({ user, url }) => {
        await sendEmail({
          to: user.email,
          subject: "Verify your Vansh account",
          html: `
            <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto;">
              <h2>Namaste ${user.name} 🙏</h2>
              <p>Vansh mein aapka swagat hai. Apna email verify karein:</p>
              <a href="${url}" style="display:inline-block;padding:12px 24px;background:#D97706;color:#fff;border-radius:8px;text-decoration:none;margin:16px 0;">
                Verify Account
              </a>
              <p style="color:#666;font-size:12px;">Yeh link 24 ghante mein expire ho jaayega.</p>
            </div>
          `,
        });
      },
    },

    emailAndPassword: {
      enabled: true,
      requireEmailVerification: true,
      sendResetPassword: async ({ user, url }) => {
        await sendEmail({
          to: user.email,
          subject: "Reset your Vansh password",
          html: `
            <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto;">
              <h2>Password Reset</h2>
              <p>Apna password reset karne ke liye niche click karein:</p>
              <a href="${url}" style="display:inline-block;padding:12px 24px;background:#D97706;color:#fff;border-radius:8px;text-decoration:none;margin:16px 0;">
                Reset Password
              </a>
              <p style="color:#666;font-size:12px;">Agar aapne request nahi ki, isse ignore karein.</p>
            </div>
          `,
        });
      },
    },

    socialProviders: {
      google: {
        clientId: env.GOOGLE_CLIENT_ID,
        clientSecret: env.GOOGLE_CLIENT_SECRET,
      },
    },

    advanced: {
      useSecureCookies: env.NODE_ENV === "production",
      defaultCookieAttributes: {
        httpOnly: true,
        sameSite: "lax",
        secure: env.NODE_ENV === "production",
      },
    },
  });
}

export type Auth = ReturnType<typeof createAuth>;