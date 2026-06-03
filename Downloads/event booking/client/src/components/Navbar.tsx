import { useState, useEffect, type ComponentType } from "react";
import { useLocation, Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  Music,
  Menu,
  X,
  ArrowLeft,
  QrCode,
  LayoutDashboard,
  LogIn,
  Shield,
  ScanLine,
  type LucideProps,
} from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";

interface NavLink {
  label: string;
  path: string;
  icon?: ComponentType<LucideProps>;
}

interface NavbarProps {
  showBackButton?: boolean;
  backPath?: string;
  variant?: "default" | "admin" | "verification";
}

const defaultLinks: NavLink[] = [
  { label: "Events", path: "/events" },
  { label: "About", path: "#about" },
  { label: "Contact", path: "#contact" },
];

const adminLinks: NavLink[] = [
  { label: "Dashboard", path: "/admin" },
  { label: "QR Scanner", path: "/verify", icon: ScanLine },
];

export default function Navbar({
  showBackButton = false,
  backPath = "/",
  variant = "default",
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [location, setLocation] = useLocation();
  const { user, loading } = useAuth();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location]);

  const links = variant === "admin" || variant === "verification"
    ? adminLinks
    : defaultLinks;

  const brandLabel =
    variant === "admin" || variant === "verification"
      ? "PULSE Admin"
      : "PULSE";

  const handleNavClick = (path: string) => {
    setMobileOpen(false);
    if (path.startsWith("#")) {
      const el = document.querySelector(path);
      el?.scrollIntoView({ behavior: "smooth" });
    } else {
      setLocation(path);
    }
  };

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? "bg-black/80 backdrop-blur-xl border-b border-white/5 shadow-lg shadow-purple-500/5"
            : "bg-transparent"
        }`}
      >
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            {/* Left: Logo / Back button */}
            <div className="flex items-center gap-3">
              {showBackButton && (
                <button
                  onClick={() => setLocation(backPath)}
                  className="flex items-center justify-center h-9 w-9 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 transition-colors"
                  aria-label="Go back"
                >
                  <ArrowLeft className="h-4 w-4 text-gray-300" />
                </button>
              )}

              <Link href="/" className="flex items-center gap-2 group">
                <div className="flex items-center justify-center h-10 w-10 rounded-xl bg-white shadow-lg shadow-orange-500/20 group-hover:shadow-orange-500/40 transition-shadow">
                  <img src="https://www.lpu.in/images/logo/logo.png" alt="LPU Logo" className="h-8 w-8 object-contain" />
                </div>
                <span className="text-xl font-bold font-mono tracking-tight text-white group-hover:text-orange-400 transition-colors">
                  Pulse Events
                </span>
                {(variant === "admin" || variant === "verification") && (
                  <Shield className="h-3.5 w-3.5 text-purple-400 ml-0.5" />
                )}
              </Link>
            </div>

            {/* Center: Desktop links */}
            <div className="hidden md:flex items-center gap-1">
              {links.map((link) => {
                const isActive = location === link.path;
                return (
                  <button
                    key={link.path}
                    onClick={() => handleNavClick(link.path)}
                    className={`relative px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                      isActive
                        ? "text-white"
                        : "text-gray-400 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      {link.icon && (() => {
                        const Icon = link.icon;
                        return <Icon className="h-3.5 w-3.5" />;
                      })()}
                      {link.label}
                    </span>
                    {isActive && (
                      <motion.div
                        layoutId="navbar-active"
                        className="absolute inset-0 rounded-lg bg-white/10 border border-purple-500/30"
                        transition={{ type: "spring", stiffness: 350, damping: 30 }}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Right: Auth + Hamburger */}
            <div className="flex items-center gap-3">
              {/* Desktop auth buttons */}
              <div className="hidden md:flex items-center gap-2">
                {!loading && (
                  <>
                    {user ? (
                      <button
                        onClick={() => setLocation(user.role === "admin" ? "/admin" : "/dashboard")}
                        className="btn-neon flex items-center gap-2 text-sm !py-2 !px-4"
                      >
                        <LayoutDashboard className="h-4 w-4" />
                        Dashboard
                      </button>
                    ) : (
                      <button
                        onClick={() => setLocation("/login")}
                        className="btn-neon-outline flex items-center gap-2 text-sm !py-2 !px-4"
                      >
                        <LogIn className="h-4 w-4" />
                        Sign In
                      </button>
                    )}
                  </>
                )}
              </div>

              {/* Mobile hamburger */}
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="md:hidden flex items-center justify-center h-9 w-9 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 transition-colors"
                aria-label="Toggle menu"
              >
                {mobileOpen ? (
                  <X className="h-5 w-5 text-gray-300" />
                ) : (
                  <Menu className="h-5 w-5 text-gray-300" />
                )}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile slide-out overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden"
            />

            {/* Slide-out panel */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 250 }}
              className="fixed top-0 right-0 z-50 h-full w-72 bg-black/95 border-l border-white/10 backdrop-blur-xl md:hidden"
            >
              <div className="flex flex-col h-full">
                {/* Close */}
                <div className="flex items-center justify-between p-4 border-b border-white/10">
                  <span className="text-sm font-bold text-gray-400 uppercase tracking-widest">
                    Menu
                  </span>
                  <button
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-center h-8 w-8 rounded-lg hover:bg-white/10 transition-colors"
                    aria-label="Close menu"
                  >
                    <X className="h-5 w-5 text-gray-400" />
                  </button>
                </div>

                {/* Links */}
                <div className="flex-1 py-4 px-3 space-y-1">
                  {links.map((link, i) => {
                    const isActive = location === link.path;
                    return (
                      <motion.button
                        key={link.path}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        onClick={() => handleNavClick(link.path)}
                        className={`w-full text-left px-4 py-3 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
                          isActive
                            ? "bg-purple-500/15 text-purple-300 border border-purple-500/30"
                            : "text-gray-300 hover:bg-white/5 hover:text-white"
                        }`}
                      >
                        {link.icon && (() => {
                          const Icon = link.icon;
                          return <Icon className="h-4 w-4" />;
                        })()}
                        {link.label}
                      </motion.button>
                    );
                  })}
                </div>

                {/* Mobile auth */}
                <div className="p-4 border-t border-white/10">
                  {!loading && (
                    <>
                      {user ? (
                        <button
                          onClick={() => {
                            setMobileOpen(false);
                            setLocation(user.role === "admin" ? "/admin" : "/dashboard");
                          }}
                          className="btn-neon w-full flex items-center justify-center gap-2 text-sm"
                        >
                          <LayoutDashboard className="h-4 w-4" />
                          Dashboard
                        </button>
                      ) : (
                        <button
                          onClick={() => {
                            setMobileOpen(false);
                            setLocation("/login");
                          }}
                          className="btn-neon-outline w-full flex items-center justify-center gap-2 text-sm"
                        >
                          <LogIn className="h-4 w-4" />
                          Sign In
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
