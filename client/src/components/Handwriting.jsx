import React, { useState } from 'react';
import Navbar from './Navbar';

export default function DyslexiaOCR() {
  const [expected, setExpected] = useState('');
  const [image, setImage] = useState(null);
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!expected || expected.trim().split(' ').length > 500) {
      alert("Expected sentence should not exceed 500 words.");
      return;
    }
    if (!image) {
      alert("Please upload a handwriting image.");
      return;
    }

    const formData = new FormData();
    formData.append("expected", expected.trim());
    formData.append("image", image);

    setLoading(true);
    setResult('');

    try {
      const response = await fetch('/ocr-compare', {
        method: 'POST',
        body: formData
      });
      const data = await response.json();
      setLoading(false);

      if (data.error) {
        setResult(<span className="text-red-500">{data.error}</span>);
      } else {
        setResult(
          <div>
            <p><strong>Expected:</strong> {data.expected}</p>
            <p><strong>OCR Output:</strong> {data.ocr_output}</p>
            <div className="mt-4">
              <strong>Comparison:</strong><br />
              <div dangerouslySetInnerHTML={{ __html: data.comparison_html }} />
            </div>
            <div className="mt-4">
              <strong>Error Stats:</strong><br />
              <p>Char Error Rate: {data.char_error_rate}</p>
              <p>Word Error Rate: {data.word_error_rate}</p>
              <p>Substitutions: {data.substitutions}</p>
              <p>Insertions: {data.insertions}</p>
              <p>Deletions: {data.deletions}</p>
              <p>Reversed Letters: {data.reversed_letters}</p>
              <p className="font-semibold mt-2">Dyslexia Prediction: {data.dyslexia_risk}</p>
            </div>
          </div>
        );

        // Generate PDF report
        const reportRes = await fetch('/generate-report', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });
        const reportData = await reportRes.json();
        if (reportData.download_url) {
          const link = document.createElement('a');
          link.href = reportData.download_url;
          link.download = 'Dyslexia_Report.pdf';
          link.innerText = '📄 Download PDF Report';
          link.className = 'block mt-4 text-blue-600 underline';
          document.getElementById('result-container').appendChild(link);
        }
      }
    } catch (err) {
      setLoading(false);
      setResult(<span className="text-red-500">Error: {err.message}</span>);
    }
  };

  return (
    <div className="min-h-screen p-6 bg-gray-200">
      <Navbar/>
      <div className=" mt-16 max-w-4xl mx-auto bg-white p-6 rounded-xl border border-black shadow">
        <h2 className="text-2xl font-bold mb-4 text-blue-800">Reading Sample OCR (with Dysgraphia Prediction)</h2>

        <label htmlFor="expectedSentence" className="block font-medium mb-1">
          Enter Expected Sentence (max 500 words):
        </label>
        <textarea
          id="expectedSentence"
          rows="5"
          className="w-full border border-gray-300 rounded p-2 mb-4"
          placeholder="Paste expected sentence here..."
          value={expected}
          onChange={(e) => setExpected(e.target.value)}
        />

        <label htmlFor="imageInput" className="block font-medium mb-1">
          Upload Handwriting Image:
        </label>
        <input
          type="file"
          accept="image/*"
          className="mb-4"
          onChange={(e) => setImage(e.target.files[0])}
        />

        <button
          onClick={handleSubmit}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
        >
          Submit
        </button>

        {loading && <p className="text-blue-500 mt-4">Processing OCR and analysis...</p>}

        <div id="result-container" className="mt-6">
          <h3 className="text-xl font-semibold mb-2">OCR & Dyslexia Analysis:</h3>
          <div>{result}</div>
        </div>
      </div>
    </div>
  );
}
