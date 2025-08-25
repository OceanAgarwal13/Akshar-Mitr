import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext';

// Pages & Components
import Home from './pages/Home';
import SpeechAnalyzer from './components/Speechanalyzer';
import Solution from './components/Solution'; // If you have this too
import Handwriting from './components/Handwriting';
import EyeTracker from './components/EyeTracker';
import Login from './pages/Login';
import Quiz from './components/Quiz';
import About from './pages/About';
import Work from './pages/Work';

export default function App() {
  return (
    <AppProvider>
      <Router>
        <Routes>
          <Route path="/speak" element={<SpeechAnalyzer />} />

          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
         
  
          <Route path="/write" element={<Handwriting />} />
          <Route path="/eye-track" element={<EyeTracker />} />
          <Route path="/login" element={<Login />} />
          <Route path="/quiz" element={<Quiz />} />
         
         <Route path="/sol" element={<Solution />} />
          <Route path="/work" element={<Work />} />
        </Routes>
      </Router>
    </AppProvider>
  );
}
