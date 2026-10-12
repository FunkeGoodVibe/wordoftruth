import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index.tsx";
import NotFound from "./pages/NotFound.tsx";
import Unsubscribe from "./pages/Unsubscribe.tsx";
import CheckoutReturn from "./pages/CheckoutReturn.tsx";
import AppStorePage from "./pages/AppStore.tsx";
import WebApp from "./pages/WebApp.tsx";
import { PaymentTestModeBanner } from "@/components/PaymentTestModeBanner";
import { PromiseAudioProvider } from "@/hooks/usePromiseAudio";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <PromiseAudioProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <PaymentTestModeBanner />
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/unsubscribe" element={<Unsubscribe />} />
            <Route path="/checkout/return" element={<CheckoutReturn />} />
            <Route path="/app" element={<AppStorePage />} />
            <Route path="/webapp" element={<WebApp />} />
            <Route path="/webapp/:tab" element={<WebApp />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </PromiseAudioProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
