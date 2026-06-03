import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import {
  Music, LogOut, Plus, Edit2, Trash2, BarChart3, Zap, Eye, EyeOff,
  Users, Ticket, ChevronDown, ChevronUp, X, Sparkles, Save, Check,
  AlertCircle, Calendar, MapPin, DollarSign, TrendingUp, UserCheck,
  Tag, Download
} from "lucide-react";
import { toast } from "sonner";
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area,
} from "recharts";
import { motion, AnimatePresence } from "framer-motion";
import { uploadImageToFirebase } from "@/lib/upload";
import { Loader2 } from "lucide-react";

const BANNER_PRESETS = [
  { label: "DJ Stage", url: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=1200&q=80" },
  { label: "Techno Night", url: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=1200&q=80" },
  { label: "Laser Show", url: "https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=1200&q=80" },
  { label: "Crowd Neon", url: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80" },
];

const GALLERY_PRESETS = [
  "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80"
];

// ─── Event Form Modal ───────────────────────────────────────────────────────
function EventFormModal({
  event,
  onClose,
  onSuccess,
}: {
  event?: any;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const getInitialGallery = () => {
    if (!event?.galleryImages) return "";
    try {
      const parsed = JSON.parse(event.galleryImages);
      if (Array.isArray(parsed)) return parsed.join(", ");
      return event.galleryImages;
    } catch {
      return event.galleryImages;
    }
  };

  const [form, setForm] = useState({
    name: event?.name || "",
    description: event?.description || "",
    venue: event?.venue || "",
    city: event?.city || "",
    date: event?.date ? new Date(event.date).toISOString().slice(0, 16) : "",
    startTime: event?.startTime || "",
    endTime: event?.endTime || "",
    capacity: event?.capacity?.toString() || "",
    genre: event?.genre || "",
    highlights: event?.highlights || "",
    bannerImage: event?.bannerImage || "",
    galleryImages: getInitialGallery(),
    paymentScannerImage: event?.paymentScannerImage || "",
  });
  const [isUploadingBanner, setIsUploadingBanner] = useState(false);
  const [isUploadingGallery, setIsUploadingGallery] = useState(false);
  const [isUploadingScanner, setIsUploadingScanner] = useState(false);

  const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return;
    setIsUploadingBanner(true);
    try {
      const url = await uploadImageToFirebase(e.target.files[0]);
      setForm({ ...form, bannerImage: url });
      toast.success("Banner uploaded!");
    } catch (error) {
      toast.error("Failed to upload banner");
    } finally {
      setIsUploadingBanner(false);
    }
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return;
    setIsUploadingGallery(true);
    try {
      const urls = await Promise.all(
        Array.from(e.target.files).map(file => uploadImageToFirebase(file))
      );
      
      const currentUrls = form.galleryImages ? form.galleryImages.split(",").map(u => u.trim()).filter(Boolean) : [];
      const newGallery = [...currentUrls, ...urls].join(", ");
      setForm({ ...form, galleryImages: newGallery });
      toast.success(`${urls.length} images uploaded!`);
    } catch (error) {
      toast.error("Failed to upload gallery images");
    } finally {
      setIsUploadingGallery(false);
    }
  };

  const handleScannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return;
    setIsUploadingScanner(true);
    try {
      const url = await uploadImageToFirebase(e.target.files[0]);
      setForm({ ...form, paymentScannerImage: url });
      toast.success("Scanner image uploaded!");
    } catch (error) {
      toast.error("Failed to upload scanner image");
    } finally {
      setIsUploadingScanner(false);
    }
  };

  const createMutation = trpc.events.create.useMutation({
    onSuccess: () => { toast.success("Event created!"); onSuccess(); onClose(); },
    onError: (e) => toast.error(e.message),
  });

  const updateMutation = trpc.events.update.useMutation({
    onSuccess: () => { toast.success("Event updated!"); onSuccess(); onClose(); },
    onError: (e) => toast.error(e.message),
  });

  const handleSubmit = () => {
    if (!form.name || !form.venue || !form.date || !form.capacity) {
      toast.error("Please fill in all required fields");
      return;
    }

    let galleryImagesJson = "";
    if (form.galleryImages) {
      const urls = form.galleryImages.split(",").map((url: string) => url.trim()).filter(Boolean);
      galleryImagesJson = JSON.stringify(urls);
    }

    const data = {
      name: form.name,
      description: form.description || undefined,
      venue: form.venue,
      city: form.city || undefined,
      date: new Date(form.date),
      startTime: form.startTime || undefined,
      endTime: form.endTime || undefined,
      capacity: parseInt(form.capacity),
      genre: form.genre || undefined,
      highlights: form.highlights || undefined,
      bannerImage: form.bannerImage || undefined,
      galleryImages: galleryImagesJson || undefined,
      paymentScannerImage: form.paymentScannerImage || undefined,
    };

    if (event) {
      updateMutation.mutate({ id: event.id, ...data });
    } else {
      createMutation.mutate(data);
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="card-neon max-w-2xl w-full max-h-[85vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold">{event ? "Edit Event" : "Create New Event"}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white"><X className="h-5 w-5" /></button>
        </div>
        <div className="grid gap-4">
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Event Name *</label>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Summer Music Festival" className="bg-white/5 border-purple-500/20" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Venue *</label>
              <Input value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} placeholder="Central Arena" className="bg-white/5 border-purple-500/20" />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">City</label>
              <Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="Mumbai" className="bg-white/5 border-purple-500/20" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Date & Time *</label>
              <Input type="datetime-local" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="bg-white/5 border-purple-500/20" />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Capacity *</label>
              <Input type="number" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} placeholder="500" className="bg-white/5 border-purple-500/20" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Start Time</label>
              <Input value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} placeholder="8:00 PM" className="bg-white/5 border-purple-500/20" />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">End Time</label>
              <Input value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} placeholder="11:00 PM" className="bg-white/5 border-purple-500/20" />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Genre</label>
              <Input value={form.genre} onChange={(e) => setForm({ ...form, genre: e.target.value })} placeholder="EDM" className="bg-white/5 border-purple-500/20" />
            </div>
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Description</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Describe your event..." rows={4} className="w-full rounded-md bg-white/5 border border-purple-500/20 px-3 py-2 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500" />
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Highlights</label>
            <textarea value={form.highlights} onChange={(e) => setForm({ ...form, highlights: e.target.value })} placeholder="Key highlights..." rows={3} className="w-full rounded-md bg-white/5 border border-purple-500/20 px-3 py-2 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500" />
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1 block font-semibold text-purple-400">Event Main Photo / Banner URL</label>
            <div className="flex gap-2 mb-2">
              <Input value={form.bannerImage} onChange={(e) => setForm({ ...form, bannerImage: e.target.value })} placeholder="https://example.com/banner.jpg" className="bg-white/5 border-purple-500/20 flex-1" />
              <label className="relative cursor-pointer">
                <Input type="file" accept="image/*" onChange={handleBannerUpload} disabled={isUploadingBanner} className="hidden" />
                <Button type="button" variant="outline" disabled={isUploadingBanner} className="pointer-events-none whitespace-nowrap bg-purple-900/20 border-purple-500/30 text-purple-300">
                  {isUploadingBanner ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Plus className="h-4 w-4 mr-2" />}
                  Upload Image
                </Button>
              </label>
            </div>
            <div className="flex gap-2 flex-wrap items-center">
              <span className="text-[10px] text-gray-500">Presets:</span>
              {BANNER_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setForm({ ...form, bannerImage: preset.url })}
                  className="text-[10px] bg-purple-900/30 hover:bg-purple-900/60 border border-purple-500/30 rounded px-2 py-0.5 text-purple-300 transition-colors"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1 block font-semibold text-purple-400">Highlights Gallery Photos (comma-separated URLs)</label>
            <textarea value={form.galleryImages} onChange={(e) => setForm({ ...form, galleryImages: e.target.value })} placeholder="https://example.com/pic1.jpg, https://example.com/pic2.jpg" rows={2} className="w-full rounded-md bg-white/5 border border-purple-500/20 px-3 py-2 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 mb-2" />
            <div className="mb-2">
              <label className="relative cursor-pointer block w-full">
                <Input type="file" accept="image/*" multiple onChange={handleGalleryUpload} disabled={isUploadingGallery} className="hidden" />
                <Button type="button" variant="outline" disabled={isUploadingGallery} className="pointer-events-none w-full bg-purple-900/20 border-purple-500/30 text-purple-300">
                  {isUploadingGallery ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Plus className="h-4 w-4 mr-2" />}
                  Upload Multiple Images
                </Button>
              </label>
            </div>
            <div className="flex gap-2 items-center">
              <span className="text-[10px] text-gray-500">Presets:</span>
              <button
                type="button"
                onClick={() => setForm({ ...form, galleryImages: GALLERY_PRESETS.join(", ") })}
                className="text-[10px] bg-purple-900/30 hover:bg-purple-900/60 border border-purple-500/30 rounded px-2 py-0.5 text-purple-300 transition-colors"
              >
                Load Cyberpunk Images
              </button>
            </div>
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1 block font-semibold text-green-400">Payment Scanner QR Code (UPI)</label>
            <div className="flex gap-2 mb-2">
              <Input value={form.paymentScannerImage} onChange={(e) => setForm({ ...form, paymentScannerImage: e.target.value })} placeholder="https://example.com/qr-code.jpg" className="bg-white/5 border-purple-500/20 flex-1" />
              <label className="relative cursor-pointer">
                <Input type="file" accept="image/*" onChange={handleScannerUpload} disabled={isUploadingScanner} className="hidden" />
                <Button type="button" variant="outline" disabled={isUploadingScanner} className="pointer-events-none whitespace-nowrap bg-green-900/20 border-green-500/30 text-green-300">
                  {isUploadingScanner ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Plus className="h-4 w-4 mr-2" />}
                  Upload QR
                </Button>
              </label>
            </div>
            {form.paymentScannerImage && (
               <div className="w-16 h-16 rounded border border-green-500/30 overflow-hidden mt-2">
                 <img src={form.paymentScannerImage} alt="Scanner" className="w-full h-full object-cover" />
               </div>
            )}
          </div>
          <div className="flex gap-3 pt-2">
            <Button onClick={handleSubmit} disabled={isPending} className="btn-neon flex-1">
              {isPending ? "Saving..." : event ? "Update Event" : "Create Event"}
            </Button>
            <Button onClick={onClose} className="btn-neon-outline">Cancel</Button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Ticket Category Manager ────────────────────────────────────────────────
function TicketCategoryManager({ eventId }: { eventId: number }) {
  const [showAdd, setShowAdd] = useState(false);
  const [newCat, setNewCat] = useState({ name: "", description: "", price: "", quantity: "" });
  const { data: categories, refetch } = trpc.ticketCategories.getByEvent.useQuery(eventId);

  const createMutation = trpc.ticketCategories.create.useMutation({
    onSuccess: () => { toast.success("Category added!"); refetch(); setShowAdd(false); setNewCat({ name: "", description: "", price: "", quantity: "" }); },
    onError: (e) => toast.error(e.message),
  });

  const deleteMutation = trpc.ticketCategories.delete.useMutation({
    onSuccess: () => { toast.success("Category deleted!"); refetch(); },
    onError: (e) => toast.error(e.message),
  });

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-semibold text-gray-300">Ticket Categories</h4>
        <button onClick={() => setShowAdd(!showAdd)} className="text-xs text-purple-400 hover:text-purple-300">
          {showAdd ? "Cancel" : "+ Add Category"}
        </button>
      </div>
      {showAdd && (
        <div className="glass rounded-lg p-3 space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <Input value={newCat.name} onChange={(e) => setNewCat({ ...newCat, name: e.target.value })} placeholder="e.g. VIP" className="bg-white/5 border-purple-500/20 text-sm h-9" />
            <Input value={newCat.description} onChange={(e) => setNewCat({ ...newCat, description: e.target.value })} placeholder="Description" className="bg-white/5 border-purple-500/20 text-sm h-9" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Input type="number" value={newCat.price} onChange={(e) => setNewCat({ ...newCat, price: e.target.value })} placeholder="Price (₹)" className="bg-white/5 border-purple-500/20 text-sm h-9" />
            <Input type="number" value={newCat.quantity} onChange={(e) => setNewCat({ ...newCat, quantity: e.target.value })} placeholder="Quantity" className="bg-white/5 border-purple-500/20 text-sm h-9" />
          </div>
          <Button
            onClick={() => {
              if (!newCat.name || !newCat.price || !newCat.quantity) { toast.error("Fill all fields"); return; }
              createMutation.mutate({ eventId, name: newCat.name, description: newCat.description, price: parseFloat(newCat.price), quantity: parseInt(newCat.quantity) });
            }}
            disabled={createMutation.isPending}
            className="btn-neon text-xs w-full"
          >
            {createMutation.isPending ? "Adding..." : "Add Category"}
          </Button>
        </div>
      )}
      {categories?.map((cat) => (
        <div key={cat.id} className="flex items-center justify-between glass rounded-lg px-3 py-2">
          <div>
            <p className="text-sm font-semibold">{cat.name}</p>
            <p className="text-xs text-gray-400">₹{cat.price} · {cat.quantitySold}/{cat.quantity} sold</p>
          </div>
          <button onClick={() => { if (confirm("Delete this category?")) deleteMutation.mutate(cat.id); }} className="text-gray-500 hover:text-red-400">
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
      {(!categories || categories.length === 0) && !showAdd && (
        <p className="text-xs text-gray-500 text-center py-2">No ticket categories yet</p>
      )}
    </div>
  );
}

// ─── AI Content Generator ───────────────────────────────────────────────────
function AIContentGenerator({ event, onSuccess }: { event: any; onSuccess: () => void }) {
  const [form, setForm] = useState({
    eventName: event.name,
    eventType: event.genre || "DJ Event",
    eventDescription: event.description || "",
  });
  const [result, setResult] = useState<any>(null);

  const generateMutation = trpc.events.generateContent.useMutation({
    onSuccess: (data) => { setResult(data); toast.success("Content generated!"); onSuccess(); },
    onError: (e) => toast.error(e.message || "Failed to generate"),
  });

  return (
    <div className="space-y-4">
      <div className="grid gap-3">
        <Input value={form.eventName} onChange={(e) => setForm({ ...form, eventName: e.target.value })} placeholder="Event Name" className="bg-white/5 border-purple-500/20" />
        <Input value={form.eventType} onChange={(e) => setForm({ ...form, eventType: e.target.value })} placeholder="Event Type (e.g. DJ Festival)" className="bg-white/5 border-purple-500/20" />
        <textarea value={form.eventDescription} onChange={(e) => setForm({ ...form, eventDescription: e.target.value })} placeholder="Brief description..." rows={3} className="w-full rounded-md bg-white/5 border border-purple-500/20 px-3 py-2 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500" />
      </div>
      <Button
        onClick={() => generateMutation.mutate({ eventId: event.id, ...form })}
        disabled={generateMutation.isPending}
        className="btn-neon w-full flex items-center justify-center gap-2"
      >
        <Sparkles className="h-4 w-4" />
        {generateMutation.isPending ? "Generating..." : "Generate AI Content"}
      </Button>
      {result && (
        <div className="glass rounded-xl p-4 space-y-3">
          <h4 className="font-bold text-sm text-purple-400">Generated Content</h4>
          {result.summary && <div><p className="text-xs text-gray-400 mb-1">Summary</p><p className="text-sm">{result.summary}</p></div>}
          {result.highlights && <div><p className="text-xs text-gray-400 mb-1">Highlights</p><ul className="text-sm space-y-1">{(Array.isArray(result.highlights) ? result.highlights : [result.highlights]).map((h: string, i: number) => <li key={i}>• {h}</li>)}</ul></div>}
          {result.socialMedia && <div><p className="text-xs text-gray-400 mb-1">Social Media</p><p className="text-sm">{result.socialMedia}</p></div>}
          {result.seoDescription && <div><p className="text-xs text-gray-400 mb-1">SEO Description</p><p className="text-sm">{result.seoDescription}</p></div>}
          <p className="text-xs text-green-400 flex items-center gap-1"><Check className="h-3.5 w-3.5" /> Content saved to event</p>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// ADMIN DASHBOARD
// ═══════════════════════════════════════════════════════════════════════════════
export default function AdminDashboard() {
  const [, setLocation] = useLocation();
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<"overview" | "events" | "bookings" | "analytics" | "users" | "promo_codes" | "approvals">("overview");
  const [showEventForm, setShowEventForm] = useState(false);
  const [editEvent, setEditEvent] = useState<any>(null);
  const [expandedEvent, setExpandedEvent] = useState<number | null>(null);
  const [selectedAIEvent, setSelectedAIEvent] = useState<any>(null);

  const { data: events, isLoading: eventsLoading, refetch: refetchEvents } = trpc.events.adminList.useQuery();
  const { data: overallStats } = trpc.analytics.getOverallStats.useQuery();
  const { data: usersList } = trpc.users.list.useQuery();

  const logoutMutation = trpc.auth.logout.useMutation({
    onSuccess: () => { logout(); setLocation("/"); },
  });

  const deleteMutation = trpc.events.delete.useMutation({
    onSuccess: () => { toast.success("Event deleted"); refetchEvents(); },
    onError: (e) => toast.error(e.message),
  });

  const updateStatusMutation = trpc.events.update.useMutation({
    onSuccess: () => { toast.success("Status updated"); refetchEvents(); },
    onError: (e) => toast.error(e.message),
  });

  const stats = overallStats || { totalEvents: events?.length || 0, totalRevenue: 0, totalTicketsSold: 0, totalCheckIns: 0, totalBookings: 0 };

  // Chart data
  const revenueData = [
    { day: "Mon", revenue: 4200, tickets: 12 },
    { day: "Tue", revenue: 3800, tickets: 10 },
    { day: "Wed", revenue: 5100, tickets: 15 },
    { day: "Thu", revenue: 4600, tickets: 13 },
    { day: "Fri", revenue: 7200, tickets: 21 },
    { day: "Sat", revenue: 8900, tickets: 26 },
    { day: "Sun", revenue: 6500, tickets: 18 },
  ];
  const COLORS = ["#a855f7", "#3b82f6", "#06b6d4", "#ec4899", "#22c55e"];

  const navItems = [
    { id: "overview", label: "Overview", icon: BarChart3 },
    { id: "events", label: "Events", icon: Music },
    { id: "bookings", label: "Bookings", icon: Ticket },
    { id: "users", label: "Users", icon: Users },
    { id: "analytics", label: "Analytics", icon: TrendingUp },
    { id: "promo_codes", label: "Promo Codes", icon: Tag },
    { id: "approvals", label: "Approvals", icon: Check },
  ];

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Nav */}
      <nav className="border-b border-purple-500/20 bg-black/50 backdrop-blur-md sticky top-0 z-50">
        <div className="container flex items-center justify-between py-4">
          <button onClick={() => setLocation("/admin")} className="flex items-center gap-2 hover:text-purple-400 transition-colors">
            <Music className="h-6 w-6 text-purple-400" />
            <span className="text-xl font-bold neon-glow">PULSE Admin</span>
          </button>
          <div className="flex items-center gap-3">
            <Button onClick={() => setLocation("/verify")} className="btn-neon-outline text-sm">QR Scanner</Button>
            <Button onClick={() => logoutMutation.mutate()} className="btn-neon-outline text-sm flex items-center gap-2">
              <LogOut className="h-4 w-4" /> Logout
            </Button>
          </div>
        </div>
      </nav>

      <div className="container py-8">
        <div className="grid gap-8 lg:grid-cols-6">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="card-neon sticky top-24 space-y-2">
              <div className="pb-4 border-b border-purple-500/20 mb-2">
                <p className="text-xs text-gray-400">Admin</p>
                <p className="text-sm font-bold truncate">{user?.name || "Admin"}</p>
              </div>
              {navItems.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id as any)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg transition-all flex items-center gap-2 text-sm ${
                    activeTab === id ? "bg-purple-600/20 border border-purple-500/50 text-purple-300" : "hover:bg-purple-600/10 text-gray-400"
                  }`}
                >
                  <Icon className="h-4 w-4" /> {label}
                </button>
              ))}
            </div>
          </div>

          {/* Content */}
          <div className="lg:col-span-5">
            {/* ─── OVERVIEW ───────────────────────────────────────── */}
            {activeTab === "overview" && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-3xl font-bold neon-glow mb-2">Dashboard Overview</h2>
                  <p className="text-gray-400">Quick snapshot of your platform</p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    { label: "Total Events", value: stats.totalEvents, icon: Music, color: "text-purple-400" },
                    { label: "Total Bookings", value: stats.totalBookings, icon: Ticket, color: "text-blue-400" },
                    { label: "Revenue", value: `₹${stats.totalRevenue.toLocaleString()}`, icon: DollarSign, color: "text-cyan-400" },
                    { label: "Check-ins", value: stats.totalCheckIns, icon: UserCheck, color: "text-green-400" },
                  ].map((s, i) => (
                    <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="card-neon text-center">
                      <s.icon className={`mx-auto mb-2 h-8 w-8 ${s.color}`} />
                      <p className="text-xs text-gray-400 mb-1">{s.label}</p>
                      <p className={`text-3xl font-bold ${s.color}`}>{s.value}</p>
                    </motion.div>
                  ))}
                </div>
                {/* Mini revenue chart */}
                <div className="card-neon">
                  <h3 className="mb-4 text-lg font-bold">Revenue Trend</h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <AreaChart data={revenueData}>
                      <defs>
                        <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#a855f7" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#a855f7" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                      <XAxis dataKey="day" stroke="#666" />
                      <YAxis stroke="#666" />
                      <Tooltip contentStyle={{ backgroundColor: "#1a1a1a", border: "1px solid #a855f7", borderRadius: "8px" }} />
                      <Area type="monotone" dataKey="revenue" stroke="#a855f7" fill="url(#revGrad)" strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* ─── EVENTS ─────────────────────────────────────────── */}
            {activeTab === "events" && (
              <div className="space-y-6">
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div>
                    <h2 className="text-3xl font-bold neon-glow mb-2">Events Management</h2>
                    <p className="text-gray-400">Create and manage your events</p>
                  </div>
                  <Button onClick={() => { setEditEvent(null); setShowEventForm(true); }} className="btn-neon flex items-center gap-2">
                    <Plus className="h-4 w-4" /> New Event
                  </Button>
                </div>

                {eventsLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="h-12 w-12 animate-spin rounded-full border-4 border-purple-500/30 border-t-purple-500" />
                  </div>
                ) : events && events.length > 0 ? (
                  <div className="space-y-4">
                    {events.map((event) => (
                      <motion.div key={event.id} layout className="card-neon">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-3 mb-2 flex-wrap">
                              <h3 className="text-lg font-bold">{event.name}</h3>
                              <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                                event.status === "published" ? "bg-green-500/20 text-green-400" :
                                event.status === "archived" ? "bg-gray-500/20 text-gray-400" :
                                "bg-yellow-500/20 text-yellow-400"
                              }`}>
                                {event.status}
                              </span>
                            </div>
                            <div className="flex gap-4 text-sm text-gray-400 flex-wrap">
                              <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {event.venue}</span>
                              <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> {new Date(event.date).toLocaleDateString()}</span>
                              <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" /> {event.capacity}</span>
                            </div>
                          </div>
                          <div className="flex gap-2 flex-shrink-0">
                            {event.status === "draft" && (
                              <Button onClick={() => updateStatusMutation.mutate({ id: event.id, status: "published" })} className="btn-neon text-xs px-3 py-1.5 flex items-center gap-1">
                                <Eye className="h-3.5 w-3.5" /> Publish
                              </Button>
                            )}
                            {event.status === "published" && (
                              <Button onClick={() => updateStatusMutation.mutate({ id: event.id, status: "archived" })} className="btn-neon-outline text-xs px-3 py-1.5 flex items-center gap-1">
                                <EyeOff className="h-3.5 w-3.5" /> Archive
                              </Button>
                            )}
                            <Button onClick={() => { setEditEvent(event); setShowEventForm(true); }} className="btn-neon-outline text-xs px-3 py-1.5 flex items-center gap-1">
                              <Edit2 className="h-3.5 w-3.5" /> Edit
                            </Button>
                            <Button
                              onClick={() => { if (confirm(`Delete "${event.name}"?`)) deleteMutation.mutate(event.id); }}
                              className="btn-neon-outline text-xs px-3 py-1.5 flex items-center gap-1 hover:border-red-500/50 hover:text-red-400"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </div>

                        {/* Expandable Details */}
                        <button
                          onClick={() => setExpandedEvent(expandedEvent === event.id ? null : event.id)}
                          className="mt-3 text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1"
                        >
                          {expandedEvent === event.id ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                          {expandedEvent === event.id ? "Hide Details" : "Manage Tickets & AI Content"}
                        </button>

                        <AnimatePresence>
                          {expandedEvent === event.id && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              className="overflow-hidden"
                            >
                              <div className="mt-4 pt-4 border-t border-purple-500/20 grid gap-6 lg:grid-cols-2">
                                <TicketCategoryManager eventId={event.id} />
                                <div>
                                  <h4 className="text-sm font-semibold text-gray-300 mb-3 flex items-center gap-2">
                                    <Sparkles className="h-4 w-4 text-purple-400" /> AI Content Generator
                                  </h4>
                                  <AIContentGenerator event={event} onSuccess={refetchEvents} />
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 glass rounded-xl">
                    <Music className="mx-auto mb-4 h-16 w-16 text-purple-400/30" />
                    <p className="text-gray-400 mb-4">No events yet</p>
                    <Button onClick={() => { setEditEvent(null); setShowEventForm(true); }} className="btn-neon">Create Your First Event</Button>
                  </div>
                )}
              </div>
            )}

            {/* ─── BOOKINGS ───────────────────────────────────────── */}
            {activeTab === "bookings" && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-3xl font-bold neon-glow mb-2">Bookings</h2>
                  <p className="text-gray-400">View all event bookings across your events</p>
                </div>
                {events && events.length > 0 ? (
                  <div className="space-y-6">
                    {events.map((event) => (
                      <EventBookings key={event.id} event={event} />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 glass rounded-xl">
                    <p className="text-gray-400">No events to show bookings for</p>
                  </div>
                )}
              </div>
            )}

            {/* ─── USERS ──────────────────────────────────────────── */}
            {activeTab === "users" && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-3xl font-bold neon-glow mb-2">User Management</h2>
                  <p className="text-gray-400">All registered users</p>
                </div>
                {usersList && usersList.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="border-b border-purple-500/20">
                        <tr>
                          <th className="text-left py-3 px-4 text-gray-400 font-medium">Name</th>
                          <th className="text-left py-3 px-4 text-gray-400 font-medium">Email</th>
                          <th className="text-left py-3 px-4 text-gray-400 font-medium">Role</th>
                          <th className="text-left py-3 px-4 text-gray-400 font-medium">Joined</th>
                          <th className="text-left py-3 px-4 text-gray-400 font-medium">Last Active</th>
                        </tr>
                      </thead>
                      <tbody>
                        {usersList.map((u: any) => (
                          <tr key={u.id} className="border-b border-purple-500/10 hover:bg-purple-500/5">
                            <td className="py-3 px-4 font-medium">{u.name || "—"}</td>
                            <td className="py-3 px-4 text-gray-400">{u.email || "—"}</td>
                            <td className="py-3 px-4">
                              <span className={`px-2 py-0.5 rounded text-xs ${u.role === "admin" ? "bg-purple-500/20 text-purple-400" : "bg-blue-500/20 text-blue-400"}`}>
                                {u.role}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-gray-400">{new Date(u.createdAt).toLocaleDateString()}</td>
                            <td className="py-3 px-4 text-gray-400">{new Date(u.lastSignedIn).toLocaleDateString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-12 glass rounded-xl">
                    <Users className="mx-auto mb-4 h-16 w-16 text-purple-400/30" />
                    <p className="text-gray-400">No users yet</p>
                  </div>
                )}
              </div>
            )}

            {/* ─── ANALYTICS ──────────────────────────────────────── */}
            {activeTab === "analytics" && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-3xl font-bold neon-glow mb-2">Analytics</h2>
                  <p className="text-gray-400">Event performance and revenue insights</p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    { label: "Total Revenue", value: `₹${stats.totalRevenue.toLocaleString()}`, color: "text-purple-400" },
                    { label: "Tickets Sold", value: stats.totalTicketsSold, color: "text-blue-400" },
                    { label: "Check-ins", value: stats.totalCheckIns, color: "text-cyan-400" },
                    { label: "Conversion", value: stats.totalBookings > 0 ? `${((stats.totalCheckIns / stats.totalTicketsSold) * 100 || 0).toFixed(1)}%` : "—", color: "text-green-400" },
                  ].map((s, i) => (
                    <div key={i} className="card-neon text-center">
                      <p className="text-xs text-gray-400 mb-1">{s.label}</p>
                      <p className={`text-3xl font-bold ${s.color}`}>{s.value}</p>
                    </div>
                  ))}
                </div>
                <div className="grid gap-6 lg:grid-cols-2">
                  <div className="card-neon">
                    <h3 className="mb-4 text-lg font-bold">Revenue Trend</h3>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={revenueData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                        <XAxis dataKey="day" stroke="#666" />
                        <YAxis stroke="#666" />
                        <Tooltip contentStyle={{ backgroundColor: "#1a1a1a", border: "1px solid #a855f7", borderRadius: "8px" }} />
                        <Legend />
                        <Line type="monotone" dataKey="revenue" stroke="#a855f7" strokeWidth={2} dot={{ fill: "#a855f7" }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="card-neon">
                    <h3 className="mb-4 text-lg font-bold">Ticket Sales</h3>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={revenueData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                        <XAxis dataKey="day" stroke="#666" />
                        <YAxis stroke="#666" />
                        <Tooltip contentStyle={{ backgroundColor: "#1a1a1a", border: "1px solid #a855f7", borderRadius: "8px" }} />
                        <Bar dataKey="tickets" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                {/* Event-wise breakdown */}
                {events && events.length > 0 && (
                  <div className="card-neon">
                    <h3 className="mb-4 text-lg font-bold">Events Performance</h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead className="border-b border-purple-500/20">
                          <tr>
                            <th className="text-left py-2 px-3 text-gray-400">Event</th>
                            <th className="text-left py-2 px-3 text-gray-400">Date</th>
                            <th className="text-left py-2 px-3 text-gray-400">Status</th>
                            <th className="text-left py-2 px-3 text-gray-400">Capacity</th>
                          </tr>
                        </thead>
                        <tbody>
                          {events.map((e) => (
                            <tr key={e.id} className="border-b border-purple-500/10">
                              <td className="py-2 px-3 font-medium">{e.name}</td>
                              <td className="py-2 px-3 text-gray-400">{new Date(e.date).toLocaleDateString()}</td>
                              <td className="py-2 px-3">
                                <span className={`px-2 py-0.5 rounded text-xs ${e.status === "published" ? "bg-green-500/20 text-green-400" : "bg-yellow-500/20 text-yellow-400"}`}>{e.status}</span>
                              </td>
                              <td className="py-2 px-3 text-gray-400">{e.capacity}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ─── PROMO CODES ───────────────────────────────────────── */}
            {activeTab === "promo_codes" && (
              <PromoCodesTab />
            )}

            {/* 🔥 APPROVALS 🔥 */}
            {activeTab === "approvals" && (
              <ApprovalsTab />
            )}
          </div>
        </div>
      </div>

      {/* Event Form Modal */}
      <AnimatePresence>
        {showEventForm && (
          <EventFormModal
            event={editEvent}
            onClose={() => { setShowEventForm(false); setEditEvent(null); }}
            onSuccess={refetchEvents}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Event Bookings Sub-component ───────────────────────────────────────────
function EventBookings({ event }: { event: any }) {
  const [expanded, setExpanded] = useState(false);
  const { data: bookings } = trpc.bookings.adminList.useQuery({ eventId: event.id }, { enabled: expanded });

  const updateStatusMutation = trpc.bookings.updateStatus.useMutation({
    onSuccess: () => toast.success("Booking status updated"),
    onError: (e) => toast.error(e.message),
  });

  const { refetch: fetchExport, isFetching: isExporting } = trpc.bookings.adminExportBookings.useQuery({ eventId: event.id }, { enabled: false });

  const handleExport = async () => {
    const { data } = await fetchExport();
    if (data && data.length > 0) {
      const headers = Object.keys(data[0]).join(",");
      const rows = data.map(row => Object.values(row).map(val => `"${val}"`).join(","));
      const csv = [headers, ...rows].join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `bookings_event_${event.id}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } else {
      toast.error("No bookings available to export.");
    }
  };

  return (
    <div className="card-neon">
      <button onClick={() => setExpanded(!expanded)} className="w-full flex items-center justify-between text-left">
        <div>
          <h3 className="font-bold">{event.name}</h3>
          <p className="text-xs text-gray-400">{new Date(event.date).toLocaleDateString()} · {event.venue}</p>
        </div>
        {expanded ? <ChevronUp className="h-5 w-5 text-purple-400" /> : <ChevronDown className="h-5 w-5 text-purple-400" />}
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-4 pt-4 border-t border-purple-500/20">
              <div className="flex justify-end mb-3">
                <Button onClick={handleExport} disabled={isExporting} variant="outline" className="h-8 text-xs flex items-center gap-2 border-purple-500/30 text-purple-300 hover:bg-purple-900/40">
                  <Download className="h-3 w-3" />
                  {isExporting ? "Exporting..." : "Export to CSV"}
                </Button>
              </div>
              {bookings && bookings.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="border-b border-purple-500/20">
                      <tr>
                        <th className="text-left py-2 px-3 text-gray-400 text-xs">Booking ID</th>
                        <th className="text-left py-2 px-3 text-gray-400 text-xs">Qty</th>
                        <th className="text-left py-2 px-3 text-gray-400 text-xs">Amount</th>
                        <th className="text-left py-2 px-3 text-gray-400 text-xs">Status</th>
                        <th className="text-left py-2 px-3 text-gray-400 text-xs">Date</th>
                        <th className="text-left py-2 px-3 text-gray-400 text-xs">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bookings.map((b: any) => (
                        <tr key={b.id} className="border-b border-purple-500/10 hover:bg-purple-500/5">
                          <td className="py-2 px-3 font-mono text-purple-400 text-xs">{b.bookingId}</td>
                          <td className="py-2 px-3">{b.quantity}</td>
                          <td className="py-2 px-3">₹{b.totalPrice}</td>
                          <td className="py-2 px-3">
                            <span className={`px-2 py-0.5 rounded text-xs ${
                              b.status === "confirmed" ? "bg-green-500/20 text-green-400" :
                              b.status === "cancelled" ? "bg-red-500/20 text-red-400" :
                              "bg-yellow-500/20 text-yellow-400"
                            }`}>{b.status}</span>
                          </td>
                          <td className="py-2 px-3 text-xs text-gray-400">{new Date(b.createdAt).toLocaleDateString()}</td>
                          <td className="py-2 px-3">
                            {b.status === "pending" && (
                              <button
                                onClick={() => updateStatusMutation.mutate({ bookingId: b.id, status: "confirmed" })}
                                className="text-xs text-green-400 hover:text-green-300"
                              >
                                Confirm
                              </button>
                            )}
                            {b.status === "confirmed" && (
                              <span className="text-xs text-green-400 flex items-center gap-1">
                                <Check className="h-3 w-3" /> Confirmed
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-sm text-gray-500 text-center py-4">No bookings for this event yet</p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Promo Codes Tab Component ───────────────────────────────────────────
function PromoCodesTab() {
  const [code, setCode] = useState("");
  const [discount, setDiscount] = useState(10);
  const [maxUses, setMaxUses] = useState("");
  
  const trpcCtx = trpc.useUtils();
  const { data: promoCodes, isLoading } = trpc.promoCodes.getAll.useQuery();
  
  const createPromo = trpc.promoCodes.create.useMutation({
    onSuccess: () => {
      toast.success("Promo code created successfully");
      trpcCtx.promoCodes.getAll.invalidate();
      setCode("");
      setDiscount(10);
      setMaxUses("");
    },
    onError: (e) => toast.error(e.message)
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code) return;
    createPromo.mutate({
      code: code.toUpperCase(),
      discount_percentage: discount,
      max_uses: maxUses ? parseInt(maxUses) : null
    });
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold neon-glow mb-2">Promo Codes</h2>
      <p className="text-gray-400">Create and manage discount codes for events.</p>
      
      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-1">
          <form onSubmit={handleCreate} className="card-neon p-6 space-y-4">
            <h3 className="text-lg font-bold">Create New Code</h3>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Code</label>
              <Input required value={code} onChange={e => setCode(e.target.value.toUpperCase())} placeholder="e.g. EARLYBIRD20" className="bg-white/5 border-purple-500/30 uppercase text-white" />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Discount Percentage (%)</label>
              <Input type="number" min={1} max={100} required value={discount} onChange={e => setDiscount(parseInt(e.target.value))} className="bg-white/5 border-purple-500/30 text-white" />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Max Uses (optional)</label>
              <Input type="number" min={1} value={maxUses} onChange={e => setMaxUses(e.target.value)} placeholder="Unlimited" className="bg-white/5 border-purple-500/30 text-white" />
            </div>
            <Button type="submit" disabled={createPromo.isPending} className="btn-neon w-full">
              {createPromo.isPending ? "Creating..." : "Create Promo Code"}
            </Button>
          </form>
        </div>
        
        <div className="md:col-span-2">
          <div className="card-neon p-6">
            <h3 className="text-lg font-bold mb-4">Active Promo Codes</h3>
            {isLoading ? (
              <div className="flex justify-center p-8"><div className="w-8 h-8 animate-spin rounded-full border-2 border-purple-500/30 border-t-purple-500" /></div>
            ) : promoCodes && promoCodes.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="border-b border-purple-500/20 text-gray-400">
                    <tr>
                      <th className="text-left py-2 px-3">Code</th>
                      <th className="text-left py-2 px-3">Discount</th>
                      <th className="text-left py-2 px-3">Uses</th>
                      <th className="text-left py-2 px-3">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {promoCodes.map((promo: any) => {
                      const limitReached = promo.max_uses && promo.uses >= promo.max_uses;
                      return (
                        <tr key={promo.id} className="border-b border-purple-500/10 hover:bg-purple-500/5">
                          <td className="py-2 px-3 font-mono font-bold text-purple-400">{promo.code}</td>
                          <td className="py-2 px-3">{promo.discount_percentage}%</td>
                          <td className="py-2 px-3">{promo.uses} {promo.max_uses ? `/ ${promo.max_uses}` : ''}</td>
                          <td className="py-2 px-3">
                            <span className={`text-xs px-2 py-0.5 rounded ${limitReached ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'}`}>
                              {limitReached ? 'Limit Reached' : 'Active'}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-gray-400 text-sm text-center py-8">No promo codes created yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// 🔥 Approvals Tab Component 🔥
function ApprovalsTab() {
  const trpcCtx = trpc.useUtils();
  const { data: pendingBookings, isLoading } = trpc.bookings.getPendingBookings.useQuery();

  const approveMutation = trpc.bookings.approveBooking.useMutation({
    onSuccess: () => {
      toast.success("Booking approved! Tickets generated and emails sent.");
      trpcCtx.bookings.getPendingBookings.invalidate();
      trpcCtx.bookings.adminList.invalidate();
      trpcCtx.events.adminList.invalidate();
    },
    onError: (e) => toast.error(e.message),
  });

  const rejectMutation = trpc.bookings.rejectBooking.useMutation({
    onSuccess: () => {
      toast.success("Booking rejected.");
      trpcCtx.bookings.getPendingBookings.invalidate();
    },
    onError: (e) => toast.error(e.message),
  });

  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  if (isLoading) {
    return <div className="text-center py-10"><Loader2 className="h-8 w-8 animate-spin mx-auto text-purple-500" /></div>;
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold neon-glow">Pending Approvals</h2>
      </div>

      {!pendingBookings || pendingBookings.length === 0 ? (
        <div className="text-center py-20 card-neon">
          <Check className="mx-auto h-16 w-16 text-purple-500/30 mb-4" />
          <h3 className="text-2xl font-bold text-gray-300 mb-2">All Caught Up!</h3>
          <p className="text-gray-500">There are no pending bookings awaiting approval.</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {pendingBookings.map((booking: any) => (
            <div key={booking.id} className="card-neon flex flex-col">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-bold text-lg text-purple-300">{booking.bookingId}</h3>
                  <p className="text-sm text-gray-400">{booking.eventName}</p>
                </div>
                <span className="bg-yellow-500/20 text-yellow-400 text-xs px-2 py-1 rounded border border-yellow-500/30">
                  Pending
                </span>
              </div>
              
              <div className="mb-4 space-y-1">
                <p className="text-sm"><span className="text-gray-500">Amount:</span> <span className="font-bold text-green-400">₹{booking.totalPrice}</span></p>
                <p className="text-sm"><span className="text-gray-500">Date:</span> {new Date(booking.createdAt).toLocaleString()}</p>
              </div>

              {booking.paymentScreenshot ? (
                <div 
                  className="w-full h-32 bg-black/50 border border-purple-500/30 rounded-lg mb-4 overflow-hidden cursor-pointer group relative"
                  onClick={() => setSelectedImage(booking.paymentScreenshot)}
                >
                  <img src={booking.paymentScreenshot} alt="Payment Screenshot" className="w-full h-full object-cover group-hover:opacity-75 transition-opacity" />
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Eye className="h-8 w-8 text-white drop-shadow-md" />
                  </div>
                </div>
              ) : (
                <div className="w-full h-32 bg-black/50 border border-red-500/30 rounded-lg mb-4 flex items-center justify-center">
                  <p className="text-red-400 text-sm">No screenshot uploaded</p>
                </div>
              )}

              <div className="mt-auto flex gap-2">
                <Button 
                  onClick={() => approveMutation.mutate({ bookingId: booking.bookingId })}
                  disabled={approveMutation.isPending || rejectMutation.isPending}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                >
                  {approveMutation.isPending ? "..." : "Approve"}
                </Button>
                <Button 
                  onClick={() => rejectMutation.mutate({ bookingId: booking.bookingId })}
                  disabled={approveMutation.isPending || rejectMutation.isPending}
                  variant="outline"
                  className="flex-1 border-red-500/50 text-red-400 hover:bg-red-500/20"
                >
                  Reject
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Image Modal */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-4 backdrop-blur-sm"
            onClick={() => setSelectedImage(null)}
          >
            <div className="relative max-w-4xl max-h-[90vh] w-full h-full flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
              <Button 
                variant="outline" 
                size="icon" 
                className="absolute top-4 right-4 z-10 bg-black/50 border-white/20 hover:bg-white/20 text-white"
                onClick={() => setSelectedImage(null)}
              >
                <X className="h-5 w-5" />
              </Button>
              <img src={selectedImage} alt="Payment Screenshot Full" className="max-w-full max-h-full object-contain" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
