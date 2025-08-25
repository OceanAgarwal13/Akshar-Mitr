import React, { useState } from 'react';
import Navbar from './Navbar';

const SpeechAnalyzer = () => {
  const [audioURL, setAudioURL] = useState(null);
  const [transcript, setTranscript] = useState('');
  const [wer, setWer] = useState('');
  const [prediction, setPrediction] = useState('');
  const [isRecording, setIsRecording] = useState(false);

  let mediaRecorder;
  let audioChunks = [];

  const handleRecord = async () => {
    audioChunks = [];
    setTranscript('');
    setWer('');
    setPrediction('');
    setIsRecording(true);

    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mediaRecorder = new MediaRecorder(stream);

    mediaRecorder.ondataavailable = e => audioChunks.push(e.data);

    mediaRecorder.onstop = async () => {
      setIsRecording(false);
      const blob = new Blob(audioChunks, { type: "audio/webm" });
      const audioUrl = URL.createObjectURL(blob);
      setAudioURL(audioUrl);

      const formData = new FormData();
      formData.append("audio", blob, "recording.webm");

      try {
        const response = await fetch("http://localhost:5000/api/upload", {
          method: "POST",
          body: formData
        });
        const data = await response.json();
        setTranscript(data.transcript);
        setWer(data.wer);
        setPrediction(data.prediction);
      } catch (error) {
        setTranscript('⚠️ Error processing audio. Check backend.');
      }
    };

    mediaRecorder.start();
    setTimeout(() => mediaRecorder.stop(), 10000); // Auto-stop after 10s
  };

  return (
<div className="min-h-screen bg-[url('https://static.vecteezy.com/system/resources/previews/017/398/144/large_2x/healthcare-services-annual-health-checkup-heart-rate-pulse-measurement-pills-antibiotics-dna-diseases-genes-illustration-on-light-blue-hexagonal-background-health-and-medicine-concept-vector.jpg')] bg-cover bg-center px-4 py-10">
        <Navbar/>
      <div className="w-full max-w-3xl bg-white shadow-xl rounded-2xl p-8">
        <h2 className="text-3xl font-bold text-indigo-700 mb-4 text-center">🧠 Dyslexia Speech Detection</h2>

        <div className="bg-indigo-50 p-4 rounded-md border border-indigo-100 mb-6">
          <p className="text-gray-800 font-medium">
            <strong>Please read this aloud:</strong>
          </p>
          <p className="text-gray-700 italic mt-2">"The quick brown fox jumps over the lazy dog."</p>
        </div>

        <div className="flex flex-col items-center">
          <button
            onClick={handleRecord}
            disabled={isRecording}
            className={`px-6 py-3 rounded-lg font-semibold text-white transition duration-200 shadow-md ${
              isRecording
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-indigo-600 hover:bg-indigo-700'
            }`}
          >
            🎙️ {isRecording ? "Recording..." : "Start Recording"}
          </button>
          <p className="text-sm mt-2 text-gray-600">Recording will auto-stop after 10 seconds.</p>
        </div>

        {audioURL && (
          <div className="mt-6 text-center">
            <audio controls className="mx-auto">
              <source src={audioURL} />
              Your browser does not support the audio element.
            </audio>
          </div>
        )}

        {transcript && (
          <div className="mt-8 bg-gray-50 border border-gray-300 rounded-lg p-6 shadow-inner">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">🔍 Analysis Result</h3>
            <p className="mb-2"><strong>Transcript:</strong> {transcript}</p>
            <p className="mb-2"><strong>WER:</strong> {wer}</p>
            <p className="mb-2"><strong>Prediction:</strong> {prediction}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SpeechAnalyzer;
