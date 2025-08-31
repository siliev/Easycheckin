import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertBookingSchema, guestDataSubmissionSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all bookings
  app.get("/api/bookings", async (req, res) => {
    try {
      const bookings = await storage.getBookings();
      res.json(bookings);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch bookings" });
    }
  });

  // Create new booking
  app.post("/api/bookings", async (req, res) => {
    try {
      const bookingData = insertBookingSchema.parse(req.body);
      const booking = await storage.createBooking(bookingData);
      res.json(booking);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid booking data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create booking" });
      }
    }
  });

  // Get booking by token (for guest form)
  app.get("/api/guest-form/:token", async (req, res) => {
    try {
      const { token } = req.params;
      const booking = await storage.getBookingByToken(token);
      
      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }

      // Return booking info without sensitive data
      const { guestLinkToken, ...bookingInfo } = booking;
      res.json(bookingInfo);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch booking" });
    }
  });

  // Submit guest data
  app.post("/api/guest-form/:token", async (req, res) => {
    try {
      const { token } = req.params;
      const booking = await storage.getBookingByToken(token);
      
      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }

      if (booking.guestDataSubmitted) {
        return res.status(400).json({ message: "Guest data already submitted" });
      }

      // Verify phone number matches
      if (req.body.phone !== booking.phone) {
        return res.status(400).json({ message: "Phone number does not match booking" });
      }

      const guestData = guestDataSubmissionSchema.parse(req.body);
      
      // Create guest records
      const insertGuests = guestData.guests.map(guest => ({
        ...guest,
        bookingId: booking.id,
        nationality: guestData.nationality,
      }));

      await storage.createGuests(insertGuests);
      await storage.updateBookingGuestDataStatus(booking.id, true);

      res.json({ message: "Guest data submitted successfully" });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid guest data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to submit guest data" });
      }
    }
  });

  // Get all guests for admin
  app.get("/api/guests", async (req, res) => {
    try {
      const guests = await storage.getAllGuests();
      res.json(guests);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch guests" });
    }
  });

  // Get guests by booking ID
  app.get("/api/bookings/:id/guests", async (req, res) => {
    try {
      const { id } = req.params;
      const guests = await storage.getGuestsByBookingId(id);
      res.json(guests);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch guests for booking" });
    }
  });

  // Get dashboard stats
  app.get("/api/stats", async (req, res) => {
    try {
      const bookings = await storage.getBookings();
      const guests = await storage.getAllGuests();
      
      const activeBookings = bookings.length;
      const completedForms = bookings.filter(b => b.guestDataSubmitted).length;
      const pendingForms = bookings.filter(b => !b.guestDataSubmitted).length;
      const totalGuests = guests.length;

      res.json({
        activeBookings,
        completedForms,
        pendingForms,
        totalGuests,
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
