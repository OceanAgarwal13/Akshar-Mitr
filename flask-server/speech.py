from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from PIL import Image
import easyocr
import difflib
import os
import unicodedata
import torch
import numpy as np
import pandas as pd
from collections import deque
from datetime import datetime
import joblib
import pyphen
import whisper
import tempfile
import subprocess
from werkzeug.utils import secure_filename
from feature_extraction import compute_features, rule_based_predict

# Initialize Flask app with React static folder
app = Flask(__name__, static_folder='Speechanalyzer/build', static_url_path='/')
CORS(app)

# ─── General ───────────────────────────────────────────────────────────────────
UPLOAD_FOLDER = 'uploads'
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

# ─── Handwriting OCR Setup ─────────────────────────────────────────────────────
reader = easyocr.Reader(['en'])
REVERSAL_PAIRS = [('b', 'd'), ('d', 'b'), ('p', 'q'), ('q', 'p')]

def normalize(text):
    return unicodedata.normalize('NFKC', text.lower())

def count_reversals(expected, actual):
    return sum(1 for a, b in zip(expected, actual) if (a, b) in REVERSAL_PAIRS)

def predict_dyslexia(subs, inserts, deletes, reversals, cer, wer):
    score = 0
    if cer > 0.25: score += 2
    elif cer > 0.1: score += 1
    if wer > 0.3: score += 2
    elif wer > 0.1: score += 1
    if subs > 7: score += 2
    elif subs > 3: score += 1
    if inserts > 5: score += 2
    elif inserts > 2: score += 1
    if deletes > 5: score += 2
    elif deletes > 2: score += 1
    if reversals >= 5: score += 2
    elif reversals >= 3: score += 1

    if score >= 7:
        return "High likelihood of dyslexia (🔥) – Recommend detailed screening."
    elif score >= 4:
        return "Moderate likelihood (⚠️) – Monitor and observe further."
    else:
        return "Low likelihood (✅) – No significant indicators found."

def calculate_stats(expected, actual):
    expected = normalize(expected)
    actual = normalize(actual)
    matcher = difflib.SequenceMatcher(None, expected, actual)
    comparison_html = ""
    subs, inserts, deletes = 0, 0, 0

    for tag, i1, i2, j1, j2 in matcher.get_opcodes():
        chunk = expected[i1:i2]
        if tag == 'equal':
            comparison_html += f"<span class='correct'>{chunk}</span>"
        else:
            comparison_html += f"<span class='incorrect' title='Got: {actual[j1:j2]}'>{chunk}</span>"
            if tag == 'replace': subs += 1
            elif tag == 'insert': inserts += 1
            elif tag == 'delete': deletes += 1

    cer = round(1 - matcher.ratio(), 3)
    wer = round(1 - difflib.SequenceMatcher(None, expected.split(), actual.split()).ratio(), 3)
    reversals = count_reversals(expected, actual)
    dyslexia_risk = predict_dyslexia(subs, inserts, deletes, reversals, cer, wer)

    return {
        "comparison_html": comparison_html,
        "char_error_rate": cer,
        "word_error_rate": wer,
        "substitutions": subs,
        "insertions": inserts,
        "deletions": deletes,
        "reversed_letters": reversals,
        "dyslexia_risk": dyslexia_risk
    }

@app.route('/ocr-compare', methods=['POST'])
def ocr_compare():
    image = request.files.get('image')
    expected = request.form.get('expected', '').strip()

    if not image or not expected:
        return jsonify({'error': 'Missing image or expected sentence'}), 400
    if len(expected.split()) > 500:
        return jsonify({'error': 'Expected sentence exceeds 500 words'}), 400

    try:
        filename = secure_filename(image.filename)
        temp_path = os.path.join(app.config['UPLOAD_FOLDER'], "temp_" + filename)
        image.save(temp_path)
        results = reader.readtext(temp_path, detail=0)
        os.remove(temp_path)

        actual = " ".join(results).strip()
        if not actual:
            return jsonify({'error': 'OCR failed to recognize any text'}), 400

        stats = calculate_stats(expected, actual)
        return jsonify({"expected": expected, "ocr_output": actual, **stats})

    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ─── Syllable Splitter ───────────────────────────────────────────────────────
dic = pyphen.Pyphen(lang='en')
MAX_WORDS = 5000

@app.route('/split', methods=['POST'])
def split_syllables():
    data = request.json
    text = data.get("text", "")
    words = text.split()

    if len(words) > MAX_WORDS:
        return jsonify({"error": f"Maximum word limit of {MAX_WORDS} exceeded."}), 400

    result = [dic.inserted(word) for word in words]
    return jsonify({"output": " ".join(result)})

# ─── Eye Tracker Model ───────────────────────────────────────────────────────
MODEL_PATH  = 'models/dyslexia_mlp_final.pth'
SCALER_PATH = 'models/metrics_scaler_final.joblib'
DEVICE      = torch.device("cuda" if torch.cuda.is_available() else "cpu")

