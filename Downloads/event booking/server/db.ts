import { createClient, SupabaseClient } from "@supabase/supabase-js";

// Supabase connection via HTTPS (works everywhere including IPv6-only hosts)
const SUPABASE_URL = process.env.SUPABASE_URL || "https://cohfyzvxnbnowswqgeoo.supabase.co";
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY || "";

let supabase: SupabaseClient | null = null;

function getSupabase(): SupabaseClient {
  if (!supabase) {
    supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
      auth: { persistSession: false },
    });
  }
  return supabase;
}

// ─── User Operations ────────────────────────────────────────────────

export async function upsertUser(user: {
  openId: string;
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  passwordHash?: string | null;
  otpCode?: string | null;
  otpExpiresAt?: string | null;
  isVerified?: boolean;
  loginMethod?: string | null;
  role?: string;
  lastSignedIn?: string;
}): Promise<void> {
  const sb = getSupabase();
  const now = new Date().toISOString();

  // Check if user exists
  const { data: existing } = await sb
    .from("users")
    .select("id")
    .eq("openId", user.openId)
    .limit(1)
    .single();

  if (existing) {
    // Update
    const updateSet: Record<string, unknown> = {
      updatedAt: now,
      lastSignedIn: user.lastSignedIn || now,
    };
    if (user.name !== undefined) updateSet.name = user.name;
    if (user.email !== undefined) updateSet.email = user.email;
    if (user.phone !== undefined) updateSet.phone = user.phone;
    if (user.role !== undefined) updateSet.role = user.role;
    if (user.loginMethod !== undefined) updateSet.loginMethod = user.loginMethod;

    await sb.from("users").update(updateSet).eq("openId", user.openId);
  } else {
    // Insert
    const ADMIN_EMAILS = ["durgasravan21@gmail.com", "challagollasridevi@gmail.com"];
    const role =
      user.role || (ADMIN_EMAILS.includes(user.email || "") ? "admin" : "user");

    await sb.from("users").insert({
      openId: user.openId,
      name: user.name || null,
      email: user.email || null,
      phone: user.phone || null,
      passwordHash: user.passwordHash || null,
      otpCode: user.otpCode || null,
      otpExpiresAt: user.otpExpiresAt || null,
      isVerified: user.isVerified ?? false,
      loginMethod: user.loginMethod || null,
      role,
      createdAt: now,
      updatedAt: now,
      lastSignedIn: user.lastSignedIn || now,
    });
  }
}

export async function getUserByOpenId(openId: string) {
  const sb = getSupabase();
  const { data } = await sb
    .from("users")
    .select("*")
    .eq("openId", openId)
    .limit(1)
    .single();
  return data || undefined;
}

export async function getUserById(id: number) {
  const sb = getSupabase();
  const { data } = await sb.from("users").select("*").eq("id", id).limit(1).single();
  return data || undefined;
}

export async function getUserByEmail(email: string) {
  const sb = getSupabase();
  const { data } = await sb
    .from("users")
    .select("*")
    .eq("email", email)
    .limit(1)
    .single();
  return data || undefined;
}

export async function insertUser(user: Record<string, unknown>) {
  const sb = getSupabase();
  const { data, error } = await sb.from("users").insert(user).select("*").single();
  if (error) throw new Error(error.message);
  return data;
}

export async function updateUser(id: number, data: Record<string, unknown>) {
  const sb = getSupabase();
  const { error } = await sb.from("users").update(data).eq("id", id);
  if (error) throw new Error(error.message);
}

export async function getAllUsers() {
  const sb = getSupabase();
  const { data } = await sb.from("users").select("*").order("createdAt", { ascending: false });
  return data || [];
}

// ─── Event Operations ───────────────────────────────────────────────

export async function getPublishedEvents() {
  const sb = getSupabase();
  const { data } = await sb
    .from("events")
    .select("*")
    .eq("status", "published")
    .order("date", { ascending: false });
  return data || [];
}

