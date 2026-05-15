// src/App.tsx  — REPLACE your existing App.tsx with this
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { AppLayout } from "./components/layout/AppLayout";
import LoginPage from "./pages/LoginPage";
import Dashboard from "./pages/Dashboard";
import DailyOperations from "./pages/DailyOperations";
import ShedsPage from "./pages/farm/ShedsPage";
import FlocksPage from "./pages/farm/FlocksPage";
import RawMaterialsPage from "./pages/feed/RawMaterialsPage";
import FeedFormulasPage from "./pages/feed/FeedFormulasPage";
import FeedProductionPage from "./pages/feed/FeedProductionPage";
import NewSale from "./pages/sales/NewSale";
import SalesHistoryPage from "./pages/sales/SalesHistoryPage";
import BuyersPage from "./pages/sales/BuyersPage";
import InventoryPage from "./pages/InventoryPage";
import VendorsPage from "./pages/VendorsPage";
import ExpensesPage from "./pages/ExpensesPage";
import ReportsPage from "./pages/ReportsPage";
import NotFound from "./pages/NotFound";
import { Loader2 } from "lucide-react";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000, // 30 seconds
    },
  },
});

// Wraps protected routes — redirects to /login if not authenticated
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            {/* Public */}
            <Route path="/login" element={<LoginPage />} />

            {/* Protected */}
            <Route
              element={
                <ProtectedRoute>
                  <AppLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/" element={<Dashboard />} />
              <Route path="/daily-operations" element={<DailyOperations />} />
              <Route path="/farm-setup/sheds" element={<ShedsPage />} />
              <Route path="/farm-setup/flocks" element={<FlocksPage />} />
              <Route path="/feed/materials" element={<RawMaterialsPage />} />
              <Route path="/feed/formulas" element={<FeedFormulasPage />} />
              <Route path="/feed/production" element={<FeedProductionPage />} />
              <Route path="/sales/new" element={<NewSale />} />
              <Route path="/sales/history" element={<SalesHistoryPage />} />
              <Route path="/sales/buyers" element={<BuyersPage />} />
              <Route path="/inventory" element={<InventoryPage />} />
              <Route path="/vendors" element={<VendorsPage />} />
              <Route path="/expenses" element={<ExpensesPage />} />
              <Route path="/reports" element={<ReportsPage />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
