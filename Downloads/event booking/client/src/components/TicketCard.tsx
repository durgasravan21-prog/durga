import { Download, Share2, QrCode } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface TicketCardProps {
  ticketId: string;
  bookingId: string;
  eventName: string;
  eventDate: string;
  eventTime: string;
  venue: string;
  ticketType: string;
  status: "valid" | "used" | "cancelled";
  qrData?: string;
}

export function TicketCard({
  ticketId,
  bookingId,
  eventName,
  eventDate,
  eventTime,
  venue,
  ticketType,
  status,
  qrData,
}: TicketCardProps) {
  const handleDownload = () => {
    // In production, generate PDF or image and download
    toast.success("Ticket downloaded!");
  };

  const handleShare = async () => {
    const shareText = `Check out my ticket for ${eventName} on ${eventDate}!`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `${eventName} Ticket`,
          text: shareText,
          url: window.location.href,
        });
      } catch (err) {
        // User cancelled share
      }
    } else {
      // Fallback: copy to clipboard
      await navigator.clipboard.writeText(shareText);
      toast.success("Ticket details copied to clipboard!");
    }
  };

  const statusColors = {
    valid: "border-green-500/50 bg-green-500/5",
    used: "border-gray-500/50 bg-gray-500/5",
    cancelled: "border-red-500/50 bg-red-500/5",
  };

  const statusTextColors = {
    valid: "text-green-400",
    used: "text-gray-400",
    cancelled: "text-red-400",
  };

  return (
    <div className={`rounded-xl border-2 p-6 space-y-4 ${statusColors[status]}`}>
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h3 className="text-lg font-bold mb-1">{eventName}</h3>
          <p className="text-sm text-gray-400">{ticketType}</p>
        </div>
        <span className={`text-xs font-bold px-3 py-1 rounded-full ${statusTextColors[status]}`}>
          {status.toUpperCase()}
        </span>
      </div>

      {/* QR Code */}
      <div className="flex justify-center py-4 bg-white/5 rounded-lg">
        {qrData ? (
          <img src={qrData} alt="QR Code" className="w-32 h-32" />
        ) : (
          <QrCode className="w-32 h-32 text-purple-400/30" />
        )}
      </div>

      {/* Event Details */}
      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-400">Date & Time</span>
          <span className="font-semibold">{eventDate} at {eventTime}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-400">Venue</span>
          <span className="font-semibold">{venue}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-400">Ticket ID</span>
          <span className="font-mono text-xs text-purple-400">{ticketId}</span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2 pt-4 border-t border-purple-500/20">
        <Button
          onClick={handleDownload}
          className="btn-neon-outline flex-1 text-sm flex items-center justify-center gap-2"
        >
          <Download className="h-4 w-4" />
          Download
        </Button>
        <Button
          onClick={handleShare}
          className="btn-neon-outline flex-1 text-sm flex items-center justify-center gap-2"
        >
          <Share2 className="h-4 w-4" />
          Share
        </Button>
      </div>
    </div>
  );
}
