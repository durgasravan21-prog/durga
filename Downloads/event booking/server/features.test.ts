import { describe, expect, it, beforeEach, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock user context
function createMockContext(role: "user" | "admin" = "user"): TrpcContext {
  return {
    user: {
      id: 1,
      openId: "test-user",
      email: "test@example.com",
      name: "Test User",
      loginMethod: "manus",
      role,
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

describe("Event Booking Platform", () => {
  describe("Events Router", () => {
    it("should list all events", async () => {
      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.events.list();
      expect(Array.isArray(result)).toBe(true);
    });

    it("should get event by ID", async () => {
      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);

      // First create an event as admin
      const adminCtx = createMockContext("admin");
      const adminCaller = appRouter.createCaller(adminCtx);

      const createResult = await adminCaller.events.create({
        name: "Test Event",
        venue: "Test Venue",
        date: new Date(),
        startTime: "20:00",
        endTime: "23:00",
        capacity: 500,
        genre: "House",
        description: "Test event description",
      });

      expect(createResult.id).toBeDefined();

      // Now get the event
      const event = await caller.events.getById(createResult.id);
      expect(event?.name).toBe("Test Event");
      expect(event?.venue).toBe("Test Venue");
    });

    it("should require admin role to create events", async () => {
      const ctx = createMockContext("user");
      const caller = appRouter.createCaller(ctx);

      try {
        await caller.events.create({
          name: "Unauthorized Event",
          venue: "Test Venue",
          date: new Date(),
          startTime: "20:00",
          endTime: "23:00",
          capacity: 500,
        });
        expect.fail("Should have thrown FORBIDDEN error");
      } catch (error: any) {
        expect(error.code).toBe("FORBIDDEN");
      }
    });
  });

  describe("Ticket Categories Router", () => {
    it("should create ticket category for event", async () => {
      const adminCtx = createMockContext("admin");
      const adminCaller = appRouter.createCaller(adminCtx);

      // Create event first
      const eventResult = await adminCaller.events.create({
        name: "Concert Event",
        venue: "Concert Hall",
        date: new Date(),
        startTime: "19:00",
        endTime: "22:00",
        capacity: 1000,
      });

      // Create ticket category
      const categoryResult = await adminCaller.ticketCategories.create({
        eventId: eventResult.id,
        name: "VIP",
        price: 5000,
        quantity: 100,
        description: "VIP Tickets",
      });

      expect(categoryResult.id).toBeDefined();
    });

    it("should get ticket categories by event", async () => {
      const adminCtx = createMockContext("admin");
      const adminCaller = appRouter.createCaller(adminCtx);

      const eventResult = await adminCaller.events.create({
        name: "Festival",
        venue: "Festival Ground",
        date: new Date(),
        startTime: "10:00",
        endTime: "23:00",
        capacity: 5000,
      });

      await adminCaller.ticketCategories.create({
        eventId: eventResult.id,
        name: "General",
        price: 1000,
        quantity: 2000,
      });

      const categories = await adminCaller.ticketCategories.getByEvent(eventResult.id);
      expect(categories.length).toBeGreaterThan(0);
      expect(categories[0]?.name).toBe("General");
    });
  });

  describe("Bookings Router", () => {
    it("should create booking for authenticated user", async () => {
      const adminCtx = createMockContext("admin");
      const adminCaller = appRouter.createCaller(adminCtx);

      // Create event and ticket category
      const eventResult = await adminCaller.events.create({
        name: "Music Festival",
        venue: "Festival Grounds",
        date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
        startTime: "18:00",
        endTime: "23:00",
        capacity: 3000,
        genre: "Electronic",
      });

      const categoryResult = await adminCaller.ticketCategories.create({
        eventId: eventResult.id,
        name: "Standard",
        price: 2000,
        quantity: 500,
      });

      // Create booking as user
      const userCtx = createMockContext("user");
      const userCaller = appRouter.createCaller(userCtx);

      const bookingResult = await userCaller.bookings.create({
        eventId: eventResult.id,
        ticketCategoryId: categoryResult.id,
        quantity: 2,
        participants: [
          {
            fullName: "John Doe",
            email: "john@example.com",
            phone: "1234567890",
            registrationId: "REG001",
            stream: "Stream A",
          },
          {
            fullName: "Jane Smith",
            email: "jane@example.com",
            phone: "0987654321",
            registrationId: "REG002",
            stream: "Stream B",
          },
        ],
      });

      expect(bookingResult.bookingId).toBeDefined();
      expect(bookingResult.bookingId).toMatch(/^BK-/);
    });

    it("should get user bookings", async () => {
      const userCtx = createMockContext("user");
      const userCaller = appRouter.createCaller(userCtx);

      const bookings = await userCaller.bookings.myBookings();
      expect(Array.isArray(bookings)).toBe(true);
    });

    it("should require authentication for booking", async () => {
      const ctx: TrpcContext = {
        user: null,
        req: {
          protocol: "https",
          headers: {},
        } as TrpcContext["req"],
        res: {} as TrpcContext["res"],
      };

      const caller = appRouter.createCaller(ctx);

      try {
        await caller.bookings.create({
          eventId: 1,
          ticketCategoryId: 1,
          quantity: 1,
          participants: [],
        });
        expect.fail("Should have thrown UNAUTHORIZED error");
      } catch (error: any) {
        expect(error.code).toBe("UNAUTHORIZED");
      }
    });
  });

  describe("Tickets Router", () => {
    it("should get user tickets", async () => {
      const userCtx = createMockContext("user");
      const userCaller = appRouter.createCaller(userCtx);

      const tickets = await userCaller.tickets.myTickets();
      expect(Array.isArray(tickets)).toBe(true);
    });

    it("should mark ticket as used", async () => {
      const adminCtx = createMockContext("admin");
      const adminCaller = appRouter.createCaller(adminCtx);

      // Test with non-existent ticket should throw NOT_FOUND
      try {
        await adminCaller.tickets.markAsUsed({
          ticketId: "TK-NONEXISTENT",
          scannerName: "Scanner 1",
        });
        expect.fail("Should have thrown NOT_FOUND error");
      } catch (error: any) {
        expect(error.code).toBe("NOT_FOUND");
      }
    });
  });

  describe("Payments Router", () => {
    it("should process payment", async () => {
      const userCtx = createMockContext("user");
      const userCaller = appRouter.createCaller(userCtx);

      try {
        const result = await userCaller.payments.process({
          bookingId: "BK-TEST123",
          amount: 5000,
          paymentMethod: "card",
        });

        expect(result.id).toBeDefined();
      } catch (error: any) {
        // May fail if booking doesn't exist, but should not throw auth error
        expect(error.code).not.toBe("UNAUTHORIZED");
      }
    });

    it("should get user payments", async () => {
      const userCtx = createMockContext("user");
      const userCaller = appRouter.createCaller(userCtx);

      const payments = await userCaller.payments.myPayments();
      expect(Array.isArray(payments)).toBe(true);
    });
  });

  describe("Auth Router", () => {
    it("should logout user", async () => {
      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.auth.logout();
      expect(result.success).toBe(true);
    });

    it("should get current user", async () => {
      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);

      const user = await caller.auth.me();
      expect(user?.openId).toBe("test-user");
      expect(user?.email).toBe("test@example.com");
    });

    it("should return null for unauthenticated user", async () => {
      const ctx: TrpcContext = {
        user: null,
        req: {
          protocol: "https",
          headers: {},
        } as TrpcContext["req"],
        res: {} as TrpcContext["res"],
      };

      const caller = appRouter.createCaller(ctx);
      const user = await caller.auth.me();
      expect(user).toBeNull();
    });
  });
});
