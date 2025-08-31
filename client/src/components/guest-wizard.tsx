import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Phone, Globe, IdCard, Tag } from "lucide-react";

// This component is a standalone wizard for reference
// The actual implementation is in guest-form.tsx page
export default function GuestWizard() {
  return (
    <div className="space-y-6">
      <p className="text-muted-foreground">
        Guest wizard component - see guest-form.tsx for full implementation
      </p>
    </div>
  );
}
