// Netflix-inspired premium footer with multiple link directories and language options.

'use client';

import React, { useState } from 'react';
import { Globe, Facebook, Instagram, Twitter, Youtube } from 'lucide-react';

export default function Footer() {
  const [lang, setLang] = useState('English');

  const links = [
    ['FAQ', 'Investor Relations', 'Ways to Watch', 'Corporate Information', 'Only on Chandflix'],
    ['Help Center', 'Jobs', 'Terms of Use', 'Contact Us'],
    ['Account', 'Redeem Gift Cards', 'Privacy', 'Speed Test'],
    ['Media Center', 'Buy Gift Cards', 'Cookie Preferences', 'Legal Notices']
  ];

  return (
    <footer className="bg-black text-gray-500 py-12 px-6 md:px-24 border-t border-white/5 relative z-10 text-xs">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Social Icons */}
        <div className="flex space-x-6 text-white mb-6">
          <a href="#" className="hover:text-brand transition"><Facebook className="w-5 h-5" /></a>
          <a href="#" className="hover:text-brand transition"><Instagram className="w-5 h-5" /></a>
          <a href="#" className="hover:text-brand transition"><Twitter className="w-5 h-5" /></a>
          <a href="#" className="hover:text-brand transition"><Youtube className="w-5 h-5" /></a>
        </div>

        {/* Links Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {links.map((col, i) => (
            <div key={i} className="flex flex-col space-y-3">
              {col.map((link) => (
                <a key={link} href="#" className="hover:underline transition text-gray-400 hover:text-white">
                  {link}
                </a>
              ))}
            </div>
          ))}
        </div>

        {/* Language Selector */}
        <div className="pt-4 flex items-center space-x-2">
          <div className="relative inline-block text-left">
            <div className="flex items-center space-x-1.5 border border-white/20 bg-black px-4 py-2 rounded text-gray-300">
              <Globe className="w-4 h-4 text-gray-400" />
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                className="bg-transparent text-xs text-gray-300 focus:outline-none cursor-pointer pr-4"
              >
                <option value="English" className="bg-black">English</option>
                <option value="Español" className="bg-black">Español</option>
                <option value="Français" className="bg-black">Français</option>
                <option value="हिन्दी" className="bg-black">हिन्दी</option>
              </select>
            </div>
          </div>
        </div>

        {/* Copyright info */}
        <div className="pt-4 space-y-2 border-t border-white/5 text-[10px] text-gray-600">
          <p>Chandflix Services Inc. © {new Date().getFullYear()} - Created with Next.js 15, Tailwind CSS & Supabase.</p>
          <p>This product uses advanced AI recommendation engines for subtitle translation, smart search queries, and content personalization.</p>
        </div>

      </div>
    </footer>
  );
}
