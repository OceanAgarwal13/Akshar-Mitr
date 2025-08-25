import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function Navbar() {
  const navigate = useNavigate();

  return (
    <nav className="fixed top-0 left-0 w-full h-[120px] flex items-center justify-between px-10 z-50  text-black mb-8">
      {/* Left Side - Logo and Title */}
      <div className="flex flex-col items-center gap-1 pt-2">
        <img
          src="/1.png"
          alt="NOT FOUND"
          className="h-[10px] w-16 text-black"
        />
      </div>

      {/* Right Side - Links */}
      <div className="flex items-center gap-6 pr-5 text-black">
        <Link
          to="/"
          className="text-black uppercase text-sm font-medium hover:text-gray-300 transition"
        >
          Home
        </Link>
        <Link
          to="/about"
          className="text-black uppercase text-sm font-medium hover:text-gray-300 transition"
        >
          About
        </Link>
        <a
          href="/work"
          className="text-black uppercase text-sm font-medium hover:text-gray-300 transition"
        >
          Tests
        </a>
        <Link
          to="/sol"
          className="text-black uppercase text-sm font-medium hover:text-gray-300 transition"
        >
          Read-Help
        </Link>
        <Link
          to="/speak"
          className="text-black uppercase text-sm font-medium hover:text-gray-300 transition"
        >
          Gamified
        </Link>

        <button
          onClick={() => navigate('/login')}
          className="bg-blue-200 rounded-2xl px-6 py-2 flex items-center justify-center text-sm font-semibold"
        >
          Get started
        </button>
      </div>
    </nav>
  );
}
