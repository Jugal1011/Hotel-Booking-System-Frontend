import React from 'react';
import { Building2 } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-stone-200/80 bg-[#F3EFE9] mt-20">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#141619] text-white">
            <Building2 className="h-4 w-4" />
          </div>
          <div>
            <p className="font-display text-base font-semibold text-[#141619]">StayFinder</p>
            <p className="text-xs text-[#5A606D]">
              Dynamic Pricing &amp; Hotel Reservation Platform
            </p>
          </div>
        </div>
        <div className="flex items-center gap-6 text-xs font-medium text-[#5A606D]">
          <Link to="/" className="hover:text-[#141619] transition-colors">
            Explore Hotels
          </Link>
          <Link to="/bookings" className="hover:text-[#141619] transition-colors">
            My Trips
          </Link>
          <Link to="/profile" className="hover:text-[#141619] transition-colors">
            Account
          </Link>
          <Link to="/admin" className="hover:text-[#141619] transition-colors">
            Manager Portal
          </Link>
        </div>
      </div>
    </footer>
  );
};
