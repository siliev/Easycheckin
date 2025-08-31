import { type Booking, type InsertBooking, type Guest, type InsertGuest, type GuestDataSubmission, bookings, guests } from "@shared/schema";
import { randomUUID } from "crypto";
import { db } from "./db";
import { eq } from "drizzle-orm";

export interface IStorage {
  // Booking methods
  createBooking(booking: InsertBooking): Promise<Booking>;
  getBookings(): Promise<Booking[]>;
  getBookingById(id: string): Promise<Booking | undefined>;
  getBookingByToken(token: string): Promise<Booking | undefined>;
  updateBookingGuestDataStatus(id: string, submitted: boolean): Promise<void>;
  
  // Guest methods
  createGuests(guests: InsertGuest[]): Promise<Guest[]>;
  getGuestsByBookingId(bookingId: string): Promise<Guest[]>;
  getAllGuests(): Promise<Guest[]>;
}

export class DatabaseStorage implements IStorage {
  async createBooking(insertBooking: InsertBooking): Promise<Booking> {
    const guestLinkToken = randomUUID();
    const [booking] = await db
      .insert(bookings)
      .values({
        ...insertBooking,
        guestLinkToken,
        guestDataSubmitted: false,
      })
      .returning();
    return booking;
  }

  async getBookings(): Promise<Booking[]> {
    return await db.select().from(bookings).orderBy(bookings.createdAt);
  }

  async getBookingById(id: string): Promise<Booking | undefined> {
    const [booking] = await db.select().from(bookings).where(eq(bookings.id, id));
    return booking || undefined;
  }

  async getBookingByToken(token: string): Promise<Booking | undefined> {
    const [booking] = await db.select().from(bookings).where(eq(bookings.guestLinkToken, token));
    return booking || undefined;
  }

  async updateBookingGuestDataStatus(id: string, submitted: boolean): Promise<void> {
    await db
      .update(bookings)
      .set({ guestDataSubmitted: submitted })
      .where(eq(bookings.id, id));
  }

  async createGuests(insertGuests: InsertGuest[]): Promise<Guest[]> {
    const guestRecords = await db
      .insert(guests)
      .values(insertGuests.map(guest => ({
        ...guest,
        middleName: guest.middleName || null,
        citizenship: guest.citizenship || null,
        passportNumber: guest.passportNumber || null,
        countryOfBirth: guest.countryOfBirth || null,
      })))
      .returning();
    return guestRecords;
  }

  async getGuestsByBookingId(bookingId: string): Promise<Guest[]> {
    return await db.select().from(guests).where(eq(guests.bookingId, bookingId));
  }

  async getAllGuests(): Promise<Guest[]> {
    return await db.select().from(guests);
  }
}

export const storage = new DatabaseStorage();
