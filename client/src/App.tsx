import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import Bookings from "@/pages/bookings";
import GuestData from "@/pages/guest-data";
import EstiExport from "@/pages/esti-export";
import GuestForm from "@/pages/guest-form";
import Sidebar from "@/components/sidebar";

function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1">
        {children}
      </main>
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={() => <AppLayout><Dashboard /></AppLayout>} />
      <Route path="/bookings" component={() => <AppLayout><Bookings /></AppLayout>} />
      <Route path="/guest-data" component={() => <AppLayout><GuestData /></AppLayout>} />
      <Route path="/esti-export" component={() => <AppLayout><EstiExport /></AppLayout>} />
      <Route path="/guest/:token" component={GuestForm} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
