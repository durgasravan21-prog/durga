import { pgTable, serial, text, varchar, timestamp, boolean, integer, numeric } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }).unique(),
  phone: varchar("phone", { length: 20 }),
  passwordHash: varchar("passwordHash", { length: 255 }),
  otpCode: varchar("otpCode", { length: 10 }),
  otpExpiresAt: text("otpExpiresAt"),
  isVerified: boolean("isVerified").default(false).notNull(),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: varchar("role", { length: 20 }).default("user").notNull(),
  createdAt: text("createdAt").notNull(),
  updatedAt: text("updatedAt").notNull(),
  lastSignedIn: text("lastSignedIn").notNull(),
  totpSecret: varchar("totpSecret", { length: 255 }),
  totpEnabled: boolean("totpEnabled").default(false),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export const events = pgTable("events", {
  id: serial("id").primaryKey(),
  adminId: integer("adminId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  date: text("date").notNull(),
  venue: varchar("venue", { length: 255 }).notNull(),
  city: varchar("city", { length: 100 }),
  genre: varchar("genre", { length: 100 }),
  status: varchar("status", { length: 50 }).default("published"),
  description: text("description"),
  imageUrl: text("imageUrl"),
  capacity: integer("capacity").default(100),
  startTime: varchar("startTime", { length: 50 }),
  endTime: varchar("endTime", { length: 50 }),
  highlights: text("highlights"),
  aiGeneratedContent: text("aiGeneratedContent"),
  bannerImage: text("bannerImage"),
  galleryImages: text("galleryImages"),
  paymentScannerImage: text("paymentScannerImage"),
  createdAt: text("createdAt"),
  updatedAt: text("updatedAt"),
});

export const bookings = pgTable("bookings", {
  id: serial("id").primaryKey(),
  bookingId: varchar("bookingId", { length: 100 }).notNull().unique(),
  userId: integer("userId").notNull(),
  eventId: integer("eventId").notNull(),
  ticketCategoryId: integer("ticketCategoryId"),
  quantity: integer("quantity").default(1),
  totalPrice: numeric("totalPrice").default("0"),
  promoCodeId: integer("promoCodeId"),
  discountAmount: numeric("discountAmount").default("0"),
  status: varchar("status", { length: 50 }).default("pending").notNull(),
  paymentStatus: varchar("paymentStatus", { length: 50 }).default("pending"),
  paymentScreenshot: text("paymentScreenshot"),
  createdAt: text("createdAt").notNull(),
  updatedAt: text("updatedAt"),
});

export const tickets = pgTable("tickets", {
  id: serial("id").primaryKey(),
  ticketId: varchar("ticketId", { length: 100 }).notNull().unique(),
  bookingId: integer("bookingId").notNull(),
  participantId: integer("participantId"),
  eventId: integer("eventId"),
  status: varchar("status", { length: 50 }).default("active").notNull(),
  qrCode: text("qrCode"),
  usedAt: text("usedAt"),
  usedBy: text("usedBy"),
  createdAt: text("createdAt"),
  updatedAt: text("updatedAt"),
});

export const participants = pgTable("participants", {
  id: serial("id").primaryKey(),
  bookingId: integer("bookingId").notNull(),
  fullName: varchar("fullName", { length: 255 }),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 20 }),
  registrationId: varchar("registrationId", { length: 100 }),
  stream: varchar("stream", { length: 100 }),
  createdAt: text("createdAt"),
});

export const payments = pgTable("payments", {
  id: serial("id").primaryKey(),
  bookingId: integer("bookingId").notNull(),
  userId: integer("userId").notNull(),
  amount: numeric("amount").notNull(),
  currency: varchar("currency", { length: 10 }).default("INR").notNull(),
  provider: varchar("provider", { length: 50 }).notNull(),
  providerTransactionId: varchar("providerTransactionId", { length: 100 }),
  status: varchar("status", { length: 50 }).default("pending").notNull(),
  createdAt: text("createdAt").notNull(),
  updatedAt: text("updatedAt").notNull(),
});

export const ticketCategories = pgTable("ticketCategories", {
  id: serial("id").primaryKey(),
  eventId: integer("eventId").notNull(),
  name: varchar("name", { length: 100 }).notNull(),
  price: numeric("price").notNull(),
  quantity: integer("quantity").default(100),
  quantitySold: integer("quantitySold").default(0),
  description: text("description"),
  saleStartDate: text("saleStartDate"),
  saleEndDate: text("saleEndDate"),
  createdAt: text("createdAt"),
  updatedAt: text("updatedAt"),
});

export const scans = pgTable("scans", {
  id: serial("id").primaryKey(),
  ticketId: integer("ticketId").notNull(),
  eventId: integer("eventId").notNull(),
  scannedAt: text("scannedAt").notNull(),
  scannedBy: text("scannedBy"),
  status: varchar("status", { length: 50 }).notNull(),
  createdAt: text("createdAt"),
});
