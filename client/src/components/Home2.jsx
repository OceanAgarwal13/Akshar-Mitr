import React from "react";
import { useNavigate } from "react-router-dom";

const Home2 = () => {
  const navigate = useNavigate();

  return (
    <div
      style={{
        backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.1), rgba(0, 0, 0, 0.4)), url('/2.png')`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        minHeight: "512px",
        minWidth: "1152px",
      }}
      className="relative mt-12"
    >
      <div className="absolute top-1/2 right-6  flex flex-col items-end gap-6 max-w-xl text-right">
  <h1 className="text-white font-lexend font-black text-4xl leading-[60px] tracking-[-0.02em]">
    Empowering Dyslexic Minds with Early Support
  </h1>
  <p className=" whitespace-nowrap text-white text-base md:text-lg font-normal leading-relaxed">
    Our mission is to provide a supportive and engaging learning environment for children with dyslexia, <br/>fostering their confidence and academic success through tailored exercises and tools.
  </p>
  <button
    onClick={() => navigate("/login")}
    className="bg-blue-500 text-white px-6 py-2 rounded-full font-semibold"
  >
    Get Started
  </button>
</div>
</div>
  );
};

export default Home2;
