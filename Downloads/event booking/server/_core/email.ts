import { ENV } from "./env";

interface TicketEmailData {
  recipientEmail: string;
  recipientName: string;
  eventName: string;
  eventDate: string;
  eventVenue: string;
  ticketId: string;
  bookingId: string;
  ticketCategory: string;
  qrCode: string;
}

export async function sendTicketEmail(data: TicketEmailData): Promise<boolean> {
  if (!ENV.resendApiKey) {
    console.warn("[Email] RESEND_API_KEY not configured, skipping email for", data.recipientEmail);
    return false;
  }

  const dateFormatted = new Date(data.eventDate).toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;background-color:#0a0a0a;font-family:'Segoe UI',Arial,sans-serif;">
  <div style="max-width:600px;margin:0 auto;padding:32px 24px;">
    <!-- Header -->
    <div style="text-align:center;padding:24px;background:linear-gradient(135deg,#7c3aed,#3b82f6);border-radius:16px 16px 0 0;">
      <h1 style="color:#fff;margin:0;font-size:28px;letter-spacing:2px;">🎵 PULSE EVENTS</h1>
      <p style="color:#e0d4f7;margin:8px 0 0;font-size:14px;">Your Ticket Confirmation</p>
    </div>

    <!-- Body -->
    <div style="background:#1a1a2e;padding:32px 24px;border-left:1px solid #7c3aed33;border-right:1px solid #7c3aed33;">
      <p style="color:#e0e0e0;font-size:16px;margin:0 0 24px;">Hi <strong style="color:#a78bfa;">${data.recipientName}</strong>,</p>
      <p style="color:#b0b0b0;font-size:14px;margin:0 0 24px;">
        Your booking has been confirmed! Here are your ticket details:
      </p>

      <!-- Ticket Card -->
      <div style="background:#0f0f23;border:1px solid #7c3aed55;border-radius:12px;padding:20px;margin:0 0 24px;">
        <h2 style="color:#a78bfa;margin:0 0 16px;font-size:20px;">🎶 ${data.eventName}</h2>
        <table style="width:100%;border-collapse:collapse;">
          <tr>
            <td style="padding:8px 0;color:#888;font-size:13px;">📅 Date</td>
            <td style="padding:8px 0;color:#e0e0e0;font-size:13px;text-align:right;">${dateFormatted}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#888;font-size:13px;">📍 Venue</td>
            <td style="padding:8px 0;color:#e0e0e0;font-size:13px;text-align:right;">${data.eventVenue}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#888;font-size:13px;">🎟️ Ticket ID</td>
            <td style="padding:8px 0;color:#a78bfa;font-size:13px;text-align:right;font-family:monospace;">${data.ticketId}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#888;font-size:13px;">📋 Booking ID</td>
            <td style="padding:8px 0;color:#a78bfa;font-size:13px;text-align:right;font-family:monospace;">${data.bookingId}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#888;font-size:13px;">🏷️ Category</td>
            <td style="padding:8px 0;color:#e0e0e0;font-size:13px;text-align:right;">${data.ticketCategory}</td>
          </tr>
        </table>
      </div>

      <!-- Instructions -->
      <div style="background:#0f0f23;border:1px solid #3b82f655;border-radius:12px;padding:16px;margin:0 0 24px;">
        <p style="color:#60a5fa;font-size:14px;font-weight:bold;margin:0 0 8px;">📱 How to use your ticket:</p>
        <ol style="color:#b0b0b0;font-size:13px;margin:0;padding-left:20px;line-height:1.8;">
          <li>Log in to <strong style="color:#a78bfa;">pulse-events-jet.vercel.app</strong></li>
          <li>Go to <strong style="color:#a78bfa;">Dashboard → My Tickets</strong></li>
          <li>Show the <strong style="color:#a78bfa;">QR Code</strong> at the venue entrance</li>
        </ol>
      </div>

      <p style="color:#888;font-size:12px;text-align:center;margin:0;">
        ⚠️ This ticket is non-transferable and non-refundable. Each ticket can only be used once.
      </p>
    </div>

    <!-- Footer -->
    <div style="background:#0f0f23;padding:20px 24px;border-radius:0 0 16px 16px;border:1px solid #7c3aed22;border-top:none;text-align:center;">
      <p style="color:#666;font-size:12px;margin:0;">
        © ${new Date().getFullYear()} PULSE Events. All rights reserved.
      </p>
    </div>
  </div>
</body>
</html>`;

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${ENV.resendApiKey}`,
      },
      body: JSON.stringify({
        from: "PULSE Events <onboarding@resend.dev>",
        to: [data.recipientEmail],
        subject: `🎟️ Your Ticket for ${data.eventName} — ${data.ticketId}`,
        html: htmlContent,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("[Email] Failed to send:", errText);
      return false;
    }

    console.log(`[Email] Ticket sent to ${data.recipientEmail} for ticket ${data.ticketId}`);
    return true;
  } catch (error) {
    console.error("[Email] Error sending ticket email:", error);
    return false;
  }
}

export async function sendAllTicketEmails(params: {
  bookingId: string;
  eventName: string;
  eventDate: string;
  eventVenue: string;
  ticketCategory: string;
  participants: Array<{
    fullName: string;
    email: string;
    ticketId: string;
    qrCode: string;
  }>;
}): Promise<number> {
  let sentCount = 0;
  for (const participant of params.participants) {
    const success = await sendTicketEmail({
      recipientEmail: participant.email,
      recipientName: participant.fullName,
      eventName: params.eventName,
      eventDate: params.eventDate,
      eventVenue: params.eventVenue,
      ticketId: participant.ticketId,
      bookingId: params.bookingId,
      ticketCategory: params.ticketCategory,
      qrCode: participant.qrCode,
    });
    if (success) sentCount++;
  }
  return sentCount;
}
