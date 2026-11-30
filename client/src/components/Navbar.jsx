import React from 'react';
import { Link } from 'react-router-dom';
import { useKill } from '../hooks/useKill';

const Navbar = () => {
  const { hotlineConfig } = useKill();
  const hotlineNumber = hotlineConfig?.number || '+8801885165203';
  const isHotlineLive = hotlineConfig?.isLive !== false;

  return (
    <header className="sticky top-0 z-50 w-full bg-white border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-bold text-xl text-indigo-700">
          <span>BD Paint Pro</span>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-700">
          <Link to="/" className="hover:text-indigo-600 transition">Home</Link>
          <Link to="/services" className="hover:text-indigo-600 transition">Services</Link>
          <Link to="/materials" className="hover:text-indigo-600 transition">Paint Store</Link>
          <Link to="/verify-warranty" className="hover:text-indigo-600 transition">Verify Warranty</Link>
          <Link to="/legal" className="hover:text-indigo-600 transition">Contract</Link>
        </nav>

        <div className="flex items-center gap-3">
          {isHotlineLive && (
            <a
              href={`tel:${hotlineNumber.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>{hotlineNumber}</span>
            </a>
          )}
          <Link
            to="/login"
            className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 transition"
          >
            Sign In
          </Link>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
