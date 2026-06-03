CREATE TABLE "bookings" (
	"id" serial PRIMARY KEY NOT NULL,
	"bookingId" varchar(100) NOT NULL,
	"userId" integer NOT NULL,
	"eventId" integer NOT NULL,
	"status" varchar(50) DEFAULT 'pending' NOT NULL,
	"totalAmount" numeric NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "bookings_bookingId_unique" UNIQUE("bookingId")
);
--> statement-breakpoint
CREATE TABLE "events" (
	"id" serial PRIMARY KEY NOT NULL,
	"adminId" integer NOT NULL,
	"name" varchar(255) NOT NULL,
	"date" timestamp NOT NULL,
	"venue" varchar(255) NOT NULL,
	"city" varchar(100),
	"genre" varchar(100),
	"status" varchar(50) DEFAULT 'published',
	"description" text,
	"imageUrl" text
);
--> statement-breakpoint
CREATE TABLE "participants" (
	"id" serial PRIMARY KEY NOT NULL,
	"bookingId" integer NOT NULL,
	"name" varchar(255) NOT NULL,
	"email" varchar(320),
	"age" integer,
	"gender" varchar(20)
);
--> statement-breakpoint
CREATE TABLE "payments" (
	"id" serial PRIMARY KEY NOT NULL,
	"bookingId" integer NOT NULL,
	"userId" integer NOT NULL,
	"amount" numeric NOT NULL,
	"currency" varchar(10) DEFAULT 'USD' NOT NULL,
	"provider" varchar(50) NOT NULL,
	"providerTransactionId" varchar(100),
	"status" varchar(50) DEFAULT 'pending' NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "scans" (
	"id" serial PRIMARY KEY NOT NULL,
	"ticketId" integer NOT NULL,
	"eventId" integer NOT NULL,
	"scannedAt" timestamp DEFAULT now() NOT NULL,
	"status" varchar(50) NOT NULL,
	"scannerId" integer
);
--> statement-breakpoint
CREATE TABLE "ticketCategories" (
	"id" serial PRIMARY KEY NOT NULL,
	"eventId" integer NOT NULL,
	"name" varchar(100) NOT NULL,
	"price" numeric NOT NULL,
	"capacity" integer NOT NULL,
	"description" text
);
--> statement-breakpoint
CREATE TABLE "tickets" (
	"id" serial PRIMARY KEY NOT NULL,
	"ticketId" varchar(100) NOT NULL,
	"bookingId" integer NOT NULL,
	"categoryId" integer NOT NULL,
	"status" varchar(50) DEFAULT 'active' NOT NULL,
	"qrCode" text,
	CONSTRAINT "tickets_ticketId_unique" UNIQUE("ticketId")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"openId" varchar(64) NOT NULL,
	"name" text,
	"email" varchar(320),
	"phone" varchar(20),
	"passwordHash" varchar(255),
	"otpCode" varchar(10),
	"otpExpiresAt" timestamp,
	"isVerified" boolean DEFAULT false NOT NULL,
	"loginMethod" varchar(64),
	"role" varchar(20) DEFAULT 'user' NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL,
	"lastSignedIn" timestamp DEFAULT now() NOT NULL,
	"totpSecret" varchar(255),
	"totpEnabled" boolean DEFAULT false,
	CONSTRAINT "users_openId_unique" UNIQUE("openId"),
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
