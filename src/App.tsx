import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import PlayersManagement from "./pages/admin/PlayersManagement";
import AnalysisHub from "./pages/admin/AnalysisHub";
import ScoutActivity from "./pages/admin/ScoutActivity";
import PlayerComparison from "./pages/admin/PlayerComparison";
import TeamBuilder from "./pages/admin/TeamBuilder";
import ScoutManagement from "./pages/admin/ScoutManagement";
import ScoutLogin from "./pages/scout/ScoutLogin";
import ScoutDashboard from "./pages/scout/ScoutDashboard";
import AddPlayer from "./pages/scout/AddPlayer";
import RatePlayers from "./pages/scout/RatePlayers";
import MySubmissions from "./pages/scout/MySubmissions";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          {/* Admin Routes */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/players" element={<PlayersManagement />} />
          <Route path="/admin/analysis" element={<AnalysisHub />} />
          <Route path="/admin/scout-activity" element={<ScoutActivity />} />
          <Route path="/admin/comparison" element={<PlayerComparison />} />
          <Route path="/admin/team-builder" element={<TeamBuilder />} />
          <Route path="/admin/scouts" element={<ScoutManagement />} />
          {/* Scout Routes */}
          <Route path="/scout/login" element={<ScoutLogin />} />
          <Route path="/scout/dashboard" element={<ScoutDashboard />} />
          <Route path="/scout/add-player" element={<AddPlayer />} />
          <Route path="/scout/rate-players" element={<RatePlayers />} />
          <Route path="/scout/submissions" element={<MySubmissions />} />
          {/* Catch-all */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
