import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Download } from "lucide-react";
import { useState } from "react";
import { format } from "date-fns";
import type { Guest, Booking } from "@shared/schema";

export default function EstiExport() {
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [exportFormat, setExportFormat] = useState("");

  const { data: stats } = useQuery<{
    activeBookings: number;
    completedForms: number;
    pendingForms: number;
    totalGuests: number;
  }>({
    queryKey: ["/api/stats"],
  });

  const { data: bookings } = useQuery<Booking[]>({
    queryKey: ["/api/bookings"],
  });

  const { data: guests } = useQuery<Guest[]>({
    queryKey: ["/api/guests"],
  });

  const handleExport = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!dateFrom || !dateTo || !exportFormat) {
      return;
    }

    // Filter bookings by date range
    const filteredBookings = bookings?.filter(booking => {
      const checkIn = new Date(booking.checkInDate);
      const from = new Date(dateFrom);
      const to = new Date(dateTo);
      return checkIn >= from && checkIn <= to;
    }) || [];

    // Get guests for filtered bookings
    const filteredGuests = guests?.filter(guest => 
      filteredBookings.some(booking => booking.id === guest.bookingId)
    ) || [];

    // Create export data
    const exportData = filteredBookings.map(booking => {
      const bookingGuests = filteredGuests.filter(guest => guest.bookingId === booking.id);
      
      return {
        bookingId: booking.bookingId,
        provider: booking.provider,
        mainGuestName: booking.mainGuestName,
        phone: booking.phone,
        checkInDate: booking.checkInDate,
        checkOutDate: booking.checkOutDate,
        guestCount: booking.guestCount,
        totalPrice: booking.totalPrice,
        commission: booking.commission,
        touristTax: booking.touristTax,
        vat: booking.vat,
        guests: bookingGuests.map(guest => ({
          firstName: guest.firstName,
          middleName: guest.middleName,
          lastName: guest.lastName,
          birthDate: guest.birthDate,
          nationality: guest.nationality,
          citizenship: guest.citizenship,
          passportNumber: guest.passportNumber,
          countryOfBirth: guest.countryOfBirth,
        }))
      };
    });

    // Create and download file based on format
    let content = "";
    let filename = "";
    let mimeType = "";

    if (exportFormat === "csv") {
      // Create CSV content
      const csvHeaders = [
        "Booking ID", "Provider", "Main Guest", "Phone", "Check-in", "Check-out", 
        "Guest Count", "Total Price", "Commission", "Tourist Tax", "VAT",
        "Guest First Name", "Guest Middle Name", "Guest Last Name", "Guest Birth Date",
        "Guest Nationality", "Guest Citizenship", "Guest Passport", "Guest Birth Country"
      ];
      
      let csvContent = csvHeaders.join(",") + "\n";
      
      exportData.forEach(booking => {
        booking.guests.forEach(guest => {
          const row = [
            booking.bookingId,
            booking.provider,
            booking.mainGuestName,
            booking.phone,
            booking.checkInDate,
            booking.checkOutDate,
            booking.guestCount,
            booking.totalPrice,
            booking.commission,
            booking.touristTax,
            booking.vat,
            guest.firstName,
            guest.middleName || "",
            guest.lastName,
            guest.birthDate,
            guest.nationality,
            guest.citizenship || "",
            guest.passportNumber || "",
            guest.countryOfBirth || ""
          ];
          csvContent += row.join(",") + "\n";
        });
      });
      
      content = csvContent;
      filename = `esti-export-${dateFrom}-to-${dateTo}.csv`;
      mimeType = "text/csv";
    } else if (exportFormat === "json") {
      content = JSON.stringify(exportData, null, 2);
      filename = `esti-export-${dateFrom}-to-${dateTo}.json`;
      mimeType = "application/json";
    }

    // Download file
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col">
      {/* Header */}
      <header className="bg-card border-b border-border px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold" data-testid="page-title">ESTI Export</h2>
            <p className="text-sm text-muted-foreground">Export guest data for Bulgarian ESTI compliance</p>
          </div>
        </div>
      </header>

      {/* Export Content */}
      <div className="flex-1 p-6">
        <div className="max-w-2xl mx-auto">
          <Card>
            <div className="px-6 py-4 border-b border-border">
              <h3 className="text-lg font-semibold">Export Options</h3>
              <p className="text-sm text-muted-foreground">Select the data range and format for ESTI submission</p>
            </div>
            
            <CardContent className="p-6">
              <form onSubmit={handleExport} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="dateFrom">Date Range From</Label>
                    <Input
                      id="dateFrom"
                      type="date"
                      value={dateFrom}
                      onChange={(e) => setDateFrom(e.target.value)}
                      required
                      data-testid="input-date-from"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="dateTo">Date Range To</Label>
                    <Input
                      id="dateTo"
                      type="date"
                      value={dateTo}
                      onChange={(e) => setDateTo(e.target.value)}
                      required
                      data-testid="input-date-to"
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="exportFormat">Export Format</Label>
                  <Select value={exportFormat} onValueChange={setExportFormat} required>
                    <SelectTrigger data-testid="select-export-format">
                      <SelectValue placeholder="Select Format" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="csv">CSV File</SelectItem>
                      <SelectItem value="json">JSON File</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <Card className="bg-accent border-border">
                  <CardContent className="p-4">
                    <h4 className="font-medium mb-2">Data Summary</h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Total Bookings:</span>
                        <span className="font-medium ml-2" data-testid="summary-total-bookings">
                          {stats?.activeBookings || 0}
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Total Guests:</span>
                        <span className="font-medium ml-2" data-testid="summary-total-guests">
                          {stats?.totalGuests || 0}
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Complete Forms:</span>
                        <span className="font-medium ml-2" data-testid="summary-complete-forms">
                          {stats?.completedForms || 0}
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Pending Forms:</span>
                        <span className="font-medium ml-2" data-testid="summary-pending-forms">
                          {stats?.pendingForms || 0}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <div className="flex items-center justify-end space-x-4 pt-4 border-t border-border">
                  <Button 
                    type="submit" 
                    className="flex items-center space-x-2"
                    data-testid="button-export"
                  >
                    <Download className="h-4 w-4" />
                    <span>Export Data</span>
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