class MLP(torch.nn.Module):
    def __init__(self, input_dim):
        super().__init__()
        self.net = torch.nn.Sequential(
            torch.nn.Linear(input_dim, 64),
            torch.nn.ReLU(),
            torch.nn.Dropout(0.3),
            torch.nn.Linear(64, 2)
        )

    def forward(self, x):
        return self.net(x)

scaler = joblib.load(SCALER_PATH)
model  = MLP(input_dim=len(scaler.feature_names_in_)).to(DEVICE)
model.load_state_dict(torch.load(MODEL_PATH, map_location=DEVICE))
model.eval()

eye_history = deque(maxlen=100)

def extract_gaze_features():
    if len(eye_history) < 5:
        return None
    coords = np.array(eye_history)
    diffs  = np.diff(coords, axis=0)
    if diffs.size == 0:
        return None
    speeds = np.linalg.norm(diffs, axis=1)
    if speeds.size == 0 or np.isnan(speeds).all():
        return None

    fix_speeds = speeds[speeds < 2]
    if fix_speeds.size == 0:
        return None

    feats = {
        'n_fix': len(coords),
        'mean_fix': float(fix_speeds.mean()),
        'std_fix': float(fix_speeds.std()),
        'mean_disp_x': float(np.abs(diffs[:,0]).mean()),
        'std_disp_x': float(diffs[:,0].std()),
        'regression_ratio': float((diffs[:,0] < 0).sum()) / len(diffs),
        'total_read_time': len(coords) * 0.2,
        'line_switches': int((np.abs(diffs[:,1]) > 40).sum()),
        'class_id': 0
    }
    return pd.DataFrame([feats])

def predict_from_features(df_feats):
    try:
        df_feats = df_feats[scaler.feature_names_in_]
        scaled   = scaler.transform(df_feats)
        t        = torch.tensor(scaled, dtype=torch.float32).to(DEVICE)
        with torch.no_grad():
            out  = model(t)
            prob = torch.softmax(out, dim=1)[0,1].item()
        return prob
    except Exception as e:
        print("⚠️ Prediction error:", e)
        return None

@app.route('/predict_webcam', methods=['POST'])
def predict_webcam():
    data = request.json.get('gaze_points', [])
    if len(data) < 5:
        return jsonify({'error': 'Not enough gaze points'}), 400

    eye_history.clear()
    for pt in data:
        eye_history.append((pt[0], pt[1]))

    feats = extract_gaze_features()
    if feats is None:
        return jsonify({'error': 'Failed to extract features'}), 400

    prob = predict_from_features(feats)
    if prob is None:
        return jsonify({'error': 'Prediction failed'}), 500

    label = "🧠 Dyslexic" if prob > 0.5 else "✔️ Typical"
    return jsonify({'label': label, 'confidence': round(prob, 2)})

@app.route('/save_logs', methods=['POST'])
def save_logs():
    logs = request.json.get('logs', [])
    if not logs:
        return jsonify({'error': 'No logs provided'}), 400

    df = pd.DataFrame(logs)
    os.makedirs('logs', exist_ok=True)
    fname = f"logs/session_{datetime.now():%Y%m%d_%H%M%S}.csv"
    df.to_csv(fname, index=False)
    return jsonify({'message': f'Logs saved to {fname}'})

# ─── Whisper Audio Upload ─────────────────────────────────────────────────────
model = whisper.load_model("base")
REFERENCE = "The quick brown fox jumps over the lazy dog."

@app.route("/api/upload", methods=["POST"])
def upload_audio():
    audio = request.files.get("audio")
    if not audio:
        return jsonify({"error": "No audio file provided."}), 400

    with tempfile.NamedTemporaryFile(delete=False, suffix=".webm") as tmp_webm:
        audio.save(tmp_webm.name)
        webm_path = tmp_webm.name

    try:
        wav_path = webm_path.replace(".webm", ".wav")
        subprocess.run([
            "ffmpeg", "-y", "-i", webm_path,
            "-ar", "16000", "-ac", "1", wav_path
        ], stdout=subprocess.PIPE, stderr=subprocess.PIPE, check=True)

        result = model.transcribe(wav_path, word_timestamps=True)
        transcript = result["text"]
        words = result["segments"][0]["words"] if "segments" in result and result["segments"] else []

        features = compute_features(REFERENCE, transcript, words)
        prediction = rule_based_predict(features)

        return jsonify({
            "transcript": transcript,
            "wer": round(features["wer"], 3),
            "pause_count": features["pause_count"],
            "wpm": round(features["wpm"], 2),
            "prediction": prediction
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        if os.path.exists(webm_path): os.remove(webm_path)
        if os.path.exists(wav_path): os.remove(wav_path)

@app.route("/")
def index():
    return send_from_directory(app.static_folder, "index.html")

if __name__ == '__main__':
    app.run(debug=True)
