import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { nanoid } from "nanoid";
import { invokeLLM } from "./_core/llm";
import { TRPCError } from "@trpc/server";
import Razorpay from "razorpay";
import crypto from "crypto";
import { ENV } from "./_core/env";

const ADMIN_EMAILS = ["durgasravan21@gmail.com", "challagollasridevi@gmail.com"];

// Helper to check if user is admin
const adminProcedure = protectedProcedure.use(async ({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
    register: publicProcedure
      .input(z.object({
        name: z.string().min(2),
        email: z.string().email(),
        phone: z.string().min(10),
        password: z.string().min(6),
      }))
      .mutation(async ({ input }) => {
        // Check if user exists
        const existingUser = await db.getUserByEmail(input.email);
        if (existingUser) throw new Error("Email already registered");

        const bcrypt = await import("bcryptjs");
        const passwordHash = await bcrypt.hash(input.password, 10);
        
        // Generate 6-digit OTP
        const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
        const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

        const openId = `local_${Date.now()}_${Math.random().toString(36).substring(7)}`;
        const role = ADMIN_EMAILS.includes(input.email) ? "admin" : "user";

        await db.insertUser({
          openId,
          name: input.name,
          email: input.email,
          phone: input.phone,
          passwordHash,
          otpCode,
          otpExpiresAt,
          isVerified: false,
          loginMethod: "local",
          role,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          lastSignedIn: new Date().toISOString(),
        });

        console.log(`\n\n=== 🔐 OTP FOR ${input.email}: ${otpCode} ===\n\n`);

        try {
          const fs = await import("fs");
          const path = await import("path");
          fs.writeFileSync(path.join(process.cwd(), "temp_otp.txt"), `OTP for ${input.email}: ${otpCode}\n`);
        } catch (e) {
          console.error("Failed to write temp_otp.txt", e);
        }

        return { success: true, email: input.email };
      }),
    verifyOtp: publicProcedure
      .input(z.object({
        email: z.string().email(),
        otp: z.string().length(6),
      }))
      .mutation(async ({ ctx, input }) => {
        const user = await db.getUserByEmail(input.email);

        if (!user) throw new Error("User not found");
        if (user.isVerified) throw new Error("User is already verified");
        if (user.otpCode !== input.otp) throw new Error("Invalid OTP");
        if (!user.otpExpiresAt || new Date(user.otpExpiresAt) < new Date()) {
          throw new Error("OTP has expired");
        }

        await db.updateUser(user.id, { isVerified: true, otpCode: null, otpExpiresAt: null });

        const { sdk } = await import("./_core/sdk");
        const token = await sdk.createSessionToken(user.openId, { name: user.name || "User" });
        const cookieOptions = getSessionCookieOptions(ctx.req);
        ctx.res.cookie(COOKIE_NAME, token, {
          ...cookieOptions,
          maxAge: 1000 * 60 * 60 * 24 * 30,
        });

        return { success: true };
      }),
    login: publicProcedure
      .input(z.object({
        email: z.string().email(),
        password: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        let user = await db.getUserByEmail(input.email);

        // Auto-create test account on login if it's the test credentials
        if (!user && input.email === "testuser@pulse.com" && input.password === "testpassword123") {
          const bcrypt = await import("bcryptjs");
          const passwordHash = await bcrypt.hash(input.password, 10);
          const openId = `local_test_${Date.now()}`;
          const now = new Date().toISOString();
          
          await db.insertUser({
            openId,
            name: "Test User",
            email: input.email,
            phone: "+919999999999",
            passwordHash,
            isVerified: true,
            loginMethod: "local",
            role: "user",
            createdAt: now,
            updatedAt: now,
            lastSignedIn: now,
          });
          user = await db.getUserByEmail(input.email);
        }

        if (!user || !user.passwordHash) {
          throw new Error("Invalid email or password");
        }

        const bcrypt = await import("bcryptjs");
        const isValid = await bcrypt.compare(input.password, user.passwordHash);
        
        if (!isValid) {
          throw new Error("Invalid email or password");
        }

        if (!user.isVerified) {
          throw new Error("Please verify your email first");
        }

        const { sdk } = await import("./_core/sdk");
        const token = await sdk.createSessionToken(user.openId, { name: user.name || "User" });
        const cookieOptions = getSessionCookieOptions(ctx.req);
        ctx.res.cookie(COOKIE_NAME, token, {
          ...cookieOptions,
          maxAge: 1000 * 60 * 60 * 24 * 30,
        });

        return { success: true, role: user.role };
      }),

    // Firebase Login (Google Sign-In)
    firebaseLogin: publicProcedure
      .input(z.object({
        idToken: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { auth } = await import("./firebaseAdmin");

        try {
          const decodedToken = await auth.verifyIdToken(input.idToken);
          const email = decodedToken.email;
          const name = decodedToken.name || "User";
          const openId = decodedToken.uid;

          if (!email) throw new Error("Email not found in Firebase token");

          // Check if user exists
          let user = await db.getUserByEmail(email);

          if (!user) {
            const role = ADMIN_EMAILS.includes(email) ? "admin" : "user";
            await db.insertUser({
              openId,
              email,
              name,
              role,
              isVerified: true,
              loginMethod: "google",
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              lastSignedIn: new Date().toISOString(),
            });
            user = await db.getUserByEmail(email);
          } else {
            // Update last sign-in
            await db.updateUser(user.id, { lastSignedIn: new Date().toISOString() });
          }

          if (!user) {
            throw new Error("Failed to create or retrieve user");
          }

          const { sdk } = await import("./_core/sdk");
          const token = await sdk.createSessionToken(user.openId, { name: user.name || "User" });
          
          const cookieOptions = getSessionCookieOptions(ctx.req);
          ctx.res.cookie(COOKIE_NAME, token, {
            ...cookieOptions,
            maxAge: 1000 * 60 * 60 * 24 * 30,
          });

          return { success: true, role: user.role };
        } catch (error: any) {
          console.error("Firebase Auth Error:", error);
          throw new TRPCError({ code: "UNAUTHORIZED", message: "Authentication failed: " + (error.message || error) });
        }
      }),
  }),

  // User routes
  users: router({
    list: adminProcedure.query(async () => {
      return db.getAllUsers();
    }),
    updateProfile: protectedProcedure.input(z.object({
      name: z.string().optional(),
      email: z.string().email().optional(),
      phone: z.string().optional(),
    })).mutation(async ({ ctx, input }) => {
      const updateData: Record<string, unknown> = {};
      if (input.name !== undefined) updateData.name = input.name;
      if (input.email !== undefined) updateData.email = input.email;
      if (input.phone !== undefined) updateData.phone = input.phone;
      if (Object.keys(updateData).length === 0) return { success: true };
      await db.updateUser(ctx.user.id, updateData);
      return { success: true };
    }),
  }),

  // Event routes
  events: router({
    list: publicProcedure.query(async () => {
      return db.getPublishedEvents();
    }),

    getById: publicProcedure.input(z.number()).query(async ({ input }) => {
      const event = await db.getEventById(input);
      if (!event) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Event not found" });
      }
      return event;
    }),

    search: publicProcedure
      .input(z.object({
        query: z.string().optional(),
        genre: z.string().optional(),
      }))
      .query(async ({ input }) => {
        return db.searchEvents(input.query || "", input.genre);
      }),

    adminList: adminProcedure.query(async ({ ctx }) => {
      return db.getEventsByAdmin(ctx.user.id);
    }),

    create: adminProcedure
      .input(z.object({
        name: z.string().min(1),
        description: z.string().optional(),
        venue: z.string().min(1),
        city: z.string().optional(),
        date: z.date(),
        startTime: z.string().optional(),
        endTime: z.string().optional(),
        capacity: z.number().int().positive(),
        genre: z.string().optional(),
        highlights: z.string().optional(),
        bannerImage: z.string().optional(),
        galleryImages: z.string().optional(),
        paymentScannerImage: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const result = await db.insertEvent({
          ...input,
          adminId: ctx.user.id,
          date: input.date.toISOString(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
        return { id: result.id };
      }),

    update: adminProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        description: z.string().optional(),
        venue: z.string().optional(),
        city: z.string().optional(),
        date: z.date().optional(),
        startTime: z.string().optional(),
        endTime: z.string().optional(),
        capacity: z.number().int().positive().optional(),
        genre: z.string().optional(),
        highlights: z.string().optional(),
        status: z.enum(["draft", "published", "archived"]).optional(),
        bannerImage: z.string().optional(),
        galleryImages: z.string().optional(),
        paymentScannerImage: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const event = await db.getEventById(input.id);
        if (!event) throw new TRPCError({ code: "NOT_FOUND" });
        if (event.adminId !== ctx.user.id) throw new TRPCError({ code: "FORBIDDEN" });

        const { id, date, ...updateData } = input;
        const finalUpdateData: any = { ...updateData, updatedAt: new Date().toISOString() };
        if (date) {
          finalUpdateData.date = date.toISOString();
        }
        await db.updateEvent(id, finalUpdateData);
        return { success: true };
      }),

    delete: adminProcedure.input(z.number()).mutation(async ({ ctx, input }) => {
      const event = await db.getEventById(input);
      if (!event) throw new TRPCError({ code: "NOT_FOUND" });
      if (event.adminId !== ctx.user.id) throw new TRPCError({ code: "FORBIDDEN" });
      await db.deleteEvent(input);
      return { success: true };
    }),

    generateContent: adminProcedure
      .input(z.object({
        eventId: z.number(),
        eventName: z.string(),
        eventType: z.string(),
        eventDescription: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        const event = await db.getEventById(input.eventId);
        if (!event) throw new TRPCError({ code: "NOT_FOUND" });
        if (event.adminId !== ctx.user.id) throw new TRPCError({ code: "FORBIDDEN" });

        // Built-in content generator (no external API needed)
        const name = input.eventName;
        const type = input.eventType || "event";
        const desc = input.eventDescription || `An amazing ${type} experience`;
        const venue = event.venue || "the venue";
        const city = event.city || "";
        const dateStr = event.date ? new Date(event.date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : "soon";

        const generatedContent = {
          summary: `Get ready for ${name} — the most exciting ${type} event${city ? ` in ${city}` : ""}! ${desc}. Join us on ${dateStr} at ${venue} for an unforgettable experience that you won't want to miss.`,
          highlights: [
            `🎵 Experience the best of ${type} with top-tier performances and entertainment`,
            `📍 Premium venue at ${venue}${city ? `, ${city}` : ""} with world-class facilities`,
            `🎟️ Multiple ticket categories to suit every budget — grab yours before they sell out!`,
            `📸 Create memories that last a lifetime with photo opportunities and exclusive moments`,
          ],
          socialMedia: `🔥 ${name} is HERE! 🔥\n\n${desc}\n\n📅 ${dateStr}\n📍 ${venue}${city ? `, ${city}` : ""}\n\n🎟️ Tickets available now — limited seats!\n\n#${name.replace(/\s+/g, "")} #${type.replace(/\s+/g, "")} #LiveEvent #BookNow`,
          seoDescription: `${name} — ${desc}. Join us on ${dateStr} at ${venue}${city ? `, ${city}` : ""}. Book your tickets now for the ultimate ${type} experience. Limited availability!`,
        };

        await db.updateEvent(input.eventId, {
          aiGeneratedContent: JSON.stringify(generatedContent),
        });
        return generatedContent;
      }),
  }),

  // Ticket category routes
  ticketCategories: router({
    getByEvent: publicProcedure.input(z.number()).query(async ({ input }) => {
      return db.getEventTicketCategories(input);
    }),

    create: adminProcedure
      .input(z.object({
        eventId: z.number(),
        name: z.string(),
        description: z.string().optional(),
        price: z.number().positive(),
        quantity: z.number().int().positive(),
        saleStartDate: z.date().optional(),
        saleEndDate: z.date().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const event = await db.getEventById(input.eventId);
        if (!event) throw new TRPCError({ code: "NOT_FOUND" });
        if (event.adminId !== ctx.user.id) throw new TRPCError({ code: "FORBIDDEN" });

        const result = await db.insertTicketCategory({
          eventId: input.eventId,
          name: input.name,
          description: input.description || null,
          price: input.price.toString(),
          quantity: input.quantity,
          capacity: input.quantity,
          quantitySold: 0,
          saleStartDate: input.saleStartDate ? input.saleStartDate.toISOString() : null,
          saleEndDate: input.saleEndDate ? input.saleEndDate.toISOString() : null,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
        return { id: result.id };
      }),

    update: adminProcedure.input(z.object({
      id: z.number(),
      name: z.string().optional(),
      description: z.string().optional(),
      price: z.number().positive().optional(),
      quantity: z.number().int().positive().optional(),
      saleStartDate: z.date().optional(),
      saleEndDate: z.date().optional(),
    })).mutation(async ({ input }) => {
      const { id, price, ...rest } = input;
      const finalData: any = { ...rest, updatedAt: new Date().toISOString() };
      if (price !== undefined) finalData.price = price.toString();
      await db.updateTicketCategory(id, finalData);
      return { success: true };
    }),

    delete: adminProcedure.input(z.number()).mutation(async ({ input }) => {
      await db.deleteTicketCategory(input);
      return { success: true };
    }),
  }),

  // Booking routes
  bookings: router({
    myBookings: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserBookings(ctx.user.id);
    }),

    create: protectedProcedure
      .input(z.object({
        eventId: z.number(),
        ticketCategoryId: z.number(),
        quantity: z.number().int().min(1).max(6),
        participants: z.array(z.object({
          fullName: z.string(),
          email: z.string().email(),
          phone: z.string(),
          registrationId: z.string().regex(/^(122|123|124|125|126|127)/, "Registration ID must start with 122, 123, 124, 125, 126, or 127"),
          stream: z.string().min(1, "Stream is required"),
        })).min(1),
        promoCode: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const event = await db.getEventById(input.eventId);
        if (!event) throw new TRPCError({ code: "NOT_FOUND", message: "Event not found" });

        const category = await db.getTicketCategoryById(input.ticketCategoryId);
        if (!category) throw new TRPCError({ code: "NOT_FOUND", message: "Ticket category not found" });

        if (category.eventId !== input.eventId)
          throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid ticket category for event" });

        if ((category.quantity || 0) - (category.quantitySold || 0) < input.quantity)
          throw new TRPCError({ code: "BAD_REQUEST", message: "Not enough tickets available" });

        const bookingId = `BK-${nanoid(12)}`;
        let basePrice = parseFloat(category.price?.toString() || "0") * input.quantity;
        let discountApplied = 0;
        let finalPrice = basePrice;
        let appliedPromoId: number | null = null;

        if (input.promoCode) {
          const promo = await db.getPromoCodeByCode(input.promoCode);
          if (promo) {
            const hasMaxUses = promo.max_uses !== null && promo.max_uses !== undefined;
            if (!hasMaxUses || promo.uses < promo.max_uses) {
               discountApplied = Math.round((basePrice * promo.discount_percentage) / 100);
               finalPrice = basePrice - discountApplied;
               appliedPromoId = promo.id;
            } else {
               throw new TRPCError({ code: "BAD_REQUEST", message: "Promo code limit reached" });
            }
          } else {
            throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid promo code" });
          }
        }
        
        const totalPrice = finalPrice.toString();

        const bookingResult = await db.insertBooking({
          bookingId,
          userId: ctx.user.id,
          eventId: input.eventId,
          ticketCategoryId: input.ticketCategoryId,
          quantity: input.quantity,
          totalPrice,
          status: "pending",
          paymentStatus: "pending",
          promoCodeId: appliedPromoId || null,
          discountAmount: discountApplied.toString(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });

        const bookingDbId = bookingResult.id;

        for (let i = 0; i < input.participants.length; i++) {
          const participant = input.participants[i];

          const participantResult = await db.insertParticipant({
            bookingId: bookingDbId,
            fullName: participant.fullName,
            email: participant.email,
            phone: participant.phone,
            registrationId: participant.registrationId || null,
            stream: participant.stream || null,
            createdAt: new Date().toISOString(),
          });

        }

        await db.updateTicketCategory(input.ticketCategoryId, {
          quantitySold: (category.quantitySold || 0) + input.quantity,
        });

        if (appliedPromoId) {
          await db.incrementPromoCodeUsage(appliedPromoId);
        }

        return {
          bookingId,
          bookingDbId,
          totalPrice,
        };
      }),

    submitPaymentScreenshot: protectedProcedure
      .input(z.object({
        bookingId: z.string(),
        screenshotData: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        const booking = await db.getBookingByBookingId(input.bookingId);
        if (!booking) throw new TRPCError({ code: "NOT_FOUND", message: "Booking not found" });
        if (booking.userId !== ctx.user.id) throw new TRPCError({ code: "FORBIDDEN", message: "Not authorized" });

        await db.updateBooking(booking.id, {
          paymentScreenshot: input.screenshotData,
          paymentStatus: "pending_verification",
          updatedAt: new Date().toISOString(),
        });

        return { success: true };
      }),

    getPendingBookings: adminProcedure.query(async ({ ctx }) => {
      // Get all bookings across all events for this admin that are pending
      const events = await db.getEventsByAdmin(ctx.user.id);
      let pending: any[] = [];
      for (const event of events) {
        const bookings = await db.getEventBookings(event.id);
        const pendingForEvent = bookings.filter((b: any) => b.status === "pending_verification");
        // Enrich with event name
        pending.push(...pendingForEvent.map((b: any) => ({ ...b, eventName: event.name })));
      }
      return pending.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }),

    approveBooking: adminProcedure
      .input(z.object({
        bookingId: z.string(),
      }))
      .mutation(async ({ input }) => {
        const booking = await db.getBookingByBookingId(input.bookingId);
        if (!booking) throw new TRPCError({ code: "NOT_FOUND", message: "Booking not found" });

        await db.updateBooking(booking.id, { 
          status: "confirmed", 
          paymentStatus: "completed",
          updatedAt: new Date().toISOString(),
        });

        const participantsList = await db.getBookingParticipants(booking.id);
        const ticketsList = [];
        for (const p of participantsList) {
          const ticketId = `TK-${nanoid(12)}`;
          const qrData = JSON.stringify({
            ticketId,
            bookingId: booking.bookingId,
            eventId: booking.eventId,
            participantId: p.id,
          });
          
          const ticketResult = await db.insertTicket({
            ticketId,
            bookingId: booking.id,
            participantId: p.id,
            eventId: booking.eventId,
            qrCode: qrData,
            status: "valid",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          });
          ticketsList.push({ ...ticketResult, qrCode: qrData, ticketId });
        }

        try {
          const { sendAllTicketEmails } = await import("./_core/email");
          const event = await db.getEventById(booking.eventId);
          const category = booking.ticketCategoryId ? await db.getTicketCategoryById(booking.ticketCategoryId) : null;

          if (event && ticketsList.length > 0 && participantsList.length > 0) {
            const participantsWithTickets = participantsList.map((p: any, i: number) => ({
              fullName: p.fullName || p.name || "Attendee",
              email: p.email,
              ticketId: ticketsList[i]?.ticketId || `TK-unknown`,
              qrCode: ticketsList[i]?.qrCode || "",
            }));

            sendAllTicketEmails({
              bookingId: booking.bookingId,
              eventName: event.name,
              eventDate: event.date,
              eventVenue: event.venue,
              ticketCategory: category?.name || "Standard",
              participants: participantsWithTickets,
            }).catch(console.error);
          }
        } catch (emailError) {
          console.error("[Email] Error in email sending:", emailError);
        }

        return { success: true };
      }),

    rejectBooking: adminProcedure
      .input(z.object({
        bookingId: z.string(),
      }))
      .mutation(async ({ input }) => {
        const booking = await db.getBookingByBookingId(input.bookingId);
        if (!booking) throw new TRPCError({ code: "NOT_FOUND", message: "Booking not found" });

        await db.updateBooking(booking.id, { 
          status: "cancelled", 
          paymentStatus: "rejected",
          updatedAt: new Date().toISOString(),
        });
        return { success: true };
      }),

    adminList: adminProcedure
      .input(z.object({ eventId: z.number().optional() }).optional())
      .query(async ({ input }) => {
        if (input?.eventId) {
          return db.getEventBookings(input.eventId);
        }
        return [];
      }),

    adminExportBookings: adminProcedure
      .input(z.object({ eventId: z.number() }))
      .query(async ({ input }) => {
        const bookings = await db.getEventBookings(input.eventId);
        
        const exportData = [];
        for (const booking of bookings) {
          const participants = await db.getBookingParticipants(booking.id);
          
          for (const p of participants) {
            exportData.push({
              BookingID: booking.bookingId,
              Status: booking.status,
              BookingDate: new Date(booking.createdAt).toLocaleDateString(),
              TotalPrice: booking.totalPrice,
              FullName: p.fullName,
              Email: p.email,
              Phone: p.phone,
              RegistrationID: p.registrationId || "",
              Stream: p.stream || ""
            });
          }
        }
        return exportData;
      }),

    getById: protectedProcedure.input(z.number()).query(async ({ ctx, input }) => {
      const booking = await db.getBookingById(input);
      if (!booking) throw new TRPCError({ code: "NOT_FOUND" });
      if (booking.userId !== ctx.user.id && ctx.user.role !== "admin")
        throw new TRPCError({ code: "FORBIDDEN" });
      return booking;
    }),

    uploadPaymentScreenshot: publicProcedure
      .input(z.object({
        bookingId: z.string(),
        screenshotUrl: z.string(),
      }))
      .mutation(async ({ input }) => {
        const booking = await db.getBookingByBookingId(input.bookingId);
        if (!booking) throw new TRPCError({ code: "NOT_FOUND", message: "Booking not found" });

        await db.updateBooking(booking.id, {
          paymentScreenshot: input.screenshotUrl,
          status: "pending_verification",
          updatedAt: new Date().toISOString(),
        });

        return { success: true };
      }),

    getByBookingId: publicProcedure.input(z.string()).query(async ({ input }) => {
      const booking = await db.getBookingByBookingId(input);
      if (!booking) throw new TRPCError({ code: 'NOT_FOUND' });

      const event = await db.getEventById(booking.eventId);
      const ticketsList = await db.getBookingTickets(booking.id);
      const participantsList = await db.getBookingParticipants(booking.id);
      const category = booking.ticketCategoryId ? await db.getTicketCategoryById(booking.ticketCategoryId) : null;

      return {
        ...booking,
        event,
        tickets: ticketsList,
        participants: participantsList,
        category,
      };
    }),

    updateStatus: adminProcedure.input(z.object({
      bookingId: z.number(),
      status: z.enum(['pending', 'confirmed', 'cancelled', 'refunded']),
    })).mutation(async ({ input }) => {
      await db.updateBooking(input.bookingId, { status: input.status });
      return { success: true };
    }),
  }),

  // Ticket routes
  tickets: router({
    myTickets: protectedProcedure.query(async ({ ctx }) => {
      const bookings = await db.getUserBookings(ctx.user.id);
      const allTickets = [];
      for (const booking of bookings) {
        if (booking.status === "confirmed") {
          const tickets = await db.getBookingTickets(booking.id);
          allTickets.push(...tickets);
        }
      }
      return allTickets;
    }),

    getById: publicProcedure.input(z.string()).query(async ({ input }) => {
      const ticket = await db.getTicketByTicketId(input);
      if (!ticket) throw new TRPCError({ code: "NOT_FOUND" });
      return ticket;
    }),

    markAsUsed: adminProcedure
      .input(z.object({
        ticketId: z.string(),
        scannerName: z.string(),
      }))
      .mutation(async ({ input }) => {
        const ticket = await db.getTicketByTicketId(input.ticketId);
        if (!ticket) throw new TRPCError({ code: "NOT_FOUND" });

        if (ticket.status === "used")
          throw new TRPCError({ code: "BAD_REQUEST", message: "Ticket already used" });

        await db.updateTicket(ticket.id, {
          status: "used",
          usedAt: new Date().toISOString(),
          usedBy: input.scannerName,
        });

        await db.insertScan({
          ticketId: ticket.id,
          eventId: ticket.eventId,
          scannedAt: new Date().toISOString(),
          scannedBy: input.scannerName,
          status: "valid",
          createdAt: new Date().toISOString(),
        });

        return { success: true };
      }),

    getTodayScans: adminProcedure.query(async ({ ctx }) => {
      const allEvents = await db.getEventsByAdmin(ctx.user.id);
      let allScans: any[] = [];
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      for (const event of allEvents) {
        const eventScans = await db.getEventScans(event.id);
        const todayScans = eventScans.filter((s: any) => new Date(s.scannedAt) >= today);
        
        for (const scan of todayScans) {
          const ticket = await db.getTicketById(scan.ticketId);
          let participantName = "Unknown";
          if (ticket && ticket.bookingId) {
            const participants = await db.getBookingParticipants(ticket.bookingId);
            const p = participants.find((p: any) => p.id === ticket.participantId);
            if (p) participantName = p.fullName || p.email || "Unknown";
          }
          
          allScans.push({
            ...scan,
            ticketCode: ticket?.ticketId || "Unknown",
            participantName,
            eventName: event.name
          });
        }
      }
      return allScans.sort((a, b) => new Date(b.scannedAt).getTime() - new Date(a.scannedAt).getTime());
    }),
  }),

  // Payment routes
  payments: router({
    myPayments: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserPayments(ctx.user.id);
    }),

    create: protectedProcedure
      .input(z.object({
        bookingId: z.number(),
        amount: z.number().positive(),
        paymentMethod: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        const booking = await db.getBookingById(input.bookingId);
        if (!booking) throw new TRPCError({ code: "NOT_FOUND" });
        if (booking.userId !== ctx.user.id) throw new TRPCError({ code: "FORBIDDEN" });

        const result = await db.insertPayment({
          bookingId: input.bookingId,
          userId: ctx.user.id,
          amount: input.amount.toString(),
          provider: "mock",
          status: "completed",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });

        await db.updateBooking(input.bookingId, {
          paymentStatus: "completed",
          status: "confirmed",
        });

        return { paymentId: result.id };
      }),
  }),

  // Analytics routes
  analytics: router({
    getEventStats: adminProcedure.input(z.number()).query(async ({ ctx, input }) => {
      const event = await db.getEventById(input);
      if (!event) throw new TRPCError({ code: "NOT_FOUND" });
      if (event.adminId !== ctx.user.id) throw new TRPCError({ code: "FORBIDDEN" });

      const bookings = await db.getEventBookings(input);
      const scans = await db.getEventScans(input);

      const totalRevenue = bookings.reduce((sum: number, b: any) => sum + parseFloat(b.totalPrice?.toString() || "0"), 0);
      const totalTicketsSold = bookings.reduce((sum: number, b: any) => sum + (b.quantity || 0), 0);
      const totalCheckIns = scans.length;

      return {
        totalRevenue,
        totalTicketsSold,
        totalCheckIns,
        totalBookings: bookings.length,
        bookingsByStatus: {
          confirmed: bookings.filter((b: any) => b.status === "confirmed").length,
          pending: bookings.filter((b: any) => b.status === "pending").length,
          cancelled: bookings.filter((b: any) => b.status === "cancelled").length,
        },
      };
    }),

    getOverallStats: adminProcedure.query(async ({ ctx }) => {
      const allEvents = await db.getEventsByAdmin(ctx.user.id);
      let totalRevenue = 0;
      let totalTicketsSold = 0;
      let totalCheckIns = 0;
      let totalBookingsCount = 0;

      for (const event of allEvents) {
        const eventBookings = await db.getEventBookings(event.id);
        const eventScans = await db.getEventScans(event.id);
        
        // ONLY count if payment is completed/status is confirmed
        const confirmedBookings = eventBookings.filter((b: any) => b.status === "confirmed" || b.paymentStatus === "completed");

        totalRevenue += confirmedBookings.reduce((sum: number, b: any) => sum + parseFloat(b.totalPrice?.toString() || "0"), 0);
        totalTicketsSold += confirmedBookings.reduce((sum: number, b: any) => sum + (b.quantity || 0), 0);
        
        totalCheckIns += eventScans.length;
        totalBookingsCount += confirmedBookings.length;
      }

      return {
        totalEvents: allEvents.length,
        totalRevenue,
        totalTicketsSold,
        totalCheckIns,
        totalBookings: totalBookingsCount,
      }
    }),
  }),

  promoCodes: router({
    getAll: adminProcedure.query(async () => {
      return db.getAllPromoCodes();
    }),
    create: adminProcedure
      .input(z.object({
        code: z.string().min(3),
        discount_percentage: z.number().min(1).max(100),
        max_uses: z.number().nullable().optional(),
      }))
      .mutation(async ({ input }) => {
        return db.insertPromoCode({
          ...input,
          uses: 0,
          created_at: new Date().toISOString(),
        });
      }),
    validate: protectedProcedure
      .input(z.object({ code: z.string() }))
      .mutation(async ({ input }) => {
        const promo = await db.getPromoCodeByCode(input.code);
        if (!promo) throw new TRPCError({ code: "NOT_FOUND", message: "Invalid promo code" });
        const hasMaxUses = promo.max_uses !== null && promo.max_uses !== undefined;
        if (hasMaxUses && promo.uses >= promo.max_uses) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Promo code limit reached" });
        }
        return promo;
      }),
  }),
});

export type AppRouter = typeof appRouter;
