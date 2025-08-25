import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { Eye, PenTool, ClipboardList, Mic } from 'lucide-react';

const features = [
  {
    id: 'eye-track',
    label: 'Eye Tracking',
    icon: <Eye className="w-20 h-20 text-white" />,
    bgColor: 'bg-blue-500',
  },
  {
    id: 'quiz',
    label: 'Quiz',
    icon: <ClipboardList className="w-20 h-20 text-white" />,
    bgColor: 'bg-green-500',
  },
  {
    id: 'write',
    label: 'Handwriting',
    icon: <PenTool className="w-20 h-20 text-white" />,
    bgColor: 'bg-purple-500',
  },
  {
    id: 'speak',
    label: 'Analyzer',
    icon: <Mic className="w-20 h-20 text-white" />,
    bgColor: 'bg-pink-500',
  },
];

export default function FeatureGrid() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 to-indigo-200">
      <Navbar />

      <div className="flex flex-col items-center justify-center px-6 py-16">
        {/* Heading */}
        <div className="text-center mb-14 mt-11">
          <h1 className="text-4xl md:text-6xl font-extrabold text-gray-900 mb-4">
            Choose a Test
          </h1>
          <p className="text-lg text-gray-600 max-w-xl mx-auto">
            Select any of the available features to begin testing for dyslexia or dysgraphia.
          </p>
        </div>

        {/* Flex-wrapped Feature Cards */}
        <div className="flex flex-wrap justify-center gap-12">
          {features.map((feature) => (
            <div
              key={feature.id}
              className={`relative flex items-center justify-center w-[280px] h-[280px] rounded-3xl shadow-2xl overflow-hidden group transform hover:scale-105 transition-transform duration-300 ${feature.bgColor}`}
            >
              <div className="text-center space-y-6 z-20">
                {feature.icon}
                <Link
                  to={`/${feature.id}`}
                  className="inline-block text-lg font-semibold bg-white text-gray-900 px-6 py-3 rounded-xl shadow-md hover:bg-opacity-90 transition text-center"
                >
                  {feature.label}
                </Link>
              </div>
              <div className="absolute inset-0 bg-black bg-opacity-20 group-hover:bg-opacity-30 transition duration-300 z-10" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
