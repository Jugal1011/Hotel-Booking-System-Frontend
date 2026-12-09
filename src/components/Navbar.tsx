import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Building2,
  CalendarCheck,
  Compass,
  LogOut,
  Menu,
  User as UserIcon,
  X,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Navbar: React.FC = () => {
  const { isAuthenticated, isManager, user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-1.5 text-sm font-medium transition-colors px-3 py-1.5 rounded-full ${
      isActive
        ? 'bg-[#141619] text-white'
        : 'text-[#5A606D] hover:text-[#141619] hover:bg-stone-200/60'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-[#FAF8F5]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C2593F] text-white shadow-sm group-hover:bg-[#A8462E] transition-colors">
            <Building2 className="h-5 w-5" />
          </div>
          <div className="flex flex-col">
            <span className="font-display text-xl font-semibold tracking-tight text-[#141619] leading-none">
              StayFinder
            </span>
            <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#5A606D] mt-0.5">
              Curated Stays
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1.5">
          <NavLink to="/" end className={navLinkClass}>
            <Compass className="h-4 w-4" />
            Explore
          </NavLink>
          {isAuthenticated && (
            <>
              <NavLink to="/bookings" className={navLinkClass}>
                <CalendarCheck className="h-4 w-4" />
                My Trips
              </NavLink>
              <NavLink to="/profile" className={navLinkClass}>
                <UserIcon className="h-4 w-4" />
                Profile &amp; Guests
              </NavLink>
            </>
          )}
          {isManager && (
            <NavLink to="/admin" className={navLinkClass}>
              <ShieldCheck className="h-4 w-4" />
              Manager Portal
            </NavLink>
          )}
        </nav>

        {/* Desktop Auth Actions */}
        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <Link
                to="/profile"
                className="flex items-center gap-2.5 rounded-full border border-stone-200 bg-white py-1 pl-1.5 pr-3.5 text-sm font-medium text-[#141619] shadow-2xs hover:border-stone-300 transition-colors"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#141619] text-xs font-semibold text-white">
                  {user?.name?.charAt(0).toUpperCase() || 'U'}
                </span>
                <span className="max-w-[140px] truncate">{user?.name}</span>
                {isManager && (
                  <span className="rounded-full bg-[#C2593F]/10 px-2 py-0.5 text-[11px] font-semibold text-[#C2593F]">
                    Manager
                  </span>
                )}
              </Link>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#5A606D] hover:bg-stone-100 hover:text-[#141619] transition-colors cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="rounded-full px-4 py-2 text-sm font-semibold text-[#141619] hover:bg-stone-200/60 transition-colors"
              >
                Sign in
              </Link>
              <Link
                to="/signup"
                className="rounded-full bg-[#141619] px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#2a2e34] transition-colors"
              >
                Create account
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden rounded-lg p-2 text-[#141619] hover:bg-stone-200/60"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-stone-200 bg-[#FAF8F5] px-4 py-4 space-y-2">
          <NavLink
            to="/"
            end
            onClick={() => setMobileOpen(false)}
            className={navLinkClass}
          >
            <Compass className="h-4 w-4" />
            Explore
          </NavLink>
          {isAuthenticated && (
            <>
              <NavLink
                to="/bookings"
                onClick={() => setMobileOpen(false)}
                className={navLinkClass}
              >
                <CalendarCheck className="h-4 w-4" />
                My Trips
              </NavLink>
              <NavLink
                to="/profile"
                onClick={() => setMobileOpen(false)}
                className={navLinkClass}
              >
                <UserIcon className="h-4 w-4" />
                Profile &amp; Guests
              </NavLink>
            </>
          )}
          {isManager && (
            <NavLink
              to="/admin"
              onClick={() => setMobileOpen(false)}
              className={navLinkClass}
            >
              <ShieldCheck className="h-4 w-4" />
              Manager Portal
            </NavLink>
          )}
          <div className="pt-3 border-t border-stone-200 flex flex-col gap-2">
            {isAuthenticated ? (
              <button
                onClick={handleLogout}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-[#141619]"
              >
                <LogOut className="h-4 w-4" />
                Sign out ({user?.name})
              </button>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex w-full justify-center rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-[#141619]"
                >
                  Sign in
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="flex w-full justify-center rounded-xl bg-[#141619] px-4 py-2.5 text-sm font-semibold text-white"
                >
                  Create account
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
