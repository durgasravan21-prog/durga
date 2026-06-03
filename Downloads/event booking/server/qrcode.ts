import { nanoid } from "nanoid";

/**
 * Generate QR code data for a ticket
 * In production, integrate with a QR library like qrcode.js
 */
export function generateQRData(ticketId: string, bookingId: string): string {
  // Format: PULSE|{ticketId}|{bookingId}|{timestamp}|{checksum}
  const timestamp = Date.now();
  const data = `PULSE|${ticketId}|${bookingId}|${timestamp}`;
  
  // Simple checksum (in production, use proper encryption)
  const checksum = Buffer.from(data).toString("base64").slice(0, 8);
  
  return `${data}|${checksum}`;
}

/**
 * Verify and decode QR code data
 */
export function verifyQRData(qrData: string): { ticketId: string; bookingId: string; timestamp: number } | null {
  try {
    const parts = qrData.split("|");
    if (parts.length !== 5 || parts[0] !== "PULSE") {
      return null;
    }

    const [, ticketId, bookingId, timestamp, checksum] = parts;
    const data = `PULSE|${ticketId}|${bookingId}|${timestamp}`;
    const expectedChecksum = Buffer.from(data).toString("base64").slice(0, 8);

    if (checksum !== expectedChecksum) {
      return null;
    }

    return {
      ticketId,
      bookingId,
      timestamp: parseInt(timestamp),
    };
  } catch {
    return null;
  }
}

/**
 * Generate a unique ticket ID
 */
export function generateTicketId(): string {
  return `TK-${nanoid(12).toUpperCase()}`;
}
