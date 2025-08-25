import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';

export default function AboutDyslexia() {
  return (
    <div className="min-h-screen bg-white overflow-hidden">
      <Navbar />

      <div className="flex flex-col items-center justify-start px-6 py-10 w-full mx-auto">
        {/* Heading */}
        <div id="heading" className="my-6 text-center">
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-800">
            ABOUT DYSLEXIA
          </h1>
        </div>

        {/* Content */}
        <div className="text-base leading-relaxed text-gray-700 space-y-6 text-justify w-full max-w-[900px] overflow-y-auto max-h-[calc(100vh-280px)]">
          <p>
            Dyslexia falls under the umbrella of “specific learning disorder.” That disorder has three main subtypes: <strong>Reading (dyslexia)</strong>, <strong>Writing (dysgraphia)</strong>, and <strong>Math (dyscalculia)</strong>.
          </p>

          <p>
            As a child gets older, dyslexia can often look like:
          </p>
          <ul className="list-disc list-inside space-y-1">
            <li>Difficulty spelling simple words.</li>
            <li>Trouble learning the names of letters.</li>
            <li>Problems telling apart letters with similar shapes, such as “d” and “b” or “p” and “q.”</li>
            <li>Trouble rhyming.</li>
            <li>Reluctance to read aloud in class.</li>
            <li>Trouble sounding out new words.</li>
            <li>Trouble associating sounds with letters or parts of words.</li>
            <li>Trouble learning how sounds go together.</li>
            <li>Mixing up the position of sounds in a word.</li>
          </ul>

          <p>
            Having one of the above doesn’t mean a person has dyslexia, but if they’re having trouble learning the basic skills for reading, then dyslexia screening and testing is a good way to see if they need specialized help.
          </p>

          <p>
            Dyslexia affects an estimated <strong>10–20%</strong> of the global population. Specifically, one in every five individuals globally is thought to be affected. According to Brighter Strides ABA, with a global population of 7.8 billion, this means around <strong>780 million people</strong> could have dyslexia. The European Dyslexia Association (EDA) estimates the incidence of dyslexia to be around <strong>9–12%</strong>. In India, it's estimated that over <strong>200 million</strong> individuals, including <strong>35 million students</strong>, live with this learning disability. However, a significant number, around <strong>1 in 20</strong>, remain unidentified according to PIB.
          </p>

          <p>
            <strong>Standardized assessments:</strong> Formal assessments like the Comprehensive Test of Phonological Processing (CTOPP) or the Woodcock-Johnson Tests of Achievement can be used to evaluate specific skills related to dyslexia, such as phonological awareness and rapid naming.
          </p>
        </div>

        {/* Next Button */}
        <div className="mt-6">
          <Link
            to="/work"
            className="inline-block bg-gradient-to-r from-indigo-600 to-indigo-800 text-white px-8 py-3 rounded-xl text-lg font-semibold shadow-md hover:from-indigo-700 hover:to-indigo-900 transition duration-300"
          >
            NEXT →
          </Link>
        </div>
      </div>
    </div>
  );
}
