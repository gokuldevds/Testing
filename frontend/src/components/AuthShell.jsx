import React from 'react';
import { Building2 } from 'lucide-react';
import ICTLogo from '../assets/ICT-Logo.png';

export default function AuthShell({
  title = 'Sign In',
  subtitle = 'Enter your credentials to continue.',
  children,
  portalLabel,
}) {
  return (
    <div className="min-h-screen w-full p-4 lg:p-8 flex items-center justify-center relative overflow-hidden lms-page-bg">
      <div className="relative z-10 max-w-xl w-full">
        <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-xl bg-white">
          <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Building2 size={20} className="text-slate-600" />
              <p className="font-bold text-slate-700">CodeZero Learning Management System</p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-200 text-slate-700">
              {portalLabel || 'LMS Portal'}
            </span>
          </div>

          <section className="p-6 sm:p-10 bg-white">
            <div className="max-w-md mx-auto">
              <img src={ICTLogo} alt="ICTAK Logo" className="h-12 w-auto mb-5" />
              <h2 className="text-2xl font-extrabold text-slate-900 mb-1">{title}</h2>
              <p className="text-slate-500 mb-4">{subtitle}</p>
              <p className="text-xs text-slate-400 mb-6">Secure single sign-on access for all LMS roles.</p>
              {children}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

