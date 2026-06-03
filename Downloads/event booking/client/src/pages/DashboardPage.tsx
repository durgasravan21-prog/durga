import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import QRCodeDisplay from "@/components/QRCodeDisplay";
import {
  Music, LogOut, Download, QrCode, Calendar, User, Ticket,
  CreditCard, Settings, ChevronDown, ChevronUp, Save, X,
} from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

export default function DashboardPage() {
  const [, setLocation] = useLocation();
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<"tickets" | "bookings" | "payments" | "profile">("tickets");
  const [expandedTicket, setExpandedTicket] = useState<number | null>(null);
  const [profileForm, setProfileForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: (user as any)?.phone || "",
  });

  const { data: tickets, isLoading: ticketsLoading } = trpc.tickets.myTickets.useQuery();
  const { data: bookings, isLoading: bookingsLoading } = trpc.bookings.myBookings.useQuery();
  const { data: payments, isLoading: paymentsLoading } = trpc.payments.myPayments.useQuery();

  const logoutMutation = trpc.auth.logout.useMutation({
    onSuccess: () => { logout(); setLocation("/"); },
  });

  const updateProfileMutation = trpc.users.updateProfile.useMutation({
    onSuccess: () => toast.success("Profile updated!"),
    onError: (e) => toast.error(e.message),
  });

  const navItems = [
    { id: "tickets", label: "My Tickets", icon: QrCode, count: tickets?.length },
    { id: "bookings", label: "Bookings", icon: Calendar, count: bookings?.length },
    { id: "payments", label: "Payments", icon: CreditCard, count: payments?.length },
    { id: "profile", label: "Profile", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Navigation */}
      <nav className="border-b border-purple-500/20 bg-black/50 backdrop-blur-md sticky top-0 z-50">
        <div className="container flex items-center justify-between py-4">
          <button onClick={() => setLocation("/dashboard")} className="flex items-center gap-2 hover:text-purple-400 transition-colors">
            <Music className="h-6 w-6 text-purple-400" />
            <span className="text-xl font-bold neon-glow">PULSE</span>
          </button>
          <div className="flex items-center gap-3">
            <Button onClick={() => setLocation("/events")} className="btn-neon-outline text-sm">Browse Events</Button>
            <Button onClick={() => logoutMutation.mutate()} className="btn-neon-outline text-sm flex items-center gap-2">
              <LogOut className="h-4 w-4" /> Logout
            </Button>
          </div>
        </div>
      </nav>

      <div className="container py-8 sm:py-12">
        <div className="grid gap-8 lg:grid-cols-4">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="card-neon sticky top-24 space-y-2">
              <div className="pb-4 border-b border-purple-500/20 mb-2">
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-600/30 to-blue-600/30 flex items-center justify-center mx-auto mb-3">
                  <User className="h-7 w-7 text-purple-400" />
                </div>
                <p className="text-center text-sm font-bold">{user?.name || "User"}</p>
                <p className="text-center text-xs text-gray-500">{user?.email}</p>
              </div>

              {navItems.map(({ id, label, icon: Icon, count }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id as any)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg transition-all flex items-center justify-between text-sm ${
                    activeTab === id
                      ? "bg-purple-600/20 border border-purple-500/50 text-purple-300"
                      : "hover:bg-purple-600/10 text-gray-400"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Icon className="h-4 w-4" /> {label}
                  </span>
                  {count !== undefined && count > 0 && (
                    <span className="text-xs bg-purple-500/20 text-purple-400 px-1.5 py-0.5 rounded-full">
                      {count}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* ─── TICKETS ─────────────────────────────────── */}
            {activeTab === "tickets" && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-3xl font-bold neon-glow mb-2">My Tickets</h2>
                  <p className="text-gray-400">View your event tickets and QR codes</p>
                </div>

                {ticketsLoading ? (
                  <LoadingSpinner />
                ) : tickets && tickets.length > 0 ? (
                  <div className="space-y-4">
                    {tickets.map((ticket: any) => (
                      <motion.div
                        key={ticket.id}
                        layout
                        className="card-neon"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <QrCode className="h-5 w-5 text-purple-400" />
                              <span className="font-mono text-sm text-purple-400">{ticket.ticketId}</span>
                            </div>
                            <div className="flex items-center gap-3 flex-wrap">
                              <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                                ticket.status === "valid" ? "bg-green-500/20 text-green-400" :
                                ticket.status === "used" ? "bg-gray-500/20 text-gray-400" :
                                "bg-red-500/20 text-red-400"
                              }`}>
                                {ticket.status.toUpperCase()}
                              </span>
                              {ticket.usedAt && (
                                <span className="text-xs text-gray-500">
                                  Used: {new Date(ticket.usedAt).toLocaleString()}
                                </span>
                              )}
                            </div>
                          </div>
                          <button
                            onClick={() => setExpandedTicket(expandedTicket === ticket.id ? null : ticket.id)}
                            className="btn-neon-outline text-xs flex items-center gap-1 px-3 py-1.5"
                          >
                            <QrCode className="h-3.5 w-3.5" />
                            {expandedTicket === ticket.id ? "Hide QR" : "Show QR"}
                          </button>
                        </div>

                        <AnimatePresence>
                          {expandedTicket === ticket.id && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              className="overflow-hidden"
                            >
                              <div className="mt-4 pt-4 border-t border-purple-500/20 flex justify-center">
                                <QRCodeDisplay
                                  data={ticket.qrCode || JSON.stringify({ ticketId: ticket.ticketId })}
                                  size={200}
                                  label="Scan at venue for entry"
                                />
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <EmptyState icon={QrCode} text="No tickets yet" action={() => setLocation("/events")} actionText="Book Your First Ticket" />
                )}
              </div>
            )}

            {/* ─── BOOKINGS ────────────────────────────────── */}
            {activeTab === "bookings" && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-3xl font-bold neon-glow mb-2">My Bookings</h2>
                  <p className="text-gray-400">View all your event bookings</p>
                </div>

                {bookingsLoading ? (
                  <LoadingSpinner />
                ) : bookings && bookings.length > 0 ? (
                  <div className="space-y-4">
                    {bookings.map((booking: any) => (
                      <motion.div
                        key={booking.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="card-neon cursor-pointer hover:border-purple-500/60"
                        onClick={() => setLocation(`/confirmation/${booking.bookingId}`)}
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <p className="font-mono text-sm text-purple-400 mb-1">{booking.bookingId}</p>
                            <p className="text-sm text-gray-400">
                              {booking.quantity} ticket{booking.quantity > 1 ? "s" : ""}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-bold text-purple-400">₹{booking.totalPrice}</p>
                            <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                              booking.status === "confirmed" ? "bg-green-500/20 text-green-400" :
                              booking.status === "pending" ? "bg-yellow-500/20 text-yellow-400" :
                              "bg-red-500/20 text-red-400"
                            }`}>
                              {booking.status.toUpperCase()}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-xs text-gray-500">
                          <span>Booked: {new Date(booking.createdAt).toLocaleDateString()}</span>
                          <span className="text-purple-400">View Details →</span>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <EmptyState icon={Calendar} text="No bookings yet" action={() => setLocation("/events")} actionText="Book an Event" />
                )}
              </div>
            )}

            {/* ─── PAYMENTS ────────────────────────────────── */}
            {activeTab === "payments" && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-3xl font-bold neon-glow mb-2">Payment History</h2>
                  <p className="text-gray-400">View all your transactions</p>
                </div>

                {paymentsLoading ? (
                  <LoadingSpinner />
                ) : payments && payments.length > 0 ? (
                  <div className="space-y-4">
                    {payments.map((payment: any) => (
                      <div key={payment.id} className="card-neon">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="text-sm font-medium mb-1">
                              {payment.paymentMethod || "Payment"}
                            </p>
                            <p className="text-xs text-gray-500">
                              {new Date(payment.createdAt).toLocaleDateString("en-IN", {
                                day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit"
                              })}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-bold text-purple-400">₹{payment.amount}</p>
                            <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                              payment.status === "completed" ? "bg-green-500/20 text-green-400" :
                              payment.status === "failed" ? "bg-red-500/20 text-red-400" :
                              "bg-yellow-500/20 text-yellow-400"
                            }`}>
                              {payment.status.toUpperCase()}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <EmptyState icon={CreditCard} text="No payments yet" />
                )}
              </div>
            )}

            {/* ─── PROFILE ─────────────────────────────────── */}
            {activeTab === "profile" && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-3xl font-bold neon-glow mb-2">Profile Settings</h2>
                  <p className="text-gray-400">Manage your account details</p>
                </div>

                <div className="card-neon max-w-xl">
                  <div className="flex items-center gap-4 mb-6 pb-6 border-b border-purple-500/20">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-600/30 to-blue-600/30 flex items-center justify-center">
                      <User className="h-8 w-8 text-purple-400" />
                    </div>
                    <div>
                      <p className="font-bold text-lg">{user?.name || "User"}</p>
                      <p className="text-sm text-gray-400">{user?.email}</p>
                      <p className="text-xs text-purple-400 mt-1">
                        {(user as any)?.role === "admin" ? "Administrator" : "Member"}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="text-xs text-gray-400 mb-1 block">Full Name</label>
                      <Input
                        value={profileForm.name}
                        onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                        className="bg-white/5 border-purple-500/20"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-gray-400 mb-1 block">Email</label>
                      <Input
                        type="email"
                        value={profileForm.email}
                        onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                        className="bg-white/5 border-purple-500/20"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-gray-400 mb-1 block">Phone</label>
                      <Input
                        value={profileForm.phone}
                        onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                        placeholder="+91 XXXXX XXXXX"
                        className="bg-white/5 border-purple-500/20"
                      />
                    </div>
                    <Button
                      onClick={() => updateProfileMutation.mutate(profileForm)}
                      disabled={updateProfileMutation.isPending}
                      className="btn-neon w-full flex items-center justify-center gap-2"
                    >
                      <Save className="h-4 w-4" />
                      {updateProfileMutation.isPending ? "Saving..." : "Save Changes"}
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Helper Components ──────────────────────────────────────────────────────
function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center py-12">
      <div className="h-12 w-12 animate-spin rounded-full border-4 border-purple-500/30 border-t-purple-500" />
    </div>
  );
}

function EmptyState({
  icon: Icon,
  text,
  action,
  actionText,
}: {
  icon: any;
  text: string;
  action?: () => void;
  actionText?: string;
}) {
  return (
    <div className="text-center py-12 glass rounded-xl">
      <Icon className="mx-auto mb-4 h-16 w-16 text-purple-400/30" />
      <p className="text-gray-400 mb-4">{text}</p>
      {action && actionText && (
        <Button onClick={action} className="btn-neon">{actionText}</Button>
      )}
    </div>
  );
}
