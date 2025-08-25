import React, { useEffect, useRef, useState } from 'react';
import Navbar from './Navbar';
export default function EyeTracker() {
  const videoRef = useRef(null);
  const [gazePoints, setGazePoints] = useState([]);
  const [result, setResult] = useState('Prediction: ...');

  useEffect(() => {
    navigator.mediaDevices.getUserMedia({ video: true })
      .then((stream) => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      })
      .catch(() => setResult('⚠️ Webcam access denied'));

    const handleMouseMove = (e) => {
      if (!videoRef.current) return;
      const rect = videoRef.current.getBoundingClientRect();

      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      setGazePoints((prev) => {
        const newPoints = [...prev, [x, y]];
        return newPoints.length > 100 ? newPoints.slice(-100) : newPoints;
      });
    };

    const videoEl = videoRef.current;
    if (videoEl) {
      videoEl.addEventListener('mousemove', handleMouseMove);
    }

    return () => {
      if (videoEl) {
        videoEl.removeEventListener('mousemove', handleMouseMove);
      }
    };
  }, []);

  const sendGaze = async () => {
    try {
      const response = await fetch('/predict_webcam', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gaze_points: gazePoints }),
      });

      const data = await response.json();

      if (data.error) {
        setResult(`⚠️ ${data.error}`);
      } else {
        setResult(`${data.label} — ${data.confidence}`);
      }
    } catch {
      setResult('⚠️ Prediction failed');
    }
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4">
       <Navbar/>
      <div className="bg-white shadow-lg rounded-2xl p-8 max-w-2xl w-full text-center">
        <h2 className="text-2xl font-bold text-indigo-700 mb-4">🎯 Real-Time Dyslexia Detection</h2>

        <div className="flex justify-center mb-4">
          <video
            ref={videoRef}
            width="640"
            height="480"
            autoPlay
            className="rounded-lg border-2 border-indigo-300 shadow-md"
          />
        </div>

        <button
          onClick={sendGaze}
          disabled={gazePoints.length < 5}
          className={`px-6 py-2 text-white font-semibold rounded-lg transition duration-200 ${
            gazePoints.length < 5
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-indigo-600 hover:bg-indigo-700'
          }`}
        >
          📤 Predict
        </button>

        <p className="mt-4 text-lg font-medium text-gray-700">{result}</p>
      </div>
    </div>
  );
}
