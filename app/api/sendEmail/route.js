// app/api/sendEmail/route.js
import 'server-only';
import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { requireAdmin } from "@/middleware/adminAuthApp";
import { logger } from "@/utils/logger";

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request) {
  try {
    const auth = await requireAdmin(request);
    if (auth instanceof NextResponse) return auth;

    const { to, subject, text, html } = (await request.json().catch(() => null)) || {};
    const recipients = Array.isArray(to) ? to : [to];
    if (!recipients.length || !recipients.every(address =>
      typeof address === "string" && /^[^\s@,;<>]+@[^\s@,;<>]+$/.test(address)
    ) || typeof subject !== "string" || !subject.trim() || /[\r\n]/.test(subject)
      || (text !== undefined && typeof text !== "string")
      || (html !== undefined && typeof html !== "string") || (!text && !html)) {
      return NextResponse.json({ message: "Invalid email fields" }, { status: 400 });
    }

    // Enhanced credential validation
    if (!process.env.EMAIL_USER || !process.env.EMAIL_APP_PASSWORD) {
      logger.error("Missing email credentials in environment variables");
      return NextResponse.json(
        { message: "Server configuration error" },
        { status: 500 }
      );
    }

    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 587,
      secure: false,
      requireTLS: true,
      disableFileAccess: true,
      disableUrlAccess: true,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_APP_PASSWORD,
      },
    });

    const mailOptions = {
      from: process.env.EMAIL_USER,
      // Do not expose the other attendees' addresses in each recipient's inbox.
      ...(recipients.length === 1 ? { to: recipients[0] } : { bcc: recipients }),
      subject,
      text,
      html,
    };

    await transporter.sendMail(mailOptions);

    return NextResponse.json(
      { message: "Emails sent successfully" },
      { status: 200 }
    );
  } catch (error) {
    logger.error("Email sending error:", error.code || "SEND_FAILED");
    return NextResponse.json(
      {
        message: "Failed to send email"
      },
      { status: 500 }
    );
  }
}
