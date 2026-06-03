import { useState, useEffect } from "react";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import {
  Music,
  MapPin,
  Calendar,
  ArrowLeft,
  Clock,
  Users,
  Ticket,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  X,
  Headphones,
  Star,
  Shield,
} from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

// ─── Countdown Timer (inline) ───────────────────────────────────────────────
function MiniCountdown({ targetDate }: { targetDate: string | Date }) {
  const [timeLeft, setTimeLeft] = useState({ d: 0, h: 0, m: 0, s: 0 });
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    const calc = () => {
      const diff = new Date(targetDate).getTime() - Date.now();
      if (diff <= 0) { setExpired(true); return; }
      setTimeLeft({
        d: Math.floor(diff / 86400000),
        h: Math.floor((diff % 86400000) / 3600000),
        m: Math.floor((diff % 3600000) / 60000),
        s: Math.floor((diff % 60000) / 1000),
      });
    };
    calc();
    const id = setInterval(calc, 1000);
    return () => clearInterval(id);
  }, [targetDate]);

  if (expired) return <span className="text-green-400 text-sm font-bold">🎉 Event Started!</span>;

  return (
    <div className="flex gap-2">
      {[
        { v: timeLeft.d, l: "D" },
        { v: timeLeft.h, l: "H" },
        { v: timeLeft.m, l: "M" },
        { v: timeLeft.s, l: "S" },
      ].map((u) => (
        <div key={u.l} className="glass rounded-lg px-3 py-2 text-center min-w-[50px]">
          <span className="text-lg font-bold text-purple-400 block" style={{ fontFamily: "Space Mono" }}>
            {String(u.v).padStart(2, "0")}
          </span>
          <span className="text-[9px] text-gray-500 uppercase">{u.l}</span>
        </div>
      ))}
    </div>
  );
}

