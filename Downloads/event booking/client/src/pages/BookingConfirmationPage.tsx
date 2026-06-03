import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import QRCodeDisplay from "@/components/QRCodeDisplay";
import {
  Music,
  Download,
  Share2,
  CheckCircle,
  Calendar,
  MapPin,
  Clock,
  Ticket,
  Users,
  ArrowRight,
} from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import html2canvas from "html2canvas";
import { useRef, useState } from "react";
import { uploadImageToFirebase } from "@/lib/upload";
import { Loader2, Upload } from "lucide-react";
function ManualPaymentUpload({ booking, onSuccess }: { booking: any, onSuccess: () => void }) {
  const [error, setError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  
  const uploadMutation = trpc.bookings.uploadPaymentScreenshot.useMutation({
    onSuccess: () => onSuccess(),
    onError: (err) => {
      setError(err.message || "Failed to upload screenshot");
      setIsUploading(false);
    }
  });

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return;
    setError(null);
    setIsUploading(true);
    
    try {
      const url = await uploadImageToFirebase(e.target.files[0]);
      await uploadMutation.mutateAsync({
        bookingId: booking.bookingId,
        screenshotUrl: url,
      });
    } catch (err: any) {
      setError(err.message || "Upload failed");
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-4">
      {error && <div className="text-red-400 text-sm bg-red-400/10 p-3 rounded-lg">{error}</div>}
      
      {booking.event?.paymentScannerImage ? (
        <div className="bg-white p-4 rounded-xl mx-auto w-48 h-48 sm:w-64 sm:h-64 mb-4 flex items-center justify-center">
          <img src={booking.event.paymentScannerImage} alt="Payment Scanner" className="w-full h-full object-contain" />
        </div>
      ) : (
        <div className="bg-white/10 p-4 rounded-xl mx-auto w-48 h-48 sm:w-64 sm:h-64 mb-4 flex flex-col items-center justify-center border border-dashed border-purple-500/30">
          <p className="text-gray-400 text-sm text-center">No scanner uploaded by admin yet.</p>
        </div>
      )}

      <p className="text-gray-400 text-sm mb-4">Please scan the QR code above with any UPI app to pay <span className="text-white font-bold">₹{booking.totalPrice}</span>. Once paid, upload the screenshot of the successful transaction.</p>

      <label className="relative cursor-pointer block w-full">
        <Input type="file" accept="image/*" onChange={handleUpload} disabled={isUploading || uploadMutation.isPending} className="hidden" />
        <Button type="button" variant="outline" disabled={isUploading || uploadMutation.isPending} className="pointer-events-none w-full bg-purple-900/20 border-purple-500/30 text-purple-300 btn-neon">
          {(isUploading || uploadMutation.isPending) ? (
            <><Loader2 className="h-5 w-5 animate-spin mr-2" /> Uploading & Verifying...</>
          ) : (
            <><Upload className="h-5 w-5 mr-2" /> Upload Payment Screenshot</>
          )}
        </Button>
      </label>
    </div>
  );
}

export default function BookingConfirmationPage() {
  const { bookingId } = useParams<{ bookingId: string }>();
  const [, setLocation] = useLocation();
  const ticketRef = useRef<HTMLDivElement>(null);

  const { data: booking, isLoading } = trpc.bookings.getByBookingId.useQuery(bookingId || "", {
    enabled: !!bookingId,
  });



  const handleDownload = async () => {
    if (!ticketRef.current) return;
    try {
      const canvas = await html2canvas(ticketRef.current, {
        backgroundColor: "#000000",
        scale: 2,
      });
      const link = document.createElement("a");
      link.download = `pulse-ticket-${bookingId}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
      toast.success("Ticket downloaded!");
    } catch {
      toast.error("Failed to download ticket");
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: "My PULSE Event Ticket",
        text: `Check out my ticket for ${booking?.event?.name || "an amazing event"}!`,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied to clipboard!");
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black">
        <div className="text-center">
          <div className="h-12 w-12 mx-auto animate-spin rounded-full border-4 border-purple-500/30 border-t-purple-500 mb-4" />
          <p className="text-gray-400">Loading your booking...</p>
        </div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <Ticket className="mx-auto mb-4 h-16 w-16 text-purple-400/30" />
          <p className="text-xl text-gray-400 mb-2">Booking not found</p>
          <p className="text-sm text-gray-500 mb-6">ID: {bookingId}</p>
          <Button onClick={() => setLocation("/events")} className="btn-neon">
            Browse Events
          </Button>
        </div>
      </div>
    );
  }

  const event = booking.event;
  const category = booking.category;
  const ticketsList = booking.tickets || [];
  const participantsList = booking.participants || [];

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Navigation */}
      <nav className="border-b border-purple-500/20 bg-black/50 backdrop-blur-md">
        <div className="container flex items-center justify-between py-4">
          <button
            onClick={() => setLocation("/")}
            className="flex items-center gap-2 hover:text-orange-400 transition-colors"
          >
            <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-gradient-to-br from-orange-500 to-blue-600">
              <img src="https://www.lpu.in/images/logo/logo.png" alt="LPU Logo" className="h-6 w-6 object-contain" />
            </div>
            <span className="text-xl font-bold font-mono text-white">Pulse Events</span>
          </button>
        </div>
      </nav>

      <div className="container py-8 sm:py-12">
        <div className="max-w-3xl mx-auto">
          {booking.paymentStatus === "pending" ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="card-neon mb-10 text-center"
            >
              <h1 className="text-3xl font-bold neon-glow mb-4">Complete Your Payment</h1>
              <p className="text-gray-400 mb-6">
                Your booking is pending. Please complete the payment of 
                <span className="text-purple-400 font-bold ml-1">₹{booking.totalPrice}</span>
              </p>

              <div className="bg-black/50 p-6 rounded-xl border border-white/10 max-w-lg mx-auto mb-6">
                <p className="text-sm text-gray-500 mb-4 uppercase tracking-widest">Manual UPI Verification</p>
                <ManualPaymentUpload booking={booking} onSuccess={() => {
                  toast.success("Screenshot Uploaded! Waiting for Admin Approval.");
                  window.location.reload();
                }} />
              </div>
            </motion.div>
          ) : booking.status === "pending_verification" ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center mb-10 card-neon"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              >
                <Clock className="mx-auto mb-4 h-20 w-20 text-yellow-400" />
              </motion.div>
              <h1 className="text-3xl sm:text-4xl font-bold neon-glow mb-2 text-yellow-400">Payment Pending Verification</h1>
              <p className="text-gray-400">
                You have successfully uploaded the payment screenshot. Please wait 12-24 hours for the admin to confirm and generate your tickets.
              </p>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center mb-10"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              >
                <CheckCircle className="mx-auto mb-4 h-20 w-20 text-green-400" />
              </motion.div>
              <h1 className="text-3xl sm:text-4xl font-bold neon-glow mb-2">Booking Confirmed!</h1>
              <p className="text-gray-400">
                Your tickets are ready. Save them or share with friends.
              </p>
            </motion.div>
          )}

          {booking.status === "confirmed" && booking.paymentStatus !== "pending" && (
            <>
              {/* Ticket Card (downloadable) */}
              <motion.div
            ref={ticketRef}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="card-neon mb-8 overflow-hidden"
          >
            {/* Header strip */}
            <div className="bg-gradient-to-r from-purple-600/30 to-blue-600/30 -m-6 mb-6 p-6">
              <div className="flex items-start justify-between flex-wrap gap-4">
                <div>
                  <p className="text-xs text-purple-300 uppercase tracking-widest mb-1">Booking ID</p>
                  <p className="text-xl sm:text-2xl font-mono font-bold text-purple-400">{bookingId}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Music className="h-5 w-5 text-purple-400" />
                  <span className="font-bold neon-glow">PULSE</span>
                </div>
              </div>
            </div>

            {/* Event Details */}
            {event && (
              <div className="mb-6 pb-6 border-b border-purple-500/20">
                <h2 className="text-2xl font-bold mb-3">{event.name}</h2>
                <div className="grid gap-2 sm:grid-cols-2 text-sm text-gray-300">
                  <span className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-purple-400" />
                    {new Date(event.date).toLocaleDateString("en-IN", {
                      weekday: "short",
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </span>
                  <span className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-blue-400" />
                    {event.venue}
                    {event.city ? `, ${event.city}` : ""}
                  </span>
                  {event.startTime && (
                    <span className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-cyan-400" />
                      {event.startTime}
                      {event.endTime ? ` - ${event.endTime}` : ""}
                    </span>
                  )}
                  {category && (
                    <span className="flex items-center gap-2">
                      <Ticket className="h-4 w-4 text-pink-400" />
                      {category.name}
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* QR Code */}
            <div className="flex flex-col items-center mb-6">
              {ticketsList.length > 0 && ticketsList[0].qrCode ? (
                <QRCodeDisplay
                  data={ticketsList[0].qrCode}
                  size={200}
                  label="Scan this code at the venue for entry"
                />
              ) : (
                <QRCodeDisplay
                  data={JSON.stringify({ bookingId, eventId: booking.eventId })}
                  size={200}
                  label="Scan this code at the venue for entry"
                />
              )}
            </div>

            {/* Ticket IDs */}
            {ticketsList.length > 0 && (
              <div className="mb-6 pb-6 border-t border-purple-500/20 pt-6">
                <h3 className="text-sm font-semibold text-gray-300 mb-3 flex items-center gap-2">
                  <Ticket className="h-4 w-4 text-purple-400" />
                  Your Tickets ({ticketsList.length})
                </h3>
                <div className="space-y-2">
                  {ticketsList.map((ticket: any, i: number) => (
                    <div
                      key={ticket.id}
                      className="flex items-center justify-between glass rounded-lg px-4 py-2"
                    >
                      <div>
                        <p className="font-mono text-sm text-purple-400">{ticket.ticketId}</p>
                        {participantsList[i] && (
                          <p className="text-xs text-gray-400">{participantsList[i].fullName}</p>
                        )}
                      </div>
                      <span className={`text-xs font-bold px-2 py-1 rounded ${
                        ticket.status === "valid"
                          ? "bg-green-500/20 text-green-400"
                          : "bg-red-500/20 text-red-400"
                      }`}>
                        {ticket.status.toUpperCase()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Participants */}
            {participantsList.length > 0 && (
              <div className="mb-6 pb-6 border-t border-purple-500/20 pt-6">
                <h3 className="text-sm font-semibold text-gray-300 mb-3 flex items-center gap-2">
                  <Users className="h-4 w-4 text-purple-400" />
                  Participants ({participantsList.length})
                </h3>
                <div className="grid gap-2 sm:grid-cols-2">
                  {participantsList.map((p: any) => (
                    <div key={p.id} className="glass rounded-lg px-3 py-2">
                      <p className="text-sm font-semibold">{p.fullName}</p>
                      <p className="text-xs text-gray-400">{p.email}</p>
                      <p className="text-xs text-gray-500">{p.phone}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Price Summary */}
            <div className="border-t border-purple-500/20 pt-4 space-y-2">
              <div className="flex justify-between text-sm text-gray-400">
                <span>Quantity</span>
                <span>{booking.quantity} ticket{booking.quantity > 1 ? "s" : ""}</span>
              </div>
              {category && (
                <div className="flex justify-between text-sm text-gray-400">
                  <span>Category</span>
                  <span>{category.name} × {booking.quantity}</span>
                </div>
              )}
              <div className="flex justify-between text-sm text-gray-400">
                <span>Status</span>
                <span className={
                  booking.status === "confirmed" ? "text-green-400" :
                  booking.status === "pending" ? "text-yellow-400" : "text-red-400"
                }>
                  {booking.status.toUpperCase()}
                </span>
              </div>
              <div className="flex justify-between text-lg font-bold pt-2 border-t border-purple-500/20">
                <span>Total</span>
                <span className="text-purple-400">₹{booking.totalPrice}</span>
              </div>
            </div>
          </motion.div>

          {/* Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="grid gap-4 sm:grid-cols-2 mb-8"
          >
            <Button
              onClick={handleDownload}
              className="btn-neon flex items-center justify-center gap-2 py-3"
            >
              <Download className="h-5 w-5" />
              Download Ticket
            </Button>
            <Button
              onClick={handleShare}
              className="btn-neon-outline flex items-center justify-center gap-2 py-3"
            >
              <Share2 className="h-5 w-5" />
              Share
            </Button>
          </motion.div>

          {/* Next Steps */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="glass rounded-xl p-6 mb-8"
          >
            <h3 className="font-bold mb-4 text-lg">What's Next?</h3>
            <div className="space-y-4">
              {[
                { step: 1, text: "Save your ticket or take a screenshot of the QR code" },
                { step: 2, text: "Arrive 30 minutes before the event starts" },
                { step: 3, text: "Show your QR code at the entrance for verification" },
                { step: 4, text: "Enjoy the event! 🎉" },
              ].map(({ step, text }) => (
                <div key={step} className="flex items-center gap-3">
                  <span className="flex-shrink-0 w-7 h-7 rounded-full bg-purple-500/20 flex items-center justify-center text-purple-400 text-xs font-bold">
                    {step}
                  </span>
                  <span className="text-sm text-gray-300">{text}</span>
                </div>
              ))}
            </div>
          </motion.div>
            </>
          )}

          {/* CTAs */}
          <div className="flex flex-wrap gap-4 justify-center">
            <Button
              onClick={() => setLocation("/dashboard")}
              className="btn-neon px-6 py-3 flex items-center gap-2"
            >
              View My Tickets
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button
              onClick={() => setLocation("/events")}
              className="btn-neon-outline px-6 py-3"
            >
              Browse More Events
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
