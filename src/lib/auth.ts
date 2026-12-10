
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { emailOTP } from "better-auth/plugins";
import { prisma } from "@/lib/prisma";
import { ensureRoleProfile } from "@/lib/user-profile";
import nodemailer from "nodemailer";
import { Resend } from "resend";

// --------------------------------------------------
// Base URL and trusted origins
// --------------------------------------------------

const authBaseURL =
  process.env.BETTER_AUTH_URL?.trim() ||
  process.env.NEXT_PUBLIC_APP_URL?.trim() ||
  process.env.NEXT_PUBLIC_BASE_URL?.trim() ||
  (process.env.VERCEL_URL?.trim()
    ? `https://${process.env.VERCEL_URL.trim()}`
    : undefined) ||
  "http://localhost:3000";

const authOrigin = new URL(authBaseURL).origin;

const trustedOrigins = Array.from(
  new Set(
    [
      authOrigin,
      process.env.NEXT_PUBLIC_APP_URL?.trim(),
      process.env.NEXT_PUBLIC_BASE_URL?.trim(),
      process.env.VERCEL_URL?.trim()
        ? `https://${process.env.VERCEL_URL.trim()}`
        : undefined,
      "http://localhost:3000",
      "http://127.0.0.1:3000",
    ]
      .filter((value): value is string => Boolean(value))
      .map((value) => {
        try {
          return new URL(value).origin;
        } catch {
          return value;
        }
      })
  )
);

// --------------------------------------------------
// Environment helper
// --------------------------------------------------

function env(...keys: string[]) {
  for (const key of keys) {
    const value = process.env[key]?.trim();

    if (value) {
      return value;
    }
  }

  return undefined;
}

// --------------------------------------------------
// OAuth credentials
// --------------------------------------------------

const googleClientId = env("GOOGLE_CLIENT_ID");
const googleClientSecret = env("GOOGLE_CLIENT_SECRET");

const githubClientId = env(
  "GITHUB_CLIENT_ID",
  "Github_CLIENT_ID",
  "Github__CLIENT_ID"
);

const githubClientSecret = env(
  "GITHUB_CLIENT_SECRET",
  "Github_CLIENT_SECRET",
  "Github__CLIENT_SECRET"
);

// --------------------------------------------------
// Social providers
// --------------------------------------------------

const socialProviders: NonNullable<
  Parameters<typeof betterAuth>[0]["socialProviders"]
> = {};

// Google
if (googleClientId && googleClientSecret) {
  socialProviders.google = {
    clientId: googleClientId,
    clientSecret: googleClientSecret,
    disableImplicitSignUp: true,
  };
}

// GitHub
if (
  githubClientId &&
  githubClientSecret &&
  !githubClientId.includes("googleusercontent.com")
) {
  socialProviders.github = {
    clientId: githubClientId,
    clientSecret: githubClientSecret,
    disableImplicitSignUp: true,
  };
}

// --------------------------------------------------
// Better Auth
// --------------------------------------------------

export const auth = betterAuth({
  // Database
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),

  // Secret
  secret: process.env.BETTER_AUTH_SECRET,

  // Base URL
  baseURL: authBaseURL,

  // Trusted origins
  trustedOrigins,

  // Email + Password
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
  },

  // Google + GitHub
  socialProviders,

  // Account linking
  account: {
    accountLinking: {
      enabled: true,
      trustedProviders: ["google", "github"],
    },
  },

  // Additional user fields
  user: {
    additionalFields: {
      role: {
        type: "string",
        defaultValue: "CANDIDATE",
        input: true,
      },
    },
  },

  // Email OTP
  plugins: [
    emailOTP({
      otpLength: 6,
      expiresIn: 15 * 60,

      async sendVerificationOTP({ email, otp, type }) {
        const isReset = type === "forget-password";

        const subject = isReset
          ? "Reset your Hirefy AI password"
          : "Verify your Hirefy AI email address";

        const html = `
          <div
            style="
              font-family: Arial, sans-serif;
              max-width: 480px;
              margin: 0 auto;
              padding: 24px;
            "
          >
            <h2>
              ${isReset ? "Reset Password" : "Email Verification"}
            </h2>

            <p>Your verification code:</p>

            <p
              style="
                font-size: 32px;
                font-weight: bold;
                letter-spacing: 6px;
              "
            >
              ${otp}
            </p>

            <p>Expires in 15 minutes.</p>
          </div>
        `;

        const gmailUser = process.env.GMAIL_USER?.trim();
        const gmailPass = process.env.GMAIL_APP_PASSWORD?.trim();

        if (gmailUser && gmailPass) {
          const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
              user: gmailUser,
              pass: gmailPass,
            },
          });

          try {
            await transporter.sendMail({
              from: `"Hirefy AI" <${gmailUser}>`,
              to: email,
              subject,
              html,
            });
            console.log(`[OTP] Sent ${type} email via Gmail to ${email}`);
            return;
          } catch (mailError) {
            console.error("[OTP] Gmail SMTP failed:", mailError);
            throw mailError;
          }
        }

        const resendApiKey = process.env.RESEND_API_KEY?.trim();
        if (!resendApiKey) {
          throw new Error(
            "Missing email configuration: set GMAIL_USER + GMAIL_APP_PASSWORD or RESEND_API_KEY in .env"
          );
        }

        const resend = new Resend(resendApiKey);
        const { error } = await resend.emails.send({
          from:
            process.env.RESEND_FROM_EMAIL?.trim() || "onboarding@resend.dev",
          to: email,
          subject,
          html,
        });

        if (error) {
          throw new Error(error.message);
        }
      },
    }),
  ],

  // Automatically create candidate/recruiter profile
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          const role =
            (user as { role?: string }).role === "RECRUITER"
              ? "RECRUITER"
              : "CANDIDATE";

          try {
            await ensureRoleProfile(user.id, role);
          } catch (error) {
            console.error(
              `Profile creation failed for user ${user.id} (${role}):`,
              error
            );
          }
        },
      },
    },
  },
});
