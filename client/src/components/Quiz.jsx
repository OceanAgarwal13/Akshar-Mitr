import React, { useState } from "react";
import Navbar from "../components/Navbar";

const questions = [
  {
    question: "Does the child frequently guess words instead of sounding them out?",
    options: ["Never", "Occasionally", "Often", "Always"],
  },
  {
    question: "Does the child have trouble recognizing common sight words?",
    options: ["No trouble", "Minor trouble", "Regular trouble", "Constant trouble"],
  },
  {
    question: "Does reading aloud involve frequent pauses or skipping words/lines?",
    options: ["No", "Sometimes", "Frequently", "Very often"],
  },
  {
    question: "Does the child reverse letters like 'b' and 'd' or 'p' and 'q'?",
    options: ["Rarely", "Occasionally", "Frequently", "Always"],
  },
  {
    question: "Does the child misspell simple words in unpredictable ways?",
    options: ["No", "Sometimes", "Often", "Very often"],
  },
  {
    question: "Does the child have difficulty rhyming words or hearing sounds?",
    options: ["No", "A little", "Quite a bit", "A lot"],
  },
  {
    question: "Does the child mix up sounds or syllables when speaking?",
    options: ["No", "Rarely", "Sometimes", "Often"],
  },
  {
    question: "Does the child struggle to remember sequences (like the alphabet)?",
    options: ["No", "Occasionally", "Often", "Very often"],
  },
  {
    question: "Is it hard for the child to stay focused during reading or writing?",
    options: ["No", "Occasionally", "Frequently", "Constantly"],
  },
];

const getResultMessage = (score) => {
  if (score <= 6) return "🟢 Unlikely Dyslexia – No significant signs.";
  if (score <= 13) return "🟡 Mild Signs – Monitor and support.";
  if (score <= 20) return "🟠 Moderate Concern – Consider professional screening.";
  return "🔴 High Concern – Seek professional evaluation.";
};

export default function DyslexiaQuiz() {
  const [answers, setAnswers] = useState(Array(questions.length).fill(null));
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  const handleOptionSelect = (qIndex, value) => {
    const newAnswers = [...answers];
    newAnswers[qIndex] = value;
    setAnswers(newAnswers);
  };

  const handleSubmit = () => {
    if (answers.includes(null)) {
      alert("Please answer all questions before submitting.");
      return;
    }
    setSubmitted(true);
  };

  const totalScore = answers.reduce((acc, curr) => acc + curr, 0);
  const result = getResultMessage(totalScore);

  return (
    <div className="bg-white min-h-screen">
      <Navbar />

      <div className="flex flex-col items-center justify-start px-4 py-10">
        {/* Header */}
        <h1 className="  text-5xl md:text-6xl font-bold text-center text-gray-900 mb-6 mt-10">
          Dyslexia Screening Quiz
        </h1>

        {/* Quiz Section */}
        {!submitted ? (
          <>
            <div className=" border bodrder-black w-full max-w-6xl bg-gray-200 shadow-xl rounded-xl p-6 opacity-95">
              <p className="text-lg font-semibold text-gray-800 mb-4">
                {currentQuestion + 1}. {questions[currentQuestion].question}
              </p>
              <div className="flex flex-col gap-3">
                {questions[currentQuestion].options.map((option, oIndex) => (
                  <label
                    key={oIndex}
                    className="flex items-center gap-3 cursor-pointer"
                  >
                    <input
                      type="radio"
                      name={`q${currentQuestion}`}
                      value={oIndex}
                      checked={answers[currentQuestion] === oIndex}
                      onChange={() => handleOptionSelect(currentQuestion, oIndex)}
                      className="accent-blue-600 scale-125"
                    />
                    <span className="text-gray-700">{option}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="mt-6 flex gap-4">
              <button
                onClick={() => setCurrentQuestion((prev) => Math.max(prev - 1, 0))}
                disabled={currentQuestion === 0}
                className="bg-gray-400 text-white px-5 py-2 rounded disabled:opacity-50"
              >
                Previous
              </button>

              {currentQuestion < questions.length - 1 ? (
                <button
                  onClick={() => setCurrentQuestion((prev) => prev + 1)}
                  className="bg-blue-600 text-white px-5 py-2 rounded hover:bg-blue-700"
                >
                  Next
                </button>
              ) : (
                <button
                  onClick={handleSubmit}
                  className="bg-green-600 text-white px-5 py-2 rounded hover:bg-green-700"
                >
                  Submit
                </button>
              )}
            </div>
          </>
        ) : (
          <div className="text-center mt-10">
            <h2 className="text-4xl font-semibold text-green-700 mb-4">
              Quiz Submitted ✅
            </h2>
            <p className="text-lg font-medium mb-2">
              Total Score: {totalScore} / {questions.length * 3}
            </p>
            <p className="text-base font-bold text-gray-800">{result}</p>
            <button
              onClick={() => {
                setAnswers(Array(questions.length).fill(null));
                setSubmitted(false);
                setCurrentQuestion(0);
              }}
              className="mt-6 bg-gray-500 text-white px-5 py-2 rounded hover:bg-gray-600"
            >
              Retake Quiz
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
