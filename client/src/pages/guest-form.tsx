import { useQuery, useMutation } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Phone, Globe, IdCard, Tag, Check } from "lucide-react";
import { useState } from "react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Booking } from "@shared/schema";

type WizardStep = "contact" | "nationality" | "details" | "success";

export default function GuestForm() {
  const [, params] = useRoute("/guest/:token");
  const { token } = params || {};
  const { toast } = useToast();
  
  const [currentStep, setCurrentStep] = useState<WizardStep>("contact");
  const [formData, setFormData] = useState({
    phone: "",
    nationality: "",
    guests: [] as Array<{
      firstName: string;
      middleName: string;
      lastName: string;
      birthDate: string;
      citizenship?: string;
      passportNumber?: string;
      countryOfBirth?: string;
    }>
  });

  const { data: booking, isLoading } = useQuery<Booking>({
    queryKey: ["/api/guest-form", token],
    enabled: !!token,
  });

  const submitMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("POST", `/api/guest-form/${token}`, data);
    },
    onSuccess: () => {
      setCurrentStep("success");
      toast({
        title: "Success",
        description: "Your guest information has been submitted successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to submit guest information.",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card>
          <CardContent className="p-6">
            <p className="text-muted-foreground">Loading booking information...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card>
          <CardContent className="p-6 text-center">
            <h1 className="text-xl font-semibold mb-2">Booking Not Found</h1>
            <p className="text-muted-foreground">The booking link is invalid or has expired.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (booking.guestDataSubmitted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card>
          <CardContent className="p-6 text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Check className="text-green-600 h-8 w-8" />
            </div>
            <h1 className="text-xl font-semibold mb-2">Already Submitted</h1>
            <p className="text-muted-foreground">Guest information for this booking has already been submitted.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const initializeGuests = () => {
    const guests = Array.from({ length: booking.guestCount }, () => ({
      firstName: "",
      middleName: "",
      lastName: "",
      birthDate: "",
      citizenship: "",
      passportNumber: "",
      countryOfBirth: "",
    }));
    setFormData(prev => ({ ...prev, guests }));
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.phone === booking.phone) {
      setCurrentStep("nationality");
    } else {
      toast({
        title: "Phone number mismatch",
        description: "The phone number doesn't match the booking.",
        variant: "destructive",
      });
    }
  };

  const handleNationalitySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.nationality) {
      initializeGuests();
      setCurrentStep("details");
    }
  };

  const handleDetailsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitMutation.mutate({
      phone: formData.phone,
      nationality: formData.nationality,
      guests: formData.guests,
    });
  };

  const updateGuest = (index: number, field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      guests: prev.guests.map((guest, i) => 
        i === index ? { ...guest, [field]: value } : guest
      )
    }));
  };

  const stepProgress = {
    contact: 33,
    nationality: 66,
    details: 100,
    success: 100,
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="flex flex-col min-h-screen">
        {/* Header */}
        <div className="bg-card border-b border-border px-6 py-4">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-xl font-semibold" data-testid="form-title">Guest Information Form</h1>
                <p className="text-sm text-muted-foreground">
                  Booking: <span data-testid="booking-id">{booking.bookingId}</span> - <span data-testid="main-guest-name">{booking.mainGuestName}</span>
                </p>
              </div>
              <div className="text-sm text-muted-foreground">
                Step {currentStep === "contact" ? 1 : currentStep === "nationality" ? 2 : currentStep === "details" ? 3 : 4} of 4
              </div>
            </div>
            
            {/* Progress Bar */}
            <div className="w-full bg-muted rounded-full h-2">
              <div 
                className="bg-primary h-2 rounded-full transition-all duration-300" 
                style={{ width: `${stepProgress[currentStep]}%` }}
                data-testid="progress-bar"
              />
            </div>
          </div>
        </div>
        
        {/* Content */}
        <div className="flex-1 px-6 py-8">
          <div className="max-w-2xl mx-auto">
            {currentStep === "contact" && (
              <div data-testid="step-contact">
                <div className="text-center mb-8">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Phone className="text-primary h-8 w-8" />
                  </div>
                  <h2 className="text-2xl font-bold mb-2">Verify Your Contact Information</h2>
                  <p className="text-muted-foreground">Please confirm your phone number to continue</p>
                </div>
                
                <form onSubmit={handleContactSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                      placeholder="+359 888 123 456"
                      className="text-center text-lg"
                      required
                      data-testid="input-phone"
                    />
                    <p className="text-xs text-muted-foreground text-center">
                      Enter the phone number associated with your booking
                    </p>
                  </div>
                  
                  <Button type="submit" className="w-full" data-testid="button-continue-contact">
                    Continue
                  </Button>
                </form>
              </div>
            )}

            {currentStep === "nationality" && (
              <div data-testid="step-nationality">
                <div className="text-center mb-8">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Globe className="text-primary h-8 w-8" />
                  </div>
                  <h2 className="text-2xl font-bold mb-2">Guest Nationality</h2>
                  <p className="text-muted-foreground">What is the nationality of your guests?</p>
                </div>
                
                <form onSubmit={handleNationalitySubmit} className="space-y-6">
                  <RadioGroup 
                    value={formData.nationality} 
                    onValueChange={(value) => setFormData(prev => ({ ...prev, nationality: value }))}
                    className="space-y-4"
                  >
                    <div className="flex items-center space-x-4 p-4 border border-border rounded-lg">
                      <RadioGroupItem value="bulgarian" id="bulgarian" data-testid="radio-bulgarian" />
                      <label htmlFor="bulgarian" className="flex items-center space-x-4 flex-1 cursor-pointer">
                        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                          <IdCard className="text-green-600 h-6 w-6" />
                        </div>
                        <div>
                          <h3 className="font-semibold">Bulgarian Citizens</h3>
                          <p className="text-sm text-muted-foreground">All guests are Bulgarian citizens</p>
                        </div>
                      </label>
                    </div>
                    
                    <div className="flex items-center space-x-4 p-4 border border-border rounded-lg">
                      <RadioGroupItem value="international" id="international" data-testid="radio-international" />
                      <label htmlFor="international" className="flex items-center space-x-4 flex-1 cursor-pointer">
                        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                          <Tag className="text-blue-600 h-6 w-6" />
                        </div>
                        <div>
                          <h3 className="font-semibold">International Guests</h3>
                          <p className="text-sm text-muted-foreground">Guests from other countries</p>
                        </div>
                      </label>
                    </div>
                  </RadioGroup>
                  
                  <div className="flex space-x-4">
                    <Button 
                      type="button" 
                      variant="outline" 
                      className="flex-1"
                      onClick={() => setCurrentStep("contact")}
                      data-testid="button-back-nationality"
                    >
                      Back
                    </Button>
                    <Button type="submit" className="flex-1" data-testid="button-continue-nationality">
                      Continue
                    </Button>
                  </div>
                </form>
              </div>
            )}

            {currentStep === "details" && (
              <div data-testid="step-details">
                <div className="text-center mb-8">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    {formData.nationality === "bulgarian" ? (
                      <IdCard className="text-primary h-8 w-8" />
                    ) : (
                      <Tag className="text-primary h-8 w-8" />
                    )}
                  </div>
                  <h2 className="text-2xl font-bold mb-2">
                    {formData.nationality === "bulgarian" ? "Bulgarian" : "International"} Guest Details
                  </h2>
                  <p className="text-muted-foreground">
                    Please provide {formData.nationality === "bulgarian" ? "identification" : "passport"} information for all guests
                  </p>
                </div>
                
                <form onSubmit={handleDetailsSubmit} className="space-y-8">
                  {formData.guests.map((guest, index) => (
                    <Card key={index} data-testid={`guest-form-${index}`}>
                      <CardContent className="p-6">
                        <h3 className="text-lg font-semibold mb-4 flex items-center">
                          <span className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center text-sm font-medium mr-3">
                            {index + 1}
                          </span>
                          Guest {index + 1}
                        </h3>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor={`firstName-${index}`}>First Name</Label>
                            <Input
                              id={`firstName-${index}`}
                              value={guest.firstName}
                              onChange={(e) => updateGuest(index, "firstName", e.target.value)}
                              required
                              data-testid={`input-first-name-${index}`}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor={`middleName-${index}`}>Middle Name</Label>
                            <Input
                              id={`middleName-${index}`}
                              value={guest.middleName}
                              onChange={(e) => updateGuest(index, "middleName", e.target.value)}
                              data-testid={`input-middle-name-${index}`}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor={`lastName-${index}`}>Last Name</Label>
                            <Input
                              id={`lastName-${index}`}
                              value={guest.lastName}
                              onChange={(e) => updateGuest(index, "lastName", e.target.value)}
                              required
                              data-testid={`input-last-name-${index}`}
                            />
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                          <div className="space-y-2">
                            <Label htmlFor={`birthDate-${index}`}>Birth Date</Label>
                            <Input
                              id={`birthDate-${index}`}
                              type="date"
                              value={guest.birthDate}
                              onChange={(e) => updateGuest(index, "birthDate", e.target.value)}
                              required
                              data-testid={`input-birth-date-${index}`}
                            />
                          </div>
                          
                          {formData.nationality === "bulgarian" ? (
                            <div className="space-y-2">
                              <Label htmlFor={`citizenship-${index}`}>Citizenship</Label>
                              <Select 
                                value={guest.citizenship} 
                                onValueChange={(value) => updateGuest(index, "citizenship", value)}
                              >
                                <SelectTrigger data-testid={`select-citizenship-${index}`}>
                                  <SelectValue placeholder="Select Citizenship" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="bulgarian">Bulgarian</SelectItem>
                                  <SelectItem value="dual">Dual Citizenship</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          ) : (
                            <>
                              <div className="space-y-2">
                                <Label htmlFor={`passportNumber-${index}`}>Tag Number</Label>
                                <Input
                                  id={`passportNumber-${index}`}
                                  value={guest.passportNumber}
                                  onChange={(e) => updateGuest(index, "passportNumber", e.target.value)}
                                  required
                                  data-testid={`input-passport-${index}`}
                                />
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor={`countryOfBirth-${index}`}>Country of Birth</Label>
                                <Select 
                                  value={guest.countryOfBirth} 
                                  onValueChange={(value) => updateGuest(index, "countryOfBirth", value)}
                                >
                                  <SelectTrigger data-testid={`select-birth-country-${index}`}>
                                    <SelectValue placeholder="Select Country" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="us">United States</SelectItem>
                                    <SelectItem value="uk">United Kingdom</SelectItem>
                                    <SelectItem value="de">Germany</SelectItem>
                                    <SelectItem value="fr">France</SelectItem>
                                    <SelectItem value="it">Italy</SelectItem>
                                    <SelectItem value="es">Spain</SelectItem>
                                    <SelectItem value="other">Other</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                            </>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  
                  <div className="flex space-x-4">
                    <Button 
                      type="button" 
                      variant="outline" 
                      className="flex-1"
                      onClick={() => setCurrentStep("nationality")}
                      data-testid="button-back-details"
                    >
                      Back
                    </Button>
                    <Button 
                      type="submit" 
                      className="flex-1"
                      disabled={submitMutation.isPending}
                      data-testid="button-submit-details"
                    >
                      {submitMutation.isPending ? "Submitting..." : "Submit Information"}
                    </Button>
                  </div>
                </form>
              </div>
            )}

            {currentStep === "success" && (
              <div className="text-center" data-testid="step-success">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Check className="text-green-600 h-10 w-10" />
                </div>
                <h2 className="text-2xl font-bold mb-2">Thank You!</h2>
                <p className="text-muted-foreground mb-8">
                  Your guest information has been successfully submitted. The host will receive your details for ESTI registration.
                </p>
                
                <Card className="bg-accent border-border mb-8">
                  <CardContent className="p-6">
                    <h3 className="font-semibold mb-2">What happens next?</h3>
                    <ul className="text-sm text-muted-foreground space-y-1 text-left">
                      <li>• Your information will be processed by the host</li>
                      <li>• Registration with Bulgarian ESTI will be completed</li>
                      <li>• You'll receive confirmation once everything is processed</li>
                    </ul>
                  </CardContent>
                </Card>
                
                <p className="text-sm text-muted-foreground">
                  You can now close this page. Enjoy your stay in Bulgaria!
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
