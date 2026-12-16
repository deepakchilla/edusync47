import React from 'react';
import logoNav from '../assets/logo-nav.png';

export default function LandingPage({ onGetStarted, onLogin }) {
  return (
    <div className="relative text-white bg-slate-900">
      {/* Background Image with Dark Overlay */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=2000&q=80"
          alt="Students studying background"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-slate-900/75 bg-gradient-to-r from-slate-950 via-slate-900/80 to-transparent" />
      </div>

      {/* Foreground Content */}
      <div className="relative z-10 flex flex-col">
        {/* Navbar */}
        <header className="sticky top-0 z-50 w-full bg-white/90 backdrop-blur-md backdrop-saturate-150 border-b border-white/30 shadow-[0_4px_20px_rgba(0,0,0,0.08)]">
          <div className="max-w-7xl mx-auto px-6 py-3.5 flex items-center justify-between">
            <div className="flex items-center">
              <img
                src={logoNav}
                alt="EduSync"
                className="h-9 md:h-11 w-auto object-contain mix-blend-multiply cursor-pointer"
              />
            </div>

            <nav className="hidden md:flex items-center space-x-8 text-sm font-medium text-black">
              <a href="#features" className="hover:text-indigo-400 transition">Features</a>
              <a href="#vault" className="hover:text-indigo-400 transition">Private Vault</a>
              <a href="#resources" className="hover:text-indigo-400 transition">Faculty Drive</a>
              <a href="#about" className="hover:text-indigo-400 transition">About Us</a>
            </nav>

            <button
              onClick={onLogin}
              className="text-sm font-semibold text-white bg-indigo-600/90 hover:bg-indigo-500 px-4 py-2 rounded-lg shadow-sm transition cursor-pointer"
            >
              Log in &rarr;
            </button>
          </div>
        </header>

        {/* Hero Section */}
        <main className="max-w-7xl mx-auto w-full px-6 flex items-center py-20">
          <div className="max-w-2xl">
            {/* Announcement Pill */}
            <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full border border-slate-700/80 bg-slate-800/60 backdrop-blur-md text-xs font-medium text-indigo-300 mb-8">
              <span>Secure Cloud for Campus Documents</span>
              <span className="text-white font-semibold cursor-pointer">Learn more &rarr;</span>
            </div>

            {/* Hero Title */}
            <h1 className="text-5xl sm:text-6xl font-bold tracking-tight leading-tight text-white mb-6">
              Secure storage for academic journey
            </h1>

            {/* Subtitle */}
            <p className="text-lg text-slate-300 mb-8 leading-relaxed">
              Keep your certificates, personal notes, and credentials completely private. Seamlessly access faculty-shared study materials anytime, anywhere.
            </p>

            {/* Action Buttons */}
            <div className="flex items-center space-x-5 py-6">
              <button
                onClick={onGetStarted}
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg shadow-lg transition duration-200 cursor-pointer"
              >
                Get started
              </button>
              <button
                onClick={onLogin}
                className="text-sm font-semibold text-slate-200 hover:text-white transition flex items-center space-x-1 cursor-pointer"
              >
                <span>Learn more</span>
                <span>&rarr;</span>
              </button>
            </div>
          </div>
        </main>
        {/* Feature Cards Section */}
        <section className="py-20 bg-slate-50 text-slate-900 border-t border-slate-200">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <h2 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
                Designed for modern academic workflows
              </h2>
              <p className="mt-4 text-slate-600 text-base">
                Separate your private achievements from shared coursework with a single, unified workspace.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Card 1 */}
              <div className="bg-white p-8 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition">
                <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 mb-6 text-xl">
                  📜
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">Certificate Management</h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  Safely upload and organize your NPTEL, internship, and project completion certificates in one encrypted vault.
                </p>
              </div>

              {/* Card 2 */}
              <div className="bg-white p-8 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition">
                <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 mb-6 text-xl">
                  📚
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">Faculty Resource Hub</h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  Instant access to official course PDFs, presentation slides, and lab materials uploaded directly by your professors.
                </p>
              </div>

              {/* Card 3 */}
              <div className="bg-white p-8 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition">
                <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 mb-6 text-xl">
                  🔒
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">Strict Privacy Controls</h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  Your personal workspace is strictly visible to you. No other student or public user can access your private files.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}