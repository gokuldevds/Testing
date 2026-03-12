// src/pages/StudentNavbar.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { clearSession } from '../utils/auth';

export default function StudentNavbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);
  const [studentInitial, setStudentInitial] = useState('S');

  useEffect(() => {
    try {
      const raw = localStorage.getItem('studentData');
      if (raw) {
        const parsed = JSON.parse(raw);
        const name = parsed?.name ?? parsed?.fullName ?? '';
        if (typeof name === 'string' && name.length > 0) {
          setStudentInitial(name.trim()[0].toUpperCase());
        }
      }
    } catch {
      // ignore parse errors
    }
  }, []);

  const handleLogout = () => {
    clearSession();
    setMenuOpen(false);
    navigate('/login');
  };

  const path = location.pathname;
  const isMatch = (p) => path.startsWith(p);

  const navItems = [
    { label: 'Dashboard', path: '/student/dashboard' },
    { label: 'Submissions', path: '/student/submissions' },
    { label: 'Score', path: '/student/score' },
  ];

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 lms-nav">
        <div className="lms-container flex items-center justify-between py-3 gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <h1
              className="text-lg md:text-xl font-bold tracking-tight text-white cursor-pointer hover:text-indigo-100 transition-colors truncate"
              onClick={() => navigate('/student/dashboard')}
            >
              CodeZero LMS
            </h1>
            <span className="hidden md:inline-flex text-[11px] font-semibold px-2 py-1 rounded-md bg-white/15 text-white/90 border border-white/20">
              Learner
            </span>
          </div>

          {/* Nav Items */}
          <div className="hidden md:flex items-center gap-2 rounded-2xl bg-white/10 p-1.5">
            {navItems.map((item) => {
              const selected = isMatch(item.path);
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
              className="flex items-center gap-2 p-1 rounded-full hover:bg-white/10 transition-colors"
            >
              <div className="w-9 h-9 rounded-full bg-white/25 border border-white/30 flex items-center justify-center text-white font-bold text-sm">
                {studentInitial || 'S'}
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
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl z-20 overflow-hidden border border-slate-200">
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      navigate('/student/profile');
                    }}
                    className="w-full text-left px-4 py-3 hover:bg-gray-100 transition-colors text-gray-800 font-medium"
                  >
                    Student Profile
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
        <div className="md:hidden lms-container flex gap-2 pb-3 overflow-x-auto">
          {navItems.map((item) => {
            const selected = isMatch(item.path);
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`flex-shrink-0 px-3 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
                  selected ? 'bg-white text-slate-900' : 'text-white bg-white/10'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Spacer so content doesn't hide under fixed navbar */}
      <div className="h-16"></div>
    </>
  );
}
