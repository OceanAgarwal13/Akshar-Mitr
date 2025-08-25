import React from "react";
import Navbar from "../components/Navbar";
import { useNavigate } from "react-router-dom";
import { FaEye, FaPencilAlt } from "react-icons/fa";
import { MdQuiz } from "react-icons/md";
import { CiMicrophoneOn } from "react-icons/ci";
import Home2 from "../components/Home2";

const Home = () => {
  const navigate = useNavigate();

  return (
    <div className="max-h-screen flex flex-col items-center justify-start gap-4">
      <Navbar />
<div className="mt-4">
      {/* Hero Section */}
     <Home2/>
     </div>

      {/* Features Section */}
      <section className="mt-2 w-full px-6 py-8">
        <div className="max-w-full">
          <h2 className="text-4xl font-bold mb-4">Key Features</h2>
          <p className="text-lg text-gray-600 mb-16">
            Explore the tools and resources designed to support children with
            dyslexia
          </p>

          <div className="flex flex-row gap-3 justify-between w-full flex-wrap">
            <FeatureCard
              icon={<FaEye className="text-4xl text-black mb-4" />}
              title="Eye Tracker OCR"
              description="Analyze eye movement patterns to identify early signs of dyslexia."
              linked="/eye-track"
            />
            <FeatureCard
              icon={<FaPencilAlt className="text-4xl text-black mb-4" />}
              title="Handwriting Tracker"
              description="Tests to predict dyslexia based on handwriting analysis."
              linked="/write"
            />
            <FeatureCard
              icon={<CiMicrophoneOn className="text-4xl text-black mb-4" />}
              title="Speech Recognition"
              description="Voice-based assessments to detect reading and pronunciation challenges."
              linked="/speak"
            />
            <FeatureCard
              icon={<MdQuiz className="text-4xl text-black mb-4" />}
              title="Gamified Quiz"
              description="Interactive quizzes designed to assess and improve reading skills."
              linked="/quiz"
            />
          </div>
        </div>
      </section>
    </div>
  );
};

// ✅ Reusable Feature Card Component (navigation fixed)
const FeatureCard = ({ icon, title, description, linked }) => {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate(linked)}
      className="flex flex-col items-center text-center p-6 border rounded-xl shadow-md w-[220px] bg-white hover:shadow-xl transition duration-300 cursor-pointer"
    >
      {icon}
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-sm text-gray-600">{description}</p>
    </div>
  );
};

export default Home;