// ─── Image Gallery ──────────────────────────────────────────────────────────
function ImageGallery({ images, eventName }: { images: string[]; eventName: string }) {
  const [selected, setSelected] = useState(0);
  const [lightbox, setLightbox] = useState(false);

  if (!images || images.length === 0) return null;

  return (
    <>
      <div className="space-y-3">
        {/* Main Image */}
        <motion.div
          className="h-64 sm:h-80 rounded-xl overflow-hidden cursor-pointer relative group"
          onClick={() => setLightbox(true)}
          whileHover={{ scale: 1.01 }}
        >
          <img
            src={images[selected]}
            alt={`${eventName} - ${selected + 1}`}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
            <span className="opacity-0 group-hover:opacity-100 transition-opacity text-sm font-semibold glass px-3 py-1 rounded-lg">
              Click to enlarge
            </span>
          </div>
        </motion.div>

        {/* Thumbnails */}
        {images.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-2">
            {images.map((img, i) => (
              <button
                key={i}
                onClick={() => setSelected(i)}
                className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${
                  selected === i ? "border-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.5)]" : "border-transparent opacity-60 hover:opacity-100"
                }`}
              >
                <img src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-4"
            onClick={() => setLightbox(false)}
          >
            <button
              onClick={() => setLightbox(false)}
              className="absolute top-4 right-4 text-white hover:text-purple-400 z-10"
            >
              <X className="h-8 w-8" />
            </button>
            {images.length > 1 && (
              <>
                <button
                  onClick={(e) => { e.stopPropagation(); setSelected((selected - 1 + images.length) % images.length); }}
                  className="absolute left-4 text-white hover:text-purple-400 z-10"
                >
                  <ChevronLeft className="h-10 w-10" />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); setSelected((selected + 1) % images.length); }}
                  className="absolute right-4 text-white hover:text-purple-400 z-10"
                >
                  <ChevronRight className="h-10 w-10" />
                </button>
              </>
            )}
            <motion.img
              key={selected}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              src={images[selected]}
              alt=""
              className="max-w-full max-h-[85vh] object-contain rounded-xl"
              onClick={(e) => e.stopPropagation()}
            />
            <p className="absolute bottom-4 text-sm text-gray-400">
              {selected + 1} / {images.length}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

// ─── Schedule Timeline ──────────────────────────────────────────────────────
function ScheduleTimeline({ schedule }: { schedule: Array<{ time: string; title: string; description?: string; artist?: string }> }) {
  if (!schedule || schedule.length === 0) return null;

  return (
    <div className="glass rounded-xl p-6">
      <h2 className="mb-6 text-2xl font-bold flex items-center gap-2">
        <Clock className="h-5 w-5 text-purple-400" />
        Event Schedule
      </h2>
      <div className="relative pl-8">
        {/* Vertical line */}
        <div className="absolute left-3 top-2 bottom-2 w-0.5 bg-gradient-to-b from-purple-500 via-blue-500 to-cyan-500 rounded-full shadow-[0_0_10px_rgba(168,85,247,0.5)]" />

        <div className="space-y-6">
          {schedule.map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="relative"
            >
              {/* Dot */}
              <div className="absolute -left-[22px] top-1 w-3 h-3 rounded-full bg-purple-500 border-2 border-black shadow-[0_0_8px_rgba(168,85,247,0.8)]" />

              <div className="glass rounded-lg p-4 ml-2">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div>
                    <p className="text-sm text-purple-400 font-mono mb-1">{item.time}</p>
                    <h4 className="font-bold">{item.title}</h4>
                    {item.artist && (
                      <p className="text-sm text-cyan-400 flex items-center gap-1 mt-1">
                        <Headphones className="h-3.5 w-3.5" />
                        {item.artist}
                      </p>
                    )}
                  </div>
                </div>
                {item.description && (
                  <p className="text-sm text-gray-400 mt-2">{item.description}</p>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Artist Lineup ──────────────────────────────────────────────────────────
function ArtistLineup({ artists }: { artists: Array<{ name: string; genre?: string; image?: string; bio?: string }> }) {
  if (!artists || artists.length === 0) return null;

  return (
    <div className="glass rounded-xl p-6">
      <h2 className="mb-6 text-2xl font-bold flex items-center gap-2">
        <Headphones className="h-5 w-5 text-purple-400" />
        Artist Lineup
      </h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {artists.map((artist, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            whileHover={{ scale: 1.02 }}
            className="flex items-center gap-4 glass rounded-lg p-4 group"
          >
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-600/30 to-blue-600/30 flex items-center justify-center flex-shrink-0 group-hover:shadow-[0_0_15px_rgba(168,85,247,0.4)] transition-shadow">
              {artist.image ? (
                <img src={artist.image} alt={artist.name} className="w-full h-full rounded-full object-cover" />
              ) : (
                <Music className="h-6 w-6 text-purple-400" />
              )}
            </div>
            <div>
              <h4 className="font-bold group-hover:text-purple-400 transition-colors">{artist.name}</h4>
              {artist.genre && (
                <p className="text-xs text-gray-400">{artist.genre}</p>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

// ─── FAQ Section ────────────────────────────────────────────────────────────
function EventFAQ({ faqs }: { faqs: Array<{ q: string; a: string }> }) {
  const [open, setOpen] = useState<number | null>(null);

  if (!faqs || faqs.length === 0) return null;

  return (
    <div className="glass rounded-xl p-6">
      <h2 className="mb-4 text-2xl font-bold">FAQs</h2>
      <div className="space-y-2">
        {faqs.map((faq, i) => (
          <div key={i} className="border border-purple-500/20 rounded-lg overflow-hidden">
            <button
              onClick={() => setOpen(open === i ? null : i)}
              className="w-full flex items-center justify-between p-4 text-left hover:bg-purple-500/5"
            >
              <span className="text-sm font-medium pr-4">{faq.q}</span>
              {open === i ? (
                <ChevronUp className="h-4 w-4 text-purple-400 flex-shrink-0" />
              ) : (
                <ChevronDown className="h-4 w-4 text-purple-400 flex-shrink-0" />
              )}
            </button>
            <AnimatePresence>
              {open === i && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  <p className="px-4 pb-4 text-sm text-gray-400">{faq.a}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// EVENT DETAIL PAGE
// ═══════════════════════════════════════════════════════════════════════════════
export default function EventDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { isAuthenticated, user } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [participants, setParticipants] = useState<any[]>([]);
  const [showTerms, setShowTerms] = useState(false);
  const [promoCode, setPromoCode] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<any>(null);

  const validatePromo = trpc.promoCodes.validate.useMutation({
    onSuccess: (data) => {
      setAppliedPromo(data);
      toast.success("Promo code applied!");
    },
    onError: (error) => {
      toast.error(error.message);
      setAppliedPromo(null);
    }
  });

  const handleApplyPromo = () => {
    if (!promoCode) return;
    validatePromo.mutate({ code: promoCode });
  };

  const { data: event, isLoading: eventLoading } = trpc.events.getById.useQuery(parseInt(id || "0"), {
    enabled: !!id,
  });

  const { data: categories } = trpc.ticketCategories.getByEvent.useQuery(parseInt(id || "0"), {
    enabled: !!id,
  });

  const createBooking = trpc.bookings.create.useMutation({
    onSuccess: (data) => {
      toast.success("Booking confirmed! Redirecting...");
      setLocation(`/confirmation/${data.bookingId}`);
    },
    onError: (error) => {
      toast.error(error.message || "Failed to create booking");
    },
  });

  const handleBooking = async () => {
    if (!isAuthenticated) {
      window.location.href = getLoginUrl();
      return;
    }

    if (!selectedCategory || participants.length === 0) {
      toast.error("Please select a ticket category and add participants");
      return;
    }

    const regRegex = /^(122|123|124|125|126|127)/;
    const allValid = participants.every((p) => 
      p.fullName && p.email && p.phone && p.registrationId && p.stream && regRegex.test(p.registrationId)
    );
    if (!allValid) {
      toast.error("Please fill in all details correctly. Registration ID must start with 122, 123, 124, 125, 126, or 127.");
      return;
    }

    createBooking.mutate({
      eventId: parseInt(id || "0"),
      ticketCategoryId: selectedCategory,
      quantity: participants.length,
      participants: participants.map((p) => ({
        fullName: p.fullName,
        email: p.email,
        phone: p.phone,
        registrationId: p.registrationId,
        stream: p.stream,
      })),
      promoCode: appliedPromo ? appliedPromo.code : undefined,
    });
  };

  const addParticipant = () => {
    if (participants.length < 6) {
      setParticipants([
        ...participants,
        { fullName: "", email: "", phone: "", registrationId: "", stream: "" },
      ]);
    }
  };

  const removeParticipant = (index: number) => {
    setParticipants(participants.filter((_, i) => i !== index));
  };

  const updateParticipant = (index: number, field: string, value: string) => {
    const updated = [...participants];
    updated[index][field] = value;
    setParticipants(updated);
  };

  // Parse JSON fields safely
  const parseJSON = (str: string | null | undefined): any => {
    if (!str) return null;
    try { return JSON.parse(str); } catch { return null; }
  };

  if (eventLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-purple-500/30 border-t-purple-500" />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <Music className="mx-auto mb-4 h-16 w-16 text-purple-400/30" />
          <p className="text-xl text-gray-400 mb-4">Event not found</p>
          <Button onClick={() => setLocation("/events")} className="btn-neon">
            Back to Events
          </Button>
        </div>
      </div>
    );
  }

  const galleryImages = parseJSON(event.galleryImages as string) || [];
  const schedule = parseJSON(event.schedule as string) || [];
  const artists = parseJSON(event.artists as string) || [];
  const speakers = parseJSON(event.speakers as string) || [];
  const aiContent = parseJSON(event.aiGeneratedContent as string);

  const selectedCategoryData = categories?.find((c) => c.id === selectedCategory);
  const totalPrice =
    selectedCategoryData && participants.length > 0
      ? parseFloat(selectedCategoryData.price.toString()) * participants.length
      : 0;

  // Default event FAQs
  const eventFAQs = [
    { q: "What is the age restriction?", a: "This event is open to attendees 18 years and above. Valid ID required at entry." },
    { q: "Can I bring outside food or drinks?", a: "Outside food and beverages are not permitted. Refreshments are available at the venue." },
    { q: "What happens if the event is cancelled?", a: "In case of cancellation, full refunds will be processed within 7-10 business days." },
    { q: "Is there parking available?", a: "Yes, the venue has dedicated parking. We recommend arriving early as spaces are limited." },
    { q: "Can I transfer my ticket?", a: "Tickets are non-transferable for security reasons. Contact support for special requests." },
  ];

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Navigation */}
      <nav className="border-b border-purple-500/20 bg-black/50 backdrop-blur-md sticky top-0 z-50">
        <div className="container flex items-center gap-4 py-4">
          <button
            onClick={() => setLocation("/events")}
            className="flex items-center gap-2 hover:text-purple-400 transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
            <span className="hidden sm:inline">Back</span>
          </button>
          <div className="flex-1" />
          <button
            onClick={() => setLocation("/")}
            className="flex items-center gap-2 hover:text-orange-400 transition-colors"
          >
            <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-gradient-to-br from-orange-500 to-blue-600">
              <Music className="h-4 w-4 text-white" />
            </div>
            <span className="text-xl font-bold font-mono tracking-tight text-white group-hover:text-orange-400 transition-colors">Pulse Events</span>
          </button>
        </div>
      </nav>

      {/* Hero Banner */}
      <div className="relative h-64 sm:h-80 lg:h-96 overflow-hidden">
        {event.bannerImage ? (
          <img
            src={event.bannerImage}
            alt={event.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-purple-900/40 via-black to-blue-900/40 flex items-center justify-center">
            <Music className="h-32 w-32 text-purple-400/20" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8">
          <div className="container">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              {event.genre && (
                <span className="inline-block mb-3 px-3 py-1 text-xs rounded-full bg-purple-500/30 text-purple-300 border border-purple-500/30">
                  {event.genre}
                </span>
              )}
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold neon-glow mb-3">
                {event.name}
              </h1>
              <div className="flex flex-wrap gap-4 text-sm text-gray-300">
                <span className="flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-orange-400" />
                  Pulse Events Campus
                </span>
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-blue-400" />
                  {new Date(event.date).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
                </span>
                {event.startTime && (
                  <span className="flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-cyan-400" />
                    {event.startTime}{event.endTime ? ` - ${event.endTime}` : ""}
                  </span>
                )}
                <span className="flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-pink-400" />
                  {event.capacity} capacity
                </span>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      <div className="container py-8 sm:py-12">
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Left Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Countdown */}
            {new Date(event.date) > new Date() && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass rounded-xl p-6 text-center"
              >
                <p className="text-sm text-gray-400 mb-3">Event starts in</p>
                <MiniCountdown targetDate={event.date} />
              </motion.div>
            )}

            {/* Image Gallery */}
            {galleryImages.length > 0 && (
              <ImageGallery images={galleryImages} eventName={event.name} />
            )}

            {/* Description */}
            {event.description && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="glass rounded-xl p-6"
              >
                <h2 className="mb-4 text-2xl font-bold">About This Event</h2>
                <div className="text-gray-300 leading-relaxed whitespace-pre-line">
                  {event.description}
                </div>
              </motion.div>
            )}

            {/* AI Generated Content */}
            {aiContent && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="glass rounded-xl p-6"
              >
                <h2 className="mb-4 text-2xl font-bold flex items-center gap-2">
                  <Star className="h-5 w-5 text-yellow-400" />
                  Event Highlights
                </h2>
                {aiContent.highlights && (
                  <ul className="space-y-2 text-gray-300">
                    {(Array.isArray(aiContent.highlights) ? aiContent.highlights : [aiContent.highlights]).map((h: string, i: number) => (
                      <li key={i} className="flex items-start gap-2">
                        <Star className="h-4 w-4 text-purple-400 mt-0.5 flex-shrink-0" />
                        <span className="text-sm">{h}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {aiContent.summary && (
                  <p className="mt-4 text-sm text-gray-400 leading-relaxed">{aiContent.summary}</p>
                )}
              </motion.div>
            )}

            {/* Highlights */}
            {event.highlights && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="glass rounded-xl p-6"
              >
                <h2 className="mb-4 text-2xl font-bold">Highlights</h2>
                <div className="text-gray-300 whitespace-pre-line">{event.highlights}</div>
              </motion.div>
            )}

            {/* Schedule Timeline */}
            {schedule.length > 0 && <ScheduleTimeline schedule={schedule} />}

            {/* Artists Lineup */}
            {artists.length > 0 && <ArtistLineup artists={artists} />}

            {/* Speakers */}
            {speakers.length > 0 && (
              <div className="glass rounded-xl p-6">
                <h2 className="mb-4 text-2xl font-bold flex items-center gap-2">
                  <Users className="h-5 w-5 text-purple-400" />
                  Guest Speakers
                </h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  {speakers.map((speaker: any, i: number) => (
                    <div key={i} className="flex items-center gap-3 glass rounded-lg p-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-600/30 to-blue-600/30 flex items-center justify-center flex-shrink-0">
                        <Users className="h-5 w-5 text-cyan-400" />
                      </div>
                      <div>
                        <p className="font-semibold text-sm">{speaker.name}</p>
                        {speaker.topic && <p className="text-xs text-gray-400">{speaker.topic}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* FAQ */}
            <EventFAQ faqs={eventFAQs} />

            {/* Terms & Conditions */}
            <div className="glass rounded-xl p-6">
              <button
                onClick={() => setShowTerms(!showTerms)}
                className="w-full flex items-center justify-between"
              >
                <h2 className="text-2xl font-bold flex items-center gap-2">
                  <Shield className="h-5 w-5 text-purple-400" />
                  Terms & Conditions
                </h2>
                {showTerms ? <ChevronUp className="h-5 w-5 text-purple-400" /> : <ChevronDown className="h-5 w-5 text-purple-400" />}
              </button>
              <AnimatePresence>
                {showTerms && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-4 space-y-3 text-sm text-gray-400">
                      <p>1. All tickets are non-transferable unless explicitly approved by the organizer.</p>
                      <p>2. Each QR code is valid for one-time entry only. Screenshots or duplicates will be rejected.</p>
                      <p>3. The organizer reserves the right to refuse entry or remove attendees for misconduct.</p>
                      <p>4. Age verification may be required at the venue entrance. Valid government-issued ID is mandatory.</p>
                      <p>5. The organizer is not responsible for any personal belongings lost or damaged at the venue.</p>
                      <p>6. In case of event cancellation due to unforeseen circumstances, refunds will be processed as per the refund policy.</p>
                      <p>7. By purchasing a ticket, you agree to being photographed/recorded for promotional purposes.</p>
                      <p>8. Refund requests must be submitted at least 48 hours before the event start time.</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* ─── Booking Sidebar ──────────────────────────────────── */}
          <div className="lg:col-span-1">
            <div className="card-neon sticky top-24">
              <h3 className="mb-6 text-2xl font-bold neon-glow flex items-center gap-2">
                <Ticket className="h-5 w-5" />
                Book Tickets
              </h3>

              {/* Ticket Categories */}
              <div className="mb-6 space-y-3">
                <label className="text-sm font-semibold text-gray-300">Select Ticket Type</label>
                {categories && categories.length > 0 ? (
                  categories.map((category) => {
                    const available = category.quantity - category.quantitySold;
                    const soldOut = available <= 0;
                    return (
                      <button
                        key={category.id}
                        onClick={() => {
                          if (!soldOut) {
                            setSelectedCategory(category.id);
                            setParticipants([]);
                          }
                        }}
                        disabled={soldOut}
                        className={`w-full rounded-lg p-4 text-left transition-all ${
                          soldOut
                            ? "opacity-50 cursor-not-allowed border border-gray-700"
                            : selectedCategory === category.id
                            ? "neon-border bg-purple-600/20"
                            : "border border-purple-500/20 hover:border-purple-500/50"
                        }`}
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-semibold">{category.name}</p>
                            {category.description && (
                              <p className="text-xs text-gray-400 mt-0.5">{category.description}</p>
                            )}
                          </div>
                          <p className="font-bold text-purple-400">₹{category.price}</p>
                        </div>
                        <p className={`text-xs mt-2 ${soldOut ? "text-red-400" : "text-gray-500"}`}>
                          {soldOut ? "SOLD OUT" : `${available} available`}
                        </p>
                      </button>
                    );
                  })
                ) : (
                  <p className="text-sm text-gray-500 text-center py-4">
                    No tickets available yet
                  </p>
                )}
              </div>

              {/* Participants */}
              {selectedCategory && (
                <div className="mb-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-semibold text-gray-300">
                      Participants ({participants.length}/6)
                    </label>
                    {participants.length < 6 && (
                      <button
                        onClick={addParticipant}
                        className="text-sm text-purple-400 hover:text-purple-300"
                      >
                        + Add
                      </button>
                    )}
                  </div>

                  <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
                    {participants.map((p, idx) => (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="glass rounded-lg p-3 space-y-2 relative"
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs text-purple-400 font-semibold">
                            Participant {idx + 1}
                          </span>
                          <button
                            onClick={() => removeParticipant(idx)}
                            className="text-gray-500 hover:text-red-400 transition-colors"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <Input
                          placeholder="Full Name *"
                          value={p.fullName}
                          onChange={(e) => updateParticipant(idx, "fullName", e.target.value)}
                          className="bg-white/5 border-purple-500/20 text-sm h-9"
                        />
                        <Input
                          placeholder="Email *"
                          type="email"
                          value={p.email}
                          onChange={(e) => updateParticipant(idx, "email", e.target.value)}
                          className="bg-white/5 border-purple-500/20 text-sm h-9"
                        />
                        <Input
                          placeholder="Phone *"
                          value={p.phone}
                          onChange={(e) => updateParticipant(idx, "phone", e.target.value)}
                          className="bg-white/5 border-purple-500/20 text-sm h-9"
                        />
                        <Input
                          placeholder="Registration ID *"
                          value={p.registrationId}
                          onChange={(e) => updateParticipant(idx, "registrationId", e.target.value)}
                          className="bg-white/5 border-purple-500/20 text-sm h-9"
                        />
                        <Input
                          placeholder="Stream / Department *"
                          value={p.stream}
                          onChange={(e) => updateParticipant(idx, "stream", e.target.value)}
                          className="bg-white/5 border-purple-500/20 text-sm h-9"
                        />
                      </motion.div>
                    ))}
                  </div>

                  {participants.length === 0 && (
                    <button
                      onClick={addParticipant}
                      className="w-full rounded-lg border border-purple-500/30 py-3 text-sm text-purple-400 hover:bg-purple-500/10 transition-colors"
                    >
                      + Add First Participant
                    </button>
                  )}
                </div>
              )}

              {/* Promo Code */}
              {selectedCategory && participants.length > 0 && (
                <div className="mb-6 space-y-3">
                  <label className="text-sm font-semibold text-gray-300">Promo Code</label>
                  <div className="flex gap-2">
                    <Input 
                      placeholder="Enter promo code" 
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      className="bg-white/5 border-purple-500/20 text-sm h-10 flex-1"
                      disabled={!!appliedPromo || validatePromo.isPending}
                    />
                    {!appliedPromo ? (
                      <Button onClick={handleApplyPromo} disabled={!promoCode || validatePromo.isPending} variant="outline" className="h-10 bg-purple-900/20 border-purple-500/30 text-purple-300 hover:bg-purple-900/40">
                        {validatePromo.isPending ? "..." : "Apply"}
                      </Button>
                    ) : (
                      <Button onClick={() => { setAppliedPromo(null); setPromoCode(""); }} variant="outline" className="h-10 bg-red-900/20 border-red-500/30 text-red-300 hover:bg-red-900/40">
                        Remove
                      </Button>
                    )}
                  </div>
                </div>
              )}

              {/* Price Summary */}
              {selectedCategory && participants.length > 0 && (() => {
                const selectedCategoryData = categories?.find((c) => c.id === selectedCategory);
                const basePrice = participants.length * (selectedCategoryData?.price ? parseFloat(selectedCategoryData.price.toString()) : 0);
                const discount = appliedPromo ? Math.round((basePrice * appliedPromo.discount_percentage) / 100) : 0;
                const finalPrice = basePrice - discount;

                return (
                  <div className="mb-6 space-y-2 border-t border-purple-500/20 pt-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">
                        {participants.length} × ₹{selectedCategoryData?.price}
                      </span>
                      <span>₹{basePrice.toFixed(2)}</span>
                    </div>
                    {appliedPromo && (
                      <div className="flex justify-between text-sm text-green-400">
                        <span>Discount ({appliedPromo.discount_percentage}%)</span>
                        <span>-₹{discount.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-lg font-bold">
                      <span>Total</span>
                      <span className="text-purple-400">₹{finalPrice.toFixed(2)}</span>
                    </div>
                  </div>
                );
              })()}

              {/* CTA */}
              <Button
                onClick={handleBooking}
                disabled={!selectedCategory || participants.length === 0 || createBooking.isPending}
                className="btn-neon w-full py-3"
              >
                {createBooking.isPending ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Processing...
                  </span>
                ) : (
                  "Proceed to Payment"
                )}
              </Button>

              {!isAuthenticated && (
                <a href={getLoginUrl()} className="block mt-3">
                  <Button className="btn-neon-outline w-full">Sign In to Book</Button>
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
