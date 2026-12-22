import nodemailer from "nodemailer";

let transporter;
let etherealAccount = null;

/**
 * Returns a ready-to-use Nodemailer transporter.
 *
 * Priority:
 *   1. Real SMTP — if SMTP_HOST / SMTP_PORT / SMTP_USER / SMTP_PASSWORD are set
 *   2. Ethereal   — auto-created test account (emails captured, not delivered)
 */
const getTransporter = async () => {
  if (transporter) return transporter;

  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD } = process.env;

  if (SMTP_HOST && SMTP_PORT && SMTP_USER && SMTP_PASSWORD) {
    // ── Production / real SMTP ──────────────────────────────────────────
    transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT),
      secure: Number(SMTP_PORT) === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASSWORD },
    });
    console.log(`  ✉  Email transport: ${SMTP_HOST}:${SMTP_PORT}`);
  } else {
    // ── Development — Ethereal (fake SMTP) ──────────────────────────────
    etherealAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      secure: false,
      auth: {
        user: etherealAccount.user,
        pass: etherealAccount.pass,
      },
    });

    console.log("");
    console.log("  ┌──────────────────────────────────────────────────┐");
    console.log("  │  📧  Ethereal (dev) email account created       │");
    console.log("  ├──────────────────────────────────────────────────┤");
    console.log(`  │  User : ${etherealAccount.user}`);
    console.log(`  │  Pass : ${etherealAccount.pass}`);
    console.log("  │  Web  : https://ethereal.email/login            │");
    console.log("  │                                                  │");
    console.log("  │  Emails won't be delivered — view them at the   │");
    console.log("  │  preview URL printed after each send.           │");
    console.log("  └──────────────────────────────────────────────────┘");
    console.log("");
  }

  return transporter;
};

export const sendVerificationEmail = async ({ email, name, code }) => {
  const portalName = process.env.JOB_PORTAL_NAME || "Job Portal";
  const from = process.env.EMAIL_FROM || process.env.SMTP_USER || "noreply@jobportal.dev";

  const t = await getTransporter();

  const info = await t.sendMail({
    from,
    to: email,
    subject: `Verify your ${portalName} email`,
    text: `Hello ${name},\n\nWelcome to ${portalName}. Your verification code is: ${code}\n\nThis code expires in 24 hours.`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:32px;color:#1e293b">
        <h1 style="color:#2563eb;margin-bottom:8px">${portalName}</h1>
        <p>Hello ${name},</p>
        <p>Welcome to ${portalName}. Please use the verification code below to activate your account.</p>
        <p style="margin:28px 0;font-size:32px;letter-spacing:8px;font-weight:700;color:#2563eb">${code}</p>
        <p style="font-size:13px;color:#64748b">This code will expire in 24 hours. If you did not create this account, you can safely ignore this email.</p>
        <p>Regards,<br />${portalName} Team</p>
      </div>`,
  });

  // ── Log preview URL for Ethereal (dev mode) ───────────────────────────
  if (etherealAccount) {
    const previewUrl = nodemailer.getTestMessageUrl(info);
    console.log("");
    console.log("  ┌──────────────────────────────────────────────────┐");
    console.log(`  │  📨  Verification email sent to: ${email}`);
    console.log(`  │  🔑  Code: ${code}`);
    console.log(`  │  🔗  Preview: ${previewUrl}`);
    console.log("  └──────────────────────────────────────────────────┘");
    console.log("");
  }

  return info;
};