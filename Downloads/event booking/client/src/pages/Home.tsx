import { useState, useEffect } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import {
  Music,
  Zap,
  Ticket,
  Users,
  Calendar,
  MapPin,
  Star,
  Shield,
  Headphones,
  ChevronDown,
  ChevronUp,
  Menu,
  X,
  Instagram,
  Twitter,
  Youtube,
  Facebook,
  Sparkles,
  Clock,
  Globe,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// ─── Countdown Timer ────────────────────────────────────────────────────────
function CountdownUnit({ value, label }: { value: number; label: string }) {
  return (
    <div className="glass rounded-xl p-3 sm:p-4 text-center min-w-[70px] sm:min-w-[90px]">
      <AnimatePresence mode="popLayout">
        <motion.span
          key={value}
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 20, opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="block text-3xl sm:text-5xl font-bold text-purple-400"
          style={{ fontFamily: "Space Mono, monospace" }}
        >
          {String(value).padStart(2, "0")}
        </motion.span>
      </AnimatePresence>
      <p className="text-[10px] sm:text-xs text-gray-400 mt-1 uppercase tracking-wider">
        {label}
      </p>
    </div>
  );
}

function CountdownTimer({ targetDate }: { targetDate: string | Date }) {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    const calc = () => {
      const diff = new Date(targetDate).getTime() - Date.now();
      if (diff <= 0) {
        setExpired(true);
        return;
      }
      setTimeLeft({
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff % 86400000) / 3600000),
        minutes: Math.floor((diff % 3600000) / 60000),
        seconds: Math.floor((diff % 60000) / 1000),
      });
    };
    calc();
    const id = setInterval(calc, 1000);
    return () => clearInterval(id);
  }, [targetDate]);

  if (expired) {
    return (
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="text-center"
      >
        <p className="text-2xl font-bold text-neon neon-glow">🎉 Event Started!</p>
      </motion.div>
    );
  }

  return (
    <div className="flex gap-2 sm:gap-4 justify-center flex-wrap">
      <CountdownUnit value={timeLeft.days} label="Days" />
      <CountdownUnit value={timeLeft.hours} label="Hours" />
      <CountdownUnit value={timeLeft.minutes} label="Minutes" />
      <CountdownUnit value={timeLeft.seconds} label="Seconds" />
    </div>
  );
}

// ─── Particle Background ────────────────────────────────────────────────────
function ParticleBackground() {
  useEffect(() => {
    const canvas = document.getElementById("particle-canvas") as HTMLCanvasElement;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const particles: Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      r: number;
      color: string;
      alpha: number;
    }> = [];
    const colors = [
      "168, 85, 247",
      "59, 130, 246",
      "6, 182, 212",
      "236, 72, 153",
    ];

    for (let i = 0; i < 60; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: -(Math.random() * 0.5 + 0.2),
        r: Math.random() * 2.5 + 0.5,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: Math.random() * 0.6 + 0.2,
      });
    }

    // Equalizer bars
    const barCount = 32;
    const barHeights = new Array(barCount).fill(0).map(() => Math.random() * 40 + 10);
    const barTargets = new Array(barCount).fill(0).map(() => Math.random() * 60 + 10);

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw particles
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -10) {
          p.y = canvas.height + 10;
          p.x = Math.random() * canvas.width;
        }
        if (p.x < -10 || p.x > canvas.width + 10) {
          p.x = Math.random() * canvas.width;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
        ctx.fill();
      }

      // Draw equalizer bars at bottom
      const barWidth = canvas.width / barCount;
      for (let i = 0; i < barCount; i++) {
        // Smoothly animate toward targets
        barHeights[i] += (barTargets[i] - barHeights[i]) * 0.05;
        if (Math.random() < 0.02) {
          barTargets[i] = Math.random() * 80 + 5;
        }

        const gradient = ctx.createLinearGradient(
          0, canvas.height - barHeights[i], 0, canvas.height
        );
        gradient.addColorStop(0, "rgba(168, 85, 247, 0.4)");
        gradient.addColorStop(1, "rgba(168, 85, 247, 0.05)");
        ctx.fillStyle = gradient;
        ctx.fillRect(
          i * barWidth + 1,
          canvas.height - barHeights[i],
          barWidth - 2,
          barHeights[i]
        );
      }

      animId = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      id="particle-canvas"
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 1 }}
    />
  );
}

// ─── FAQ Accordion ──────────────────────────────────────────────────────────
const faqItems = [
  {
    q: "How do I purchase tickets?",
    a: "Browse events, select your preferred ticket category, add participant details (up to 6 per booking), and complete the payment. You'll receive your tickets with QR codes instantly.",
  },
  {
    q: "Can I book tickets for multiple people?",
    a: "Yes! Each booking supports up to 6 participants. You'll need to provide full name, email, and phone number for each attendee.",
  },
  {
    q: "How does entry verification work?",
    a: "Each ticket comes with a unique encrypted QR code. At the venue, staff will scan your QR code for one-time entry. Screenshots and duplicates won't work.",
  },
  {
    q: "What payment methods are accepted?",
    a: "We support UPI, Google Pay, PhonePe, Paytm, and all major credit/debit cards through our secure payment gateway.",
  },
  {
    q: "Can I get a refund?",
    a: "Refund policies vary by event. Please check the specific event's terms and conditions. Generally, refunds are available up to 48 hours before the event.",
  },
  {
    q: "Is my ticket transferable?",
    a: "Tickets are tied to the registered participant's details for security purposes. Contact our support team if you need to make changes.",
  },
];

function FAQItem({ item, isOpen, toggle }: { item: typeof faqItems[0]; isOpen: boolean; toggle: () => void }) {
  return (
    <motion.div
      className="border border-purple-500/20 rounded-xl overflow-hidden"
      layout
    >
      <button
        onClick={toggle}
        className="w-full flex items-center justify-between p-5 text-left hover:bg-purple-500/5"
      >
        <span className="font-semibold text-sm sm:text-base pr-4">{item.q}</span>
        {isOpen ? (
          <ChevronUp className="h-5 w-5 text-purple-400 flex-shrink-0" />
        ) : (
          <ChevronDown className="h-5 w-5 text-purple-400 flex-shrink-0" />
        )}
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <p className="px-5 pb-5 text-sm text-gray-400 leading-relaxed">{item.a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ─── Featured Artists Data ──────────────────────────────────────────────────
const featuredArtists = [
  { name: "DJ NOVA", genre: "Progressive House", color: "from-purple-600 to-pink-600" },
  { name: "BASS QUEEN", genre: "Dubstep / Bass", color: "from-blue-600 to-cyan-600" },
  { name: "ECHO MIND", genre: "Techno / Trance", color: "from-cyan-600 to-green-600" },
  { name: "NEON WOLF", genre: "EDM / Future Bass", color: "from-pink-600 to-purple-600" },
  { name: "PRISM", genre: "Deep House", color: "from-indigo-600 to-blue-600" },
  { name: "VOLTAGE", genre: "Drum & Bass", color: "from-yellow-600 to-red-600" },
];

// ─── Sponsors Data ──────────────────────────────────────────────────────────
const sponsors = [
  { name: "SonicWave Audio", tier: "Platinum" },
  { name: "NightVibe Studios", tier: "Platinum" },
  { name: "BeatDrop Records", tier: "Gold" },
  { name: "LumiTech Lighting", tier: "Gold" },
  { name: "UrbanBrew Co.", tier: "Silver" },
  { name: "CloudSync Media", tier: "Silver" },
  { name: "PulseWear", tier: "Silver" },
  { name: "ToneShift Labs", tier: "Silver" },
];

// ─── Highlights Data ────────────────────────────────────────────────────────
const highlights = [
  { icon: Headphones, title: "World-Class DJs", desc: "Experience performances from internationally acclaimed artists and rising stars.", color: "text-purple-400" },
  { icon: Sparkles, title: "Immersive Visuals", desc: "State-of-the-art LED walls, laser shows, and pyrotechnics synchronized to the beats.", color: "text-blue-400" },
  { icon: Users, title: "5000+ Capacity", desc: "Massive venues designed for the ultimate crowd experience with premium sound.", color: "text-cyan-400" },
  { icon: Shield, title: "Secure Entry", desc: "QR-based verification ensures only valid ticket holders gain access.", color: "text-pink-400" },
  { icon: Globe, title: "Multi-City Events", desc: "Events across major cities — catch the PULSE tour in a city near you.", color: "text-green-400" },
  { icon: Clock, title: "All-Night Events", desc: "Doors open at 8 PM and the beats don't stop until sunrise.", color: "text-yellow-400" },
];

// ═══════════════════════════════════════════════════════════════════════════════
// HOME PAGE
// ═══════════════════════════════════════════════════════════════════════════════
export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [scrolled, setScrolled] = useState(false);

  const { data: events } = trpc.events.list.useQuery();

  // Scroll detection for navbar
  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  // Next upcoming event for countdown
  const upcomingEvent = events
    ?.filter((e) => new Date(e.date) > new Date())
    ?.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())?.[0];

  const navLinks = [
    { label: "Events", action: () => setLocation("/events") },
    { label: "Artists", action: () => scrollToSection("artists") },
    { label: "Highlights", action: () => scrollToSection("highlights") },
    { label: "FAQ", action: () => scrollToSection("faq") },
  ];

  return (
    <div className="min-h-screen bg-black text-white overflow-x-hidden">
      {/* ─── Navigation ──────────────────────────────────────────── */}
      <nav
        className={`fixed top-0 left-0 right-0 z-50 border-b border-purple-500/20 transition-all duration-500 ${
          scrolled ? "bg-black/90 backdrop-blur-xl" : "bg-transparent"
        }`}
      >
        <div className="container flex items-center justify-between py-4">
          <button
            onClick={() => setLocation("/")}
            className="flex items-center gap-2"
          >
            <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-gradient-to-br from-orange-500 to-blue-600">
              <img src="https://www.lpu.in/images/logo/logo.png" alt="LPU Logo" className="h-6 w-6 object-contain" />
            </div>
            <span className="text-2xl font-bold font-mono text-white">Pulse Events</span>
          </button>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <button
                key={link.label}
                onClick={link.action}
                className="text-sm font-medium text-gray-300 hover:text-purple-400 transition-colors"
              >
                {link.label}
              </button>
            ))}
            {isAuthenticated ? (
              <Button onClick={() => setLocation("/dashboard")} className="btn-neon text-sm">
                Dashboard
              </Button>
            ) : (
              <a href={getLoginUrl()}>
                <Button className="btn-neon text-sm">Sign In</Button>
              </a>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden text-white"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden bg-black/95 backdrop-blur-xl border-t border-purple-500/20"
            >
              <div className="container py-6 space-y-4">
                {navLinks.map((link) => (
                  <button
                    key={link.label}
                    onClick={link.action}
                    className="block w-full text-left text-lg font-medium text-gray-300 hover:text-purple-400 py-2"
                  >
                    {link.label}
                  </button>
                ))}
                {isAuthenticated ? (
                  <Button onClick={() => setLocation("/dashboard")} className="btn-neon w-full mt-4">
                    Dashboard
                  </Button>
                ) : (
                  <a href={getLoginUrl()} className="block">
                    <Button className="btn-neon w-full mt-4">Sign In</Button>
                  </a>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* ─── Hero Section ────────────────────────────────────────── */}
      <section className="relative min-h-screen overflow-hidden bg-black flex items-center">
        <div className="hero-gradient absolute inset-0" />
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 h-96 w-96 rounded-full bg-purple-600/20 blur-[120px] animate-pulse" />
          <div className="absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-blue-600/20 blur-[120px] animate-pulse" style={{ animationDelay: "2s" }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-64 w-64 rounded-full bg-cyan-600/10 blur-[100px] animate-pulse" style={{ animationDelay: "4s" }} />
        </div>
        <ParticleBackground />

        <div className="relative z-10 mx-auto max-w-6xl px-4 py-32 text-center w-full">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="space-y-6"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="inline-block mb-4"
            >
              <span className="glass px-4 py-2 text-sm text-purple-300 inline-flex items-center gap-2">
                <Sparkles className="h-4 w-4" />
                Premium DJ Events & Nightlife
              </span>
            </motion.div>

            <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold leading-tight">
              <span className="text-neon">EXPERIENCE</span>
              <br />
              <span className="neon-glow">THE PULSE</span>
            </h1>
            <p className="max-w-2xl mx-auto text-lg sm:text-xl text-gray-300">
              Discover the hottest DJ events and nightlife experiences. Book your
              tickets now and join thousands of music lovers.
            </p>
            <div className="flex gap-4 justify-center pt-6 flex-wrap">
              <Button
                onClick={() => setLocation("/events")}
                className="btn-neon px-8 py-3 text-lg"
              >
                Explore Events
              </Button>
              <Button
                onClick={() => scrollToSection("highlights")}
                className="btn-neon-outline px-8 py-3 text-lg"
              >
                Learn More
              </Button>
            </div>
          </motion.div>

          {/* Scroll indicator */}
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="absolute bottom-8 left-1/2 -translate-x-1/2"
          >
            <ChevronDown className="h-6 w-6 text-purple-400/60" />
          </motion.div>
        </div>
      </section>

      {/* ─── Countdown Timer Section ─────────────────────────────── */}
      {upcomingEvent && (
        <section className="py-16 bg-gradient-to-b from-black via-purple-950/10 to-black">
          <div className="container text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <p className="text-sm text-purple-400 uppercase tracking-widest mb-2">Next Event</p>
              <h2 className="text-3xl sm:text-4xl font-bold neon-glow mb-2">{upcomingEvent.name}</h2>
              <p className="text-gray-400 mb-8">
                {upcomingEvent.venue} • {new Date(upcomingEvent.date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
              </p>
              <CountdownTimer targetDate={upcomingEvent.date} />
              <Button
                onClick={() => setLocation(`/events/${upcomingEvent.id}`)}
                className="btn-neon mt-8"
              >
                Get Tickets
              </Button>
            </motion.div>
          </div>
        </section>
      )}

      {/* ─── Featured Events ─────────────────────────────────────── */}
      <section className="section-padding bg-gradient-to-b from-black to-purple-950/20">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="mb-4 text-3xl sm:text-4xl font-bold neon-glow">Featured Events</h2>
            <p className="mb-12 text-gray-400">Upcoming performances from top DJs and artists</p>
          </motion.div>

          <div className="grid-responsive">
            {(events && events.length > 0 ? events.slice(0, 4) : []).map((event, i) => (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="card-neon group cursor-pointer flex flex-col"
                onClick={() => setLocation(`/events/${event.id}`)}
              >
                <div className="mb-4 h-48 rounded-lg bg-gradient-to-br from-purple-600/20 to-blue-600/20 flex items-center justify-center overflow-hidden">
                  {event.bannerImage ? (
                    <img
                      src={event.bannerImage}
                      alt={event.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  ) : (
                    <Music className="h-16 w-16 text-purple-400/50 group-hover:text-purple-400 transition-colors" />
                  )}
                </div>
                <h3 className="mb-1 text-lg font-bold group-hover:text-purple-400 transition-colors">
                  {event.name}
                </h3>
                <div className="mb-3 space-y-1 text-sm text-gray-400 flex-1">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 text-purple-400" />
                    <span className="truncate">{event.venue}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-3.5 w-3.5 text-blue-400" />
                    <span>{new Date(event.date).toLocaleDateString()}</span>
                  </div>
                </div>
                {event.genre && (
                  <span className="inline-block mb-3 px-2 py-1 text-xs rounded-full bg-purple-500/20 text-purple-300 w-fit">
                    {event.genre}
                  </span>
                )}
                <Button
                  className="btn-neon w-full text-sm mt-auto"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLocation(`/events/${event.id}`);
                  }}
                >
                  Book Now
                </Button>
              </motion.div>
            ))}

            {/* Show placeholders if no events */}
            {(!events || events.length === 0) &&
              [1, 2, 3, 4].map((i) => (
                <div key={i} className="card-neon group cursor-pointer">
                  <div className="mb-4 h-48 rounded-lg bg-gradient-to-br from-purple-600/20 to-blue-600/20 flex items-center justify-center animate-pulse">
                    <Music className="h-16 w-16 text-purple-400/30" />
                  </div>
                  <div className="h-5 bg-purple-500/10 rounded mb-3 animate-pulse" />
                  <div className="h-4 bg-purple-500/10 rounded w-2/3 mb-4 animate-pulse" />
                  <Button className="btn-neon w-full text-sm" onClick={() => setLocation("/events")}>
                    Browse Events
                  </Button>
                </div>
              ))}
          </div>

          {events && events.length > 4 && (
            <div className="text-center mt-8">
              <Button onClick={() => setLocation("/events")} className="btn-neon-outline">
                View All Events →
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* ─── Featured Artists ────────────────────────────────────── */}
      <section id="artists" className="section-padding bg-black">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="mb-4 text-3xl sm:text-4xl font-bold neon-glow text-center">Featured Artists</h2>
            <p className="mb-12 text-gray-400 text-center">World-class DJs bringing the heat</p>
          </motion.div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredArtists.map((artist, i) => (
              <motion.div
                key={artist.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                whileHover={{ scale: 1.03, y: -5 }}
                className="card-neon text-center group cursor-pointer"
              >
                <div className={`mx-auto mb-4 w-24 h-24 rounded-full bg-gradient-to-br ${artist.color} flex items-center justify-center group-hover:shadow-[0_0_30px_rgba(168,85,247,0.4)] transition-shadow duration-500`}>
                  <Headphones className="h-10 w-10 text-white" />
                </div>
                <h3 className="text-xl font-bold mb-1 group-hover:text-purple-400 transition-colors">
                  {artist.name}
                </h3>
                <p className="text-sm text-gray-400">{artist.genre}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Event Highlights ────────────────────────────────────── */}
      <section id="highlights" className="section-padding bg-gradient-to-b from-black via-purple-950/10 to-black">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="mb-4 text-3xl sm:text-4xl font-bold neon-glow text-center">Why Choose PULSE</h2>
            <p className="mb-12 text-gray-400 text-center">The ultimate event experience, from start to finish</p>
          </motion.div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {highlights.map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="glass rounded-xl p-6 hover:border-purple-500/40 transition-all duration-500 group"
              >
                <item.icon className={`mb-4 h-10 w-10 ${item.color} group-hover:scale-110 transition-transform`} />
                <h3 className="mb-2 text-lg font-bold">{item.title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Ticket Categories Preview ───────────────────────────── */}
      <section className="section-padding bg-black">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <h2 className="mb-4 text-3xl sm:text-4xl font-bold neon-glow">Ticket Tiers</h2>
            <p className="mb-12 text-gray-400">Choose the experience that fits your vibe</p>
          </motion.div>

          <div className="grid gap-6 md:grid-cols-3 max-w-4xl mx-auto">
            {[
              { tier: "General", price: "₹499", features: ["Entry Access", "General Standing Area", "Community Zone"], color: "border-gray-500/30", glow: "" },
              { tier: "VIP", price: "₹1,999", features: ["Priority Entry", "VIP Lounge Access", "Complimentary Drinks", "Meet & Greet"], color: "border-purple-500/50", glow: "shadow-[0_0_30px_rgba(168,85,247,0.2)]", badge: "Most Popular" },
              { tier: "Early Bird", price: "₹299", features: ["Entry Access", "Limited Availability", "Best Value"], color: "border-blue-500/30", glow: "" },
            ].map((ticket, i) => (
              <motion.div
                key={ticket.tier}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className={`glass rounded-xl p-6 border ${ticket.color} ${ticket.glow} relative`}
              >
                {ticket.badge && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-purple-600 px-3 py-1 rounded-full text-xs font-bold">
                    {ticket.badge}
                  </span>
                )}
                <h3 className="text-xl font-bold mb-2">{ticket.tier}</h3>
                <p className="text-3xl font-bold text-purple-400 mb-4">{ticket.price}</p>
                <ul className="space-y-2 text-sm text-gray-300 mb-6">
                  {ticket.features.map((f) => (
                    <li key={f} className="flex items-center gap-2">
                      <Star className="h-3.5 w-3.5 text-purple-400" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Button
                  onClick={() => setLocation("/events")}
                  className={i === 1 ? "btn-neon w-full" : "btn-neon-outline w-full"}
                >
                  Get Tickets
                </Button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Sponsors ────────────────────────────────────────────── */}
      <section className="section-padding bg-gradient-to-b from-black via-purple-950/10 to-black">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <h2 className="mb-4 text-3xl sm:text-4xl font-bold neon-glow">Our Partners</h2>
            <p className="mb-12 text-gray-400">Powered by industry leaders</p>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {sponsors.map((s, i) => (
              <motion.div
                key={s.name}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                whileHover={{ scale: 1.05 }}
                className="glass rounded-xl p-6 flex flex-col items-center justify-center text-center group cursor-default"
              >
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-purple-600/20 to-blue-600/20 flex items-center justify-center mb-3 group-hover:from-purple-600/40 group-hover:to-blue-600/40 transition-all">
                  <Zap className="h-6 w-6 text-purple-400" />
                </div>
                <p className="text-sm font-semibold">{s.name}</p>
                <p className="text-xs text-purple-400 mt-1">{s.tier}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── FAQ Section ─────────────────────────────────────────── */}
      <section id="faq" className="section-padding bg-black">
        <div className="container max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <h2 className="mb-4 text-3xl sm:text-4xl font-bold neon-glow">FAQ</h2>
            <p className="mb-12 text-gray-400">Everything you need to know</p>
          </motion.div>

          <div className="space-y-3">
            {faqItems.map((item, i) => (
              <FAQItem
                key={i}
                item={item}
                isOpen={openFaq === i}
                toggle={() => setOpenFaq(openFaq === i ? null : i)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA Section ─────────────────────────────────────────── */}
      <section className="py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-950/50 via-blue-950/30 to-purple-950/50" />
        <div className="absolute inset-0">
          <div className="absolute top-0 left-1/4 w-64 h-64 bg-purple-600/20 rounded-full blur-[100px]" />
          <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-blue-600/20 rounded-full blur-[100px]" />
        </div>
        <div className="container relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="mb-6 text-3xl sm:text-4xl font-bold neon-glow">
              Ready to Experience the Pulse?
            </h2>
            <p className="mb-8 text-lg text-gray-300 max-w-xl mx-auto">
              Join our community of thousands and never miss a beat. Book your next unforgettable night.
            </p>
            {isAuthenticated ? (
              <Button onClick={() => setLocation("/events")} className="btn-neon px-8 py-3 text-lg">
                Browse Events Now
              </Button>
            ) : (
              <a href={getLoginUrl()}>
                <Button className="btn-neon px-8 py-3 text-lg">Get Started</Button>
              </a>
            )}
          </motion.div>
        </div>
      </section>

      {/* ─── Footer ──────────────────────────────────────────────── */}
      <footer className="border-t border-purple-500/20 bg-black py-12">
        <div className="container">
          <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-4">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Music className="h-6 w-6 text-purple-400" />
                <span className="text-xl font-bold neon-glow">PULSE</span>
              </div>
              <p className="text-sm text-gray-400 mb-4">
                The ultimate DJ event booking platform. Premium events, seamless ticketing.
              </p>
              <div className="flex gap-3">
                {[Instagram, Twitter, Youtube, Facebook].map((Icon, i) => (
                  <button
                    key={i}
                    className="w-9 h-9 rounded-lg glass flex items-center justify-center hover:border-purple-500/50 transition-colors"
                  >
                    <Icon className="h-4 w-4 text-gray-400 hover:text-purple-400 transition-colors" />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <h4 className="mb-4 font-bold text-sm uppercase tracking-wider">Events</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>
                  <button onClick={() => setLocation("/events")} className="hover:text-purple-400 transition-colors">
                    Browse Events
                  </button>
                </li>
                <li>
                  <button onClick={() => setLocation("/dashboard")} className="hover:text-purple-400 transition-colors">
                    My Bookings
                  </button>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="mb-4 font-bold text-sm uppercase tracking-wider">Support</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><button className="hover:text-purple-400 transition-colors">Help Center</button></li>
                <li><button className="hover:text-purple-400 transition-colors">Contact Us</button></li>
                <li><button onClick={() => scrollToSection("faq")} className="hover:text-purple-400 transition-colors">FAQ</button></li>
              </ul>
            </div>
            <div>
              <h4 className="mb-4 font-bold text-sm uppercase tracking-wider">Legal</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><button className="hover:text-purple-400 transition-colors">Terms of Service</button></li>
                <li><button className="hover:text-purple-400 transition-colors">Privacy Policy</button></li>
                <li><button className="hover:text-purple-400 transition-colors">Refund Policy</button></li>
              </ul>
            </div>
          </div>
          <div className="mt-8 border-t border-purple-500/20 pt-8 text-center text-sm text-gray-500">
            <p>&copy; 2026 PULSE. All rights reserved. Built with ❤️ for the music community.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
