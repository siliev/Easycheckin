import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Eye, Link2, Edit } from "lucide-react";
import AddBookingModal from "@/components/add-booking-modal";
import { useState } from "react";
import { format } from "date-fns";
import type { Booking } from "@shared/schema";

export default function Bookings() {
  const [showAddBooking, setShowAddBooking] = useState(false);

  const { data: bookings, isLoading } = useQuery<Booking[]>({
    queryKey: ["/api/bookings"],
  });

  const copyGuestLink = (token: string) => {
    const url = `${window.location.origin}/guest/${token}`;
    navigator.clipboard.writeText(url);
  };

  return (
    <div className="flex flex-col">
      {/* Header */}
      <header className="bg-card border-b border-border px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold" data-testid="page-title">Bookings</h2>
            <p className="text-sm text-muted-foreground">Manage all your AirBnB bookings</p>
          </div>
          <Button 
            onClick={() => setShowAddBooking(true)}
            className="flex items-center space-x-2"
            data-testid="button-add-booking"
          >
            <Plus className="h-4 w-4" />
            <span>Add Booking</span>
          </Button>
        </div>
      </header>

      {/* Bookings Content */}
      <div className="flex-1 p-6">
        <Card>
          <div className="px-6 py-4 border-b border-border">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">All Bookings</h3>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Booking ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Guest
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Dates
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Guests
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Total Price
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-4 text-center text-muted-foreground">
                      Loading bookings...
                    </td>
                  </tr>
                ) : !bookings || bookings.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-4 text-center text-muted-foreground">
                      No bookings found. Add your first booking to get started.
                    </td>
                  </tr>
                ) : (
                  bookings.map((booking) => (
                    <tr key={booking.id} className="hover:bg-muted/30" data-testid={`booking-row-${booking.id}`}>
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="text-sm font-medium" data-testid={`booking-id-${booking.id}`}>
                            {booking.bookingId}
                          </span>
                          <span className="text-xs text-muted-foreground capitalize">
                            {booking.provider}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="text-sm font-medium" data-testid={`guest-name-${booking.id}`}>
                            {booking.mainGuestName}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {booking.phone}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="text-sm">
                            {booking.checkInDate ? format(new Date(booking.checkInDate), "MMM dd, yyyy") : "N/A"}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {booking.checkOutDate ? format(new Date(booking.checkOutDate), "MMM dd, yyyy") : "N/A"}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm" data-testid={`guest-count-${booking.id}`}>
                          {booking.guestCount}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm font-medium" data-testid={`total-price-${booking.id}`}>
                          {parseFloat(booking.totalPrice).toFixed(2)} BGN
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <Badge 
                          variant={booking.guestDataSubmitted ? "default" : "secondary"}
                          className={booking.guestDataSubmitted ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}
                          data-testid={`status-${booking.id}`}
                        >
                          {booking.guestDataSubmitted ? "Complete" : "Pending"}
                        </Badge>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-primary hover:text-primary/80"
                            data-testid={`button-view-${booking.id}`}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => copyGuestLink(booking.guestLinkToken)}
                            data-testid={`button-copy-link-${booking.id}`}
                          >
                            <Link2 className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            data-testid={`button-edit-${booking.id}`}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      <AddBookingModal 
        open={showAddBooking} 
        onOpenChange={setShowAddBooking}
      />
    </div>
  );
}
