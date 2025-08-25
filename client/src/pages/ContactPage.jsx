import React from 'react';
import Navbar from '../components/Navbar';
import MessageBox from '../components/MessageBox';

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-gray-100 py-12 px-4">
      <Navbar />
      <MessageBox />
    </div>
  );
}
