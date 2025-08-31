import { type Booking, type InsertBooking, type Guest, type InsertGuest, type GuestDataSubmission } from "@shared/schema";
import { randomUUID } from "crypto";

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

export class MemStorage implements IStorage {
  private bookings: Map<string, Booking>;
  private guests: Map<string, Guest>;

  constructor() {
    this.bookings = new Map();
    this.guests = new Map();
  }

  async createBooking(insertBooking: InsertBooking): Promise<Booking> {
    const id = randomUUID();
    const guestLinkToken = randomUUID();
    const booking: Booking = { 
      ...insertBooking, 
      id, 
      guestLinkToken, 
      guestDataSubmitted: false,
      createdAt: new Date()
    };
    this.bookings.set(id, booking);
    return booking;
  }

  async getBookings(): Promise<Booking[]> {
    return Array.from(this.bookings.values()).sort((a, b) => 
      new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime()
    );
  }

  async getBookingById(id: string): Promise<Booking | undefined> {
    return this.bookings.get(id);
  }

  async getBookingByToken(token: string): Promise<Booking | undefined> {
    return Array.from(this.bookings.values()).find(
      (booking) => booking.guestLinkToken === token
    );
  }

  async updateBookingGuestDataStatus(id: string, submitted: boolean): Promise<void> {
    const booking = this.bookings.get(id);
    if (booking) {
      booking.guestDataSubmitted = submitted;
      this.bookings.set(id, booking);
    }
  }

  async createGuests(insertGuests: InsertGuest[]): Promise<Guest[]> {
    const guests: Guest[] = [];
    for (const insertGuest of insertGuests) {
      const id = randomUUID();
      const guest: Guest = { 
        ...insertGuest, 
        id, 
        createdAt: new Date(),
        middleName: insertGuest.middleName || null,
        citizenship: insertGuest.citizenship || null,
        passportNumber: insertGuest.passportNumber || null,
        countryOfBirth: insertGuest.countryOfBirth || null,
      };
      this.guests.set(id, guest);
      guests.push(guest);
    }
    return guests;
  }

  async getGuestsByBookingId(bookingId: string): Promise<Guest[]> {
    return Array.from(this.guests.values()).filter(
      (guest) => guest.bookingId === bookingId
    );
  }

  async getAllGuests(): Promise<Guest[]> {
    return Array.from(this.guests.values());
  }
}

export const storage = new MemStorage();
