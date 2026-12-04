import { useState } from "react";
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from "react-router";
import { getToken, getUser, logout } from "@/lib/auth";
import {
  UtensilsCrossed,
  Sparkles,
  History,
  Menu,
  X,
  User,
  LogOut,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

export default function AppLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Belum login: alihkan ke halaman login
  if (!getToken()) return <Navigate to="/login" replace />;

  const displayName = getUser()?.name || "Pemilik";
  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const navItems = [
    {
      name: "Buat Konten",
      path: "/create",
      icon: Sparkles,
      badge: null,
    },
    {
      name: "Riwayat Konten",
      path: "/history",
      icon: History,
      badge: null,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-900 flex flex-col font-sans">
      {/* Top Header */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between gap-4">
            {/* Brand Logo & Title */}
            <div className="flex items-center gap-3">
              <Link
                to="/create"
                className="group flex items-center gap-2.5 transition-transform hover:opacity-95"
              >
                <div className="size-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shadow-md shadow-primary/25 transition-transform group-hover:scale-105">
                  <UtensilsCrossed className="size-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-lg text-slate-900 tracking-tight leading-none">
                      JoToast
                    </span>
                    <Badge variant="outline" className="text-[10px] py-0 px-1.5 h-4 border-amber-300 bg-amber-50 text-amber-700 font-semibold">
                      AI Studio
                    </Badge>
                  </div>
                  <p className="text-[11px] text-slate-500 font-medium">
                    Content Creator Engine
                  </p>
                </div>
              </Link>
            </div>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname.startsWith(item.path);
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-primary/10 text-primary font-semibold"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80"
                    }`}
                  >
                    <Icon className="size-4" />
                    <span>{item.name}</span>
                    {item.badge && (
                      <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-semibold ${
                        isActive ? "bg-primary text-primary-foreground" : "bg-slate-200/70 text-slate-600"
                      }`}>
                        {item.badge}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </nav>

            {/* User Profile Info & Logout */}
            <div className="hidden sm:flex items-center gap-3">
              <div className="flex items-center gap-2.5 pl-3 border-l border-slate-200">
                <div className="size-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700">
                  <User className="size-4" />
                </div>
                <div className="text-left text-xs">
                  <p className="font-semibold text-slate-800 leading-tight">{displayName}</p>
                  <p className="text-[10px] text-slate-500">Jotoast UMKM</p>
                </div>
              </div>

              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                title="Keluar / Ganti Akun"
                className="text-slate-500 hover:text-red-600 hover:bg-red-50 gap-1.5 text-xs cursor-pointer"
              >
                <LogOut className="size-3.5" />
                <span className="hidden lg:inline">Keluar</span>
              </Button>
            </div>

            {/* Mobile Hamburger Toggle */}
            <div className="flex md:hidden items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 cursor-pointer"
                aria-label={mobileMenuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-nav-menu"
              >
                {mobileMenuOpen ? <X className="size-6" /> : <Menu className="size-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div id="mobile-nav-menu" className="md:hidden border-b border-slate-200 bg-white px-4 pt-2 pb-4 flex flex-col gap-2 animate-in slide-in-from-top-2">
            <div className="py-2.5 px-3 rounded-xl bg-amber-50/70 border border-amber-200/60 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <User className="size-4 text-amber-700 shrink-0" />
                <span className="text-xs font-semibold text-amber-900 truncate">{displayName}</span>
              </div>
              <Badge variant="outline" className="text-[10px] bg-white shrink-0">UMKM Mode</Badge>
            </div>

            <div className="flex flex-col gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname.startsWith(item.path);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-medium min-h-[44px] transition-colors ${
                      isActive
                        ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                        : "text-slate-700 hover:bg-slate-100 active:bg-slate-200"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="size-4.5 shrink-0" />
                      <span>{item.name}</span>
                    </div>
                    {item.badge && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-black/10">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>

            <Separator className="my-1" />
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                handleLogout();
              }}
              className="flex items-center gap-2.5 px-3.5 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 rounded-xl min-h-[44px] cursor-pointer"
            >
              <LogOut className="size-4 shrink-0" />
              <span>Keluar</span>
            </button>
          </div>
        )}
      </header>

      {/* Main Outlet */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-5 sm:py-8">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>© 2026 Jotoast AI Studio — Asah Capstone Project (A26-CS037)</p>
          <p className="text-slate-400 text-[11px]">
            Frontend by Ahmad Dani • UMKM Jotoast
          </p>
        </div>
      </footer>
    </div>
  );
}
