import React, { useState, useEffect } from "react";
import Navbar from "./Navbar";

export default function DyslexiaSupport() {
  const [isDyslexiaFont, setIsDyslexiaFont] = useState(false);
  const [ttsInput, setTtsInput] = useState("");
  const [lineInput, setLineInput] = useState("");
  const [lines, setLines] = useState([]);
  const [currentLine, setCurrentLine] = useState(0);
  const [lineWordCount, setLineWordCount] = useState(0);
  const [lineError, setLineError] = useState("");
  const [syllableInput, setSyllableInput] = useState("");
  const [syllableWordCount, setSyllableWordCount] = useState(0);
  const [syllableOutput, setSyllableOutput] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const maxWords = 5000;

  const toggleFont = () => setIsDyslexiaFont(!isDyslexiaFont);

  const speakText = () => {
    if (!ttsInput.trim()) return alert("Please enter some text to read aloud.");
    const utterance = new SpeechSynthesisUtterance(ttsInput);
    utterance.lang = "en-US";
    utterance.rate = 0.9;
    speechSynthesis.speak(utterance);
  };

  const updateLineWordCount = (text) => {
    const words = text.trim() ? text.trim().split(/\s+/) : [];
    setLineWordCount(words.length);
    setLineError(
      words.length <= maxWords
        ? ""
        : `Error: Maximum word limit of ${maxWords} exceeded.`
    );
  };

  const updateSyllableWordCount = (text) => {
    const words = text.trim() ? text.trim().split(/\s+/) : [];
    setSyllableWordCount(words.length);
    setErrorMsg(
      words.length <= maxWords
        ? ""
        : `Error: Maximum word limit of ${maxWords} exceeded.`
    );
  };

  const loadLines = () => {
    const text = lineInput.trim();
    const words = text ? text.split(/\s+/) : [];
    if (words.length > maxWords) return;
    if (!text) return alert("Please enter some text to load lines.");
    const splitLines = text.split(/\r?\n/).filter((line) => line.trim() !== "");
    setLines(splitLines);
    setCurrentLine(0);
  };

  const highlightNextLine = () => {
    if (lines.length === 0) return;
    setCurrentLine((prev) => (prev + 1) % lines.length);
  };

  const getSyllables = async () => {
    const text = syllableInput.trim();
    const words = text ? text.split(/\s+/) : [];
    if (words.length === 0)
      return alert("Please enter some words to split into syllables.");
    if (words.length > maxWords) return;

    try {
      const res = await fetch("/split", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      if (!res.ok) return setErrorMsg(data.error || "Something went wrong.");
      setSyllableOutput(data.output);
    } catch (err) {
      setErrorMsg("Network error. Please try again later.");
    }
  };

  useEffect(() => {
    updateLineWordCount(lineInput);
  }, [lineInput]);

  useEffect(() => {
    updateSyllableWordCount(syllableInput);
  }, [syllableInput]);

  return (
    <div className={`min-h-screen bg-slate-50 ${isDyslexiaFont ? "dyslexia-font" : ""}`}>
      <Navbar />
      <div className="flex justify-center items-start px-4 py-8">
        <div className="w-full max-w-6xl bg-gray-200 p-6 rounded-xl shadow-lg">
          <h1 className="text-2xl md:text-3xl font-bold text-center text-slate-800 mb-6">
            Dyslexia Reading Support Tools
          </h1>

          <label className="flex items-center gap-2 font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={isDyslexiaFont}
              onChange={toggleFont}
            />
            Enable Dyslexia-Friendly Font
          </label>

          <hr className="my-6" />

          {/* TTS */}
          <h2 className="text-xl font-bold mb-2">🔊 Text-to-Speech Reader</h2>
          <textarea
            className="w-full border border-slate-300 rounded-lg p-3 mb-2 text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows={4}
            placeholder="Paste or type text here..."
            value={ttsInput}
            onChange={(e) => setTtsInput(e.target.value)}
          ></textarea>
          <button
            onClick={speakText}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-semibold"
          >
            Read Aloud
          </button>

          <hr className="my-6" />

          {/* Line-by-Line Reader */}
          <h2 className="text-xl font-bold mb-2">📖 Line-by-Line Reader</h2>
          <textarea
            className="w-full border border-slate-300 rounded-lg p-3 text-base mb-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows={5}
            placeholder="Paste or type text here to read line-by-line..."
            value={lineInput}
            onChange={(e) => setLineInput(e.target.value)}
          ></textarea>
          <span className="text-sm font-semibold text-slate-600 block">
            Words: {lineWordCount}
          </span>
          <p className="text-red-600 font-semibold mt-1 min-h-[1.25rem]">
            {lineError}
          </p>
          <button
            onClick={loadLines}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-semibold mt-2"
          >
            Load Lines for Reading
          </button>
          <div className="mt-4 min-h-[6rem]">
            {lines.map((line, idx) => (
              <span
                key={idx}
                className={`block mb-1 text-[1.05rem] ${
                  currentLine === idx ? "bg-yellow-200 rounded px-1" : ""
                }`}
              >
                {line}
              </span>
            ))}
          </div>
          {lines.length > 0 && (
            <button
              onClick={highlightNextLine}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-semibold mt-2"
            >
              Next Line
            </button>
          )}

          <hr className="my-6" />

          {/* Syllable Splitter */}
          <h2 className="text-xl font-bold mb-2">
            🔡 Syllable Splitter (requires backend API)
          </h2>
          <textarea
            className="w-full border border-slate-300 rounded-lg p-3 text-base mb-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows={3}
            placeholder="Type words here..."
            value={syllableInput}
            onChange={(e) => setSyllableInput(e.target.value)}
          ></textarea>
          <span className="text-sm font-semibold text-slate-600 block">
            Words: {syllableWordCount}
          </span>
          <button
            onClick={getSyllables}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-semibold mt-2"
          >
            Split into Syllables
          </button>
          <p className="text-red-600 font-semibold mt-2 min-h-[1.25rem]">
            {errorMsg}
          </p>
          <p className="mt-4 p-4 rounded bg-blue-50 text-blue-900 font-semibold whitespace-pre-wrap min-h-[3rem]">
            {syllableOutput}
          </p>
        </div>
      </div>
    </div>
  );
}
