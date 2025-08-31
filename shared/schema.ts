import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, timestamp, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const bookings = pgTable("bookings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  provider: text("provider").notNull(), // airbnb, booking.com, expedia, etc.
  bookingId: text("booking_id").notNull(),
  mainGuestName: text("main_guest_name").notNull(),
  phone: text("phone").notNull(),
  guestCount: integer("guest_count").notNull(),
  checkInDate: text("check_in_date").notNull(), // ISO date string
  checkOutDate: text("check_out_date").notNull(), // ISO date string
  pricePerNight: decimal("price_per_night", { precision: 10, scale: 2 }).notNull(),
  totalPrice: decimal("total_price", { precision: 10, scale: 2 }).notNull(),
  commission: decimal("commission", { precision: 10, scale: 2 }).notNull(),
  touristTax: decimal("tourist_tax", { precision: 10, scale: 2 }).notNull(),
  vat: decimal("vat", { precision: 10, scale: 2 }).notNull(), // 9%
  guestLinkToken: text("guest_link_token").notNull().unique(),
  guestDataSubmitted: boolean("guest_data_submitted").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const guests = pgTable("guests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  bookingId: varchar("booking_id").references(() => bookings.id).notNull(),
  firstName: text("first_name").notNull(),
  middleName: text("middle_name"),
  lastName: text("last_name").notNull(),
  birthDate: text("birth_date").notNull(), // ISO date string
  nationality: text("nationality").notNull(), // 'bulgarian' or 'international'
  citizenship: text("citizenship"), // for Bulgarian guests
  passportNumber: text("passport_number"), // for international guests
  countryOfBirth: text("country_of_birth"), // for international guests
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertBookingSchema = createInsertSchema(bookings).omit({
  id: true,
  guestLinkToken: true,
  guestDataSubmitted: true,
  createdAt: true,
});

export const insertGuestSchema = createInsertSchema(guests).omit({
  id: true,
  createdAt: true,
});

export const guestDataSubmissionSchema = z.object({
  phone: z.string().min(1, "Phone number is required"),
  nationality: z.enum(["bulgarian", "international"]),
  guests: z.array(z.object({
    firstName: z.string().min(1, "First name is required"),
    middleName: z.string().optional(),
    lastName: z.string().min(1, "Last name is required"),
    birthDate: z.string().min(1, "Birth date is required"),
    citizenship: z.string().optional(),
    passportNumber: z.string().optional(),
    countryOfBirth: z.string().optional(),
  })).min(1, "At least one guest is required"),
});

export type InsertBooking = z.infer<typeof insertBookingSchema>;
export type Booking = typeof bookings.$inferSelect;
export type InsertGuest = z.infer<typeof insertGuestSchema>;
export type Guest = typeof guests.$inferSelect;
export type GuestDataSubmission = z.infer<typeof guestDataSubmissionSchema>;
