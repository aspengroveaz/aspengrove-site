import "server-only";
import nodemailer from "nodemailer";

export function emailConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

export async function sendEmail(opts: { to: string[]; subject: string; text: string; html: string }) {
  if (!emailConfigured() || opts.to.length === 0) {
    console.warn("[email] SMTP not configured; skipped:", opts.subject);
    return;
  }
  const port = Number(process.env.SMTP_PORT ?? 465);
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: { user: process.env.SMTP_USER?.trim(), pass: process.env.SMTP_PASS?.replace(/\s+/g, "") },
  });
  await transport.sendMail({
    from: process.env.ALERT_FROM ?? process.env.SMTP_USER,
    to: opts.to.join(", "),
    subject: opts.subject,
    text: opts.text,
    html: opts.html,
  });
}

export function alertRecipients() {
  return (process.env.LEAD_ALERT_EMAILS ?? "").split(",").map((s) => s.trim()).filter(Boolean);
}

export const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