export async function getEventById(id: number) {
  const sb = getSupabase();
  const { data } = await sb.from("events").select("*").eq("id", id).limit(1).single();
  return data || undefined;
}

export async function getEventsByAdmin(adminId: number) {
  const sb = getSupabase();
  const { data } = await sb
    .from("events")
    .select("*")
    .order("date", { ascending: false });
  return data || [];
}

export async function searchEvents(
  query: string,
  genre?: string,
) {
  const sb = getSupabase();
  let q = sb.from("events").select("*").eq("status", "published");

  if (query) {
    q = q.or(`name.ilike.%${query}%,venue.ilike.%${query}%,city.ilike.%${query}%`);
  }

  if (genre) {
    q = q.ilike("genre", `%${genre}%`);
  }

  const { data } = await q.order("date", { ascending: false });
  return data || [];
}

export async function insertEvent(event: Record<string, unknown>) {
  const sb = getSupabase();
  const { data, error } = await sb.from("events").insert(event).select("id").single();
  if (error) throw new Error(error.message);
  return data;
}

export async function updateEvent(id: number, data: Record<string, unknown>) {
  const sb = getSupabase();
  const { error } = await sb.from("events").update(data).eq("id", id);
  if (error) throw new Error(error.message);
}

export async function deleteEvent(id: number) {
  const sb = getSupabase();
  const { error } = await sb.from("events").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

// ─── Booking Operations ─────────────────────────────────────────────

export async function getBookingById(id: number) {
  const sb = getSupabase();
  const { data } = await sb.from("bookings").select("*").eq("id", id).limit(1).single();
  return data || undefined;
}

export async function getBookingByBookingId(bookingId: string) {
  const sb = getSupabase();
  const { data } = await sb
    .from("bookings")
    .select("*")
    .eq("bookingId", bookingId)
    .limit(1)
    .single();
  return data || undefined;
}

export async function getUserBookings(userId: number) {
  const sb = getSupabase();
  const { data } = await sb
    .from("bookings")
    .select("*")
    .eq("userId", userId)
    .order("createdAt", { ascending: false });
  return data || [];
}

export async function getEventBookings(eventId: number) {
  const sb = getSupabase();
  const { data } = await sb
    .from("bookings")
    .select("*")
    .eq("eventId", eventId)
    .order("createdAt", { ascending: false });
  return data || [];
}

export async function insertBooking(booking: Record<string, unknown>) {
  const sb = getSupabase();
  const { data, error } = await sb.from("bookings").insert(booking).select("id").single();
  if (error) throw new Error(error.message);
  return data;
}

export async function updateBooking(id: number, data: Record<string, unknown>) {
  const sb = getSupabase();
  const { error } = await sb.from("bookings").update(data).eq("id", id);
  if (error) throw new Error(error.message);
}

// ─── Ticket Operations ──────────────────────────────────────────────

export async function getTicketById(id: number) {
  const sb = getSupabase();
  const { data } = await sb.from("tickets").select("*").eq("id", id).limit(1).single();
  return data || undefined;
}

export async function getTicketByTicketId(ticketId: string) {
  const sb = getSupabase();
  const { data } = await sb.from("tickets").select("*").eq("ticketId", ticketId).limit(1).single();
  return data || undefined;
}

// ─── Promo Code Operations ──────────────────────────────────────────

export async function getPromoCodeByCode(code: string) {
  const sb = getSupabase();
  const { data } = await sb.from("promo_codes").select("*").eq("code", code).limit(1).single();
  return data || undefined;
}

export async function getAllPromoCodes() {
  const sb = getSupabase();
  const { data } = await sb.from("promo_codes").select("*").order("created_at", { ascending: false });
  return data || [];
}

export async function insertPromoCode(promoData: Record<string, unknown>) {
  const sb = getSupabase();
  const { data, error } = await sb.from("promo_codes").insert(promoData).select("*").single();
  if (error) throw new Error(error.message);
  return data;
}

export async function incrementPromoCodeUsage(id: number) {
  const sb = getSupabase();
  
  // First get current uses
  const { data: promo } = await sb.from("promo_codes").select("uses").eq("id", id).single();
  if (!promo) return;
  
  const { error } = await sb.from("promo_codes").update({ uses: (promo.uses || 0) + 1 }).eq("id", id);
  if (error) throw new Error(error.message);
}

export async function getBookingTickets(bookingId: number) {
  const sb = getSupabase();
  const { data } = await sb.from("tickets").select("*").eq("bookingId", bookingId);
  return data || [];
}

export async function insertTicket(ticket: Record<string, unknown>) {
  const sb = getSupabase();
  const { error } = await sb.from("tickets").insert(ticket);
  if (error) throw new Error(error.message);
}

export async function updateTicket(id: number, data: Record<string, unknown>) {
  const sb = getSupabase();
  const { error } = await sb.from("tickets").update(data).eq("id", id);
  if (error) throw new Error(error.message);
}

// ─── Participant Operations ─────────────────────────────────────────

export async function getBookingParticipants(bookingId: number) {
  const sb = getSupabase();
  const { data } = await sb.from("participants").select("*").eq("bookingId", bookingId);
  return data || [];
}

export async function insertParticipant(participant: Record<string, unknown>) {
  const sb = getSupabase();
  const { data, error } = await sb
    .from("participants")
    .insert(participant)
    .select("id")
    .single();
  if (error) throw new Error(error.message);
  return data;
}

// ─── Ticket Category Operations ─────────────────────────────────────

export async function getEventTicketCategories(eventId: number) {
  const sb = getSupabase();
  const { data } = await sb.from("ticketCategories").select("*").eq("eventId", eventId);
  return data || [];
}

export async function getTicketCategoryById(id: number) {
  const sb = getSupabase();
  const { data } = await sb
    .from("ticketCategories")
    .select("*")
    .eq("id", id)
    .limit(1)
    .single();
  return data || undefined;
}

export async function insertTicketCategory(category: Record<string, unknown>) {
  const sb = getSupabase();
  const { data, error } = await sb
    .from("ticketCategories")
    .insert(category)
    .select("id")
    .single();
  if (error) throw new Error(error.message);
  return data;
}

export async function updateTicketCategory(id: number, data: Record<string, unknown>) {
  const sb = getSupabase();
  const { error } = await sb.from("ticketCategories").update(data).eq("id", id);
  if (error) throw new Error(error.message);
}

export async function deleteTicketCategory(id: number) {
  const sb = getSupabase();
  const { error } = await sb.from("ticketCategories").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

// ─── Payment Operations ─────────────────────────────────────────────

export async function getPaymentByBookingId(bookingId: number) {
  const sb = getSupabase();
  const { data } = await sb
    .from("payments")
    .select("*")
    .eq("bookingId", bookingId)
    .limit(1)
    .single();
  return data || undefined;
}

export async function getUserPayments(userId: number) {
  const sb = getSupabase();
  const { data } = await sb
    .from("payments")
    .select("*")
    .eq("userId", userId)
    .order("createdAt", { ascending: false });
  return data || [];
}

export async function insertPayment(payment: Record<string, unknown>) {
  const sb = getSupabase();
  const { data, error } = await sb.from("payments").insert(payment).select("id").single();
  if (error) throw new Error(error.message);
  return data;
}

// ─── Scan Operations ────────────────────────────────────────────────

export async function getTicketScans(ticketId: number) {
  const sb = getSupabase();
  const { data } = await sb
    .from("scans")
    .select("*")
    .eq("ticketId", ticketId)
    .order("scannedAt", { ascending: false });
  return data || [];
}

export async function getEventScans(eventId: number) {
  const sb = getSupabase();
  const { data } = await sb
    .from("scans")
    .select("*")
    .eq("eventId", eventId)
    .order("scannedAt", { ascending: false });
  return data || [];
}

export async function insertScan(scan: Record<string, unknown>) {
  const sb = getSupabase();
  const { error } = await sb.from("scans").insert(scan);
  if (error) throw new Error(error.message);
}
