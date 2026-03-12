// src/pages/Navbar.jsx
import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { clearSession } from '../utils/auth';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const stored = (() => {
    try {
      return JSON.parse(localStorage.getItem('adminData') || '{}');
    } catch {
      return {};
    }
  })();

  const initials = (stored.name || stored.email || 'A')
    .split(' ')
    .map((s) => s[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const handleViewProfile = () => {
    setMenuOpen(false);
    navigate('/admin/profile');
  };

  const handleAddAdmin = () => {
    setMenuOpen(false);
    navigate('/admin/add-admin');
  };

  const handleLogout = () => {
    setMenuOpen(false);
    clearSession();
    navigate('/login');
  };

  const navItems = [
    { label: 'Dashboard', path: '/admin/dashboard' },
    { label: 'Faculty', path: '/admin/faculties' },
    { label: 'Courses', path: '/admin/courses', activePaths: ['/admin/course', '/admin/question-banks'] },
    { label: 'Batch', path: '/admin/batches' },
    { label: 'Students', path: '/admin/students' },
    { label: 'Chat', path: '/admin/chats' },
  ];

  const isItemActive = (item) => {
    const activePaths = item.activePaths || [item.path];
    return activePaths.some((p) => location.pathname.startsWith(p));
  };

  return (
    <>
      <nav className="w-full lms-nav z-50 relative">
        <div className="lms-container flex items-center justify-between py-3 gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <h1
              className="text-lg font-bold tracking-tight text-white cursor-pointer hover:text-indigo-100 transition-colors truncate"
              onClick={() => navigate('/admin/dashboard')}
            >
              CodeZero LMS
            </h1>
            <span className="hidden md:inline-flex text-[11px] font-semibold px-2 py-1 rounded-md bg-white/15 text-white/90 border border-white/20">
              Administrator
            </span>
          </div>

          {/* Nav Items - Desktop */}
          <div className="hidden lg:flex items-center gap-2 rounded-2xl bg-white/10 p-1.5">
            {navItems.map((item) => {
              const selected = isItemActive(item);
              return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`lms-nav-pill ${selected ? 'lms-nav-pill-active' : 'hover:bg-white/10'}`}
              >
                {item.label}
              </button>
              );
            })}
          </div>

          {/* Profile Dropdown */}
          <div className="relative ml-auto">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Account menu"
              title={stored.name || stored.email || 'Account'}
              className="flex items-center gap-2 p-1 rounded-full hover:bg-white/10 transition-colors"
            >
              <div className="w-9 h-9 rounded-full bg-white/25 border border-white/30 flex items-center justify-center text-white font-bold text-sm">
                {initials}
              </div>
              <ChevronDown className="w-4 h-4 text-white hidden md:block" />
            </button>

            {/* Dropdown Menu */}
            {menuOpen && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setMenuOpen(false)}
                ></div>
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl z-20 overflow-hidden">
                  <button
                    onClick={handleViewProfile}
                    className="w-full text-left px-4 py-3 hover:bg-gray-100 transition-colors text-gray-800 font-medium"
                  >
                    View Profile
                  </button>
                  <button
                    onClick={handleAddAdmin}
                    className="w-full text-left px-4 py-3 hover:bg-gray-100 transition-colors text-gray-800 font-medium border-t border-gray-200"
                  >
                    Add Admin
                  </button>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-3 hover:bg-gray-100 transition-colors text-gray-800 font-medium border-t border-gray-200"
                  >
                    Logout
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Mobile Nav Items */}
        <div className="lg:hidden lms-container flex gap-2 pb-3 overflow-x-auto">
          {navItems.map((item) => {
            const selected = isItemActive(item);
            return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`flex-shrink-0 px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                selected ? 'bg-white text-slate-900' : 'text-white bg-white/10 hover:bg-white/20'
              }`}
            >
              {item.label}
            </button>
            );
          })}
        </div>
      </nav>

    </>
  );
};
export default Navbar;
