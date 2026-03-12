// src/pages/FacultyNavbar.jsx
import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ChevronDown } from 'lucide-react';
import axios from "axios";
import { clearSession } from "../utils/auth";

export default function FacultyNavbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const path = location.pathname || "";

  const [menuOpen, setMenuOpen] = useState(false);
  const [facultyName, setFacultyName] = useState("");

  const isMatch = (p) => (p && (path === p || path.startsWith(p)));

  const handleLogout = () => {
    clearSession();
    navigate("/login");
  };

  useEffect(() => {
    let mounted = true;
    const token = localStorage.getItem("token") || "";
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    const url = "http://localhost:3000/api/v1/users/me";

    axios
      .get(url, { headers, timeout: 5000 })
      .then((res) => {
        if (!mounted) return;
        const body = res?.data ?? {};
        const user = body.data || body.user || body;
        const name = user?.name || user?.fullname || user?.fullName || "";
        if (name) setFacultyName(String(name));
      })
      .catch(() => {
        // silent fail
      });

    return () => {
      mounted = false;
    };
  }, []);

  const initial = (facultyName && facultyName[0]) ? facultyName[0].toUpperCase() : "F";

  const navItems = [
    { label: 'Dashboard', path: '/faculty/dashboard' },
    { label: 'Exam', path: '/faculty/view-courses' },
    { label: 'Submissions', paths: ['/faculty/view-submissions', '/faculty/evaluate'] },
    { label: 'Reports', path: '/faculty/reports' },
  ];

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 lms-nav">
        <div className="lms-container flex items-center justify-between py-3 gap-4">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <h1
              className="text-lg font-bold tracking-tight text-white cursor-pointer hover:text-blue-100 transition-colors truncate"
              onClick={() => navigate("/faculty/dashboard")}
            >
              CodeZero LMS
            </h1>
            <span className="hidden md:inline-flex text-[11px] font-semibold px-2 py-1 rounded-md bg-white/15 text-white/90 border border-white/20">
              Faculty
            </span>
          </div>

          {/* Nav Items */}
          <div className="hidden md:flex items-center gap-2 rounded-2xl bg-white/10 p-1.5">
            {navItems.map((item) => {
              const selected = item.paths
                ? item.paths.some(p => isMatch(p))
                : isMatch(item.path);

              return (
                <button
                  key={item.label}
                  onClick={() => navigate(item.path || item.paths[0])}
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
                {initial}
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
                      navigate("/faculty/profile");
                    }}
                    className="w-full text-left px-4 py-3 hover:bg-gray-100 transition-colors text-gray-800 font-medium"
                  >
                    Faculty Profile
                  </button>
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      handleLogout();
                    }}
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
            const selected = item.paths
              ? item.paths.some(p => isMatch(p))
              : isMatch(item.path);

            return (
              <button
                key={item.label}
                onClick={() => navigate(item.path || item.paths[0])}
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
