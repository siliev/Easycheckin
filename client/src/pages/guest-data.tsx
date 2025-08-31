import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye } from "lucide-react";
import { format } from "date-fns";
import type { Guest, Booking } from "@shared/schema";

export default function GuestData() {
  const { data: guests, isLoading } = useQuery<Guest[]>({
    queryKey: ["/api/guests"],
  });

  const { data: bookings } = useQuery<Booking[]>({
    queryKey: ["/api/bookings"],
  });

  // Group guests by booking
  const guestsByBooking = guests?.reduce((acc, guest) => {
    if (!acc[guest.bookingId]) {
      acc[guest.bookingId] = [];
    }
    acc[guest.bookingId].push(guest);
    return acc;
  }, {} as Record<string, Guest[]>) || {};

  return (
    <div className="flex flex-col">
      {/* Header */}
      <header className="bg-card border-b border-border px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold" data-testid="page-title">Guest Data</h2>
            <p className="text-sm text-muted-foreground">View and manage guest information for ESTI compliance</p>
          </div>
        </div>
      </header>

      {/* Guest Data Content */}
      <div className="flex-1 p-6">
        {isLoading ? (
          <Card>
            <CardContent className="p-6 text-center text-muted-foreground">
              Loading guest data...
            </CardContent>
          </Card>
        ) : !guests || guests.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-center text-muted-foreground">
              No guest data found. Guest information will appear here once guests complete their forms.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {Object.entries(guestsByBooking).map(([bookingId, bookingGuests]) => {
              const booking = bookings?.find(b => b.id === bookingId);
              if (!booking) return null;

              return (
                <Card key={bookingId} data-testid={`booking-guests-${bookingId}`}>
                  <div className="px-6 py-4 border-b border-border">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-semibold" data-testid={`booking-title-${bookingId}`}>
                          Booking {booking.bookingId}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {booking.mainGuestName} • {booking.guestCount} guests • 
                          {booking.checkInDate ? format(new Date(booking.checkInDate), "MMM dd") : "N/A"} - {booking.checkOutDate ? format(new Date(booking.checkOutDate), "MMM dd, yyyy") : "N/A"}
                        </p>
                      </div>
                      <Badge 
                        variant="default"
                        className="bg-green-100 text-green-800"
                      >
                        {bookingGuests.length} Guest{bookingGuests.length !== 1 ? 's' : ''} Registered
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-muted/50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                            Name
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                            Birth Date
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                            Nationality
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                            Additional Info
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {bookingGuests.map((guest) => (
                          <tr key={guest.id} className="hover:bg-muted/30" data-testid={`guest-row-${guest.id}`}>
                            <td className="px-6 py-4">
                              <div className="flex flex-col">
                                <span className="text-sm font-medium" data-testid={`guest-name-${guest.id}`}>
                                  {guest.firstName} {guest.middleName && `${guest.middleName} `}{guest.lastName}
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <span className="text-sm" data-testid={`guest-birthdate-${guest.id}`}>
                                {guest.birthDate ? format(new Date(guest.birthDate), "MMM dd, yyyy") : "N/A"}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <Badge 
                                variant="outline"
                                className={guest.nationality === "bulgarian" ? "border-green-200 text-green-800" : "border-blue-200 text-blue-800"}
                                data-testid={`guest-nationality-${guest.id}`}
                              >
                                {guest.nationality === "bulgarian" ? "Bulgarian" : "International"}
                              </Badge>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-sm text-muted-foreground">
                                {guest.nationality === "bulgarian" ? (
                                  <span data-testid={`guest-citizenship-${guest.id}`}>
                                    Citizenship: {guest.citizenship}
                                  </span>
                                ) : (
                                  <div>
                                    <div data-testid={`guest-passport-${guest.id}`}>
                                      Passport: {guest.passportNumber}
                                    </div>
                                    <div data-testid={`guest-birth-country-${guest.id}`}>
                                      Birth Country: {guest.countryOfBirth}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-primary hover:text-primary/80"
                                data-testid={`button-view-guest-${guest.id}`}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
