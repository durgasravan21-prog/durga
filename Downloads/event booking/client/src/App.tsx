import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import EventsPage from "./pages/EventsPage";
import EventDetailPage from "./pages/EventDetailPage";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import AdminDashboard from "./pages/AdminDashboard";
import TicketVerificationPage from "./pages/TicketVerificationPage";
import BookingConfirmationPage from "./pages/BookingConfirmationPage";
import RegisterPage from "./pages/RegisterPage";
import OtpVerificationPage from "./pages/OtpVerificationPage";
import { useAuth } from "./_core/hooks/useAuth";
import { Spinner } from "./components/ui/spinner";
import { useEffect, useRef, useCallback, memo } from "react";
import { toast } from "sonner";

// ─── 10-minute inactivity auto-logout & auto-refresh ────────────────
const INACTIVITY_TIMEOUT_MS = 10 * 60 * 1000; // 10 minutes
const AUTO_REFRESH_MS = 10 * 60 * 1000; // 10 minutes

function useInactivityLogout() {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Read user/logout from localStorage to avoid re-render triggers
  const logoutRef = useRef<(() => void) | null>(null);

  // Only update the ref, don't cause re-renders
  const { user, logout } = useAuth();
  logoutRef.current = logout;

  const hasUser = !!user;

  const resetTimer = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (!hasUser) return;
    timerRef.current = setTimeout(() => {
      toast.warning("Session expired due to inactivity. Logging out...");
      setTimeout(() => {
        logoutRef.current?.();
        window.location.href = "/login";
      }, 1500);
    }, INACTIVITY_TIMEOUT_MS);
  }, [hasUser]);

  useEffect(() => {
    if (!hasUser) return;

    const events = ["mousedown", "keydown", "scroll", "touchstart"];
    const handler = () => resetTimer();

    events.forEach((e) => window.addEventListener(e, handler, { passive: true }));
    resetTimer();

    return () => {
      events.forEach((e) => window.removeEventListener(e, handler));
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [hasUser, resetTimer]);
}

function useAutoRefresh() {
  useEffect(() => {
    const timer = setTimeout(() => {
      window.location.reload();
    }, AUTO_REFRESH_MS);
    return () => clearTimeout(timer);
  }, []);
}

// ─── Protected Route (stable, memoized) ─────────────────────────────

function ProtectedRoute({ component: Component, requiredRole }: { component: React.ComponentType; requiredRole?: string }) {
  const { user, loading } = useAuth();

  if (loading && !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Spinner className="h-8 w-8" />
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  if (requiredRole && user.role !== requiredRole) {
    return <NotFound />;
  }

  return <Component />;
}

// ─── Stable Route Components (defined OUTSIDE Router to prevent remounting) ──

const DashboardRoute = memo(() => <ProtectedRoute component={DashboardPage} />);
DashboardRoute.displayName = "DashboardRoute";

const AdminRoute = memo(() => <ProtectedRoute component={AdminDashboard} requiredRole="admin" />);
AdminRoute.displayName = "AdminRoute";

const VerifyRoute = memo(() => <ProtectedRoute component={TicketVerificationPage} requiredRole="admin" />);
VerifyRoute.displayName = "VerifyRoute";

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/events"} component={EventsPage} />
      <Route path={"/events/:id"} component={EventDetailPage} />
      <Route path={"/login"} component={LoginPage} />
      <Route path={"/register"} component={RegisterPage} />
      <Route path={"/verify-otp"} component={OtpVerificationPage} />
      <Route path={"/dashboard"} component={DashboardRoute} />
      <Route path={"/admin"} component={AdminRoute} />
      <Route path={"/verify"} component={VerifyRoute} />
      <Route path={"/confirmation/:bookingId"} component={BookingConfirmationPage} />
      <Route path={"/404"} component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function SessionManager() {
  useInactivityLogout();
  useAutoRefresh();
  return null;
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster />
          <SessionManager />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
