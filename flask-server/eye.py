from flask import Flask, render_template, request, jsonify
import torch
import numpy as np
import pandas as pd
from collections import deque
from datetime import datetime
import joblib
import os

app = Flask(__name__)

# ── Load model & scaler ─────────────────────────────────────────────────────
MODEL_PATH  = 'models/dyslexia_mlp_final.pth'
SCALER_PATH = 'models/metrics_scaler_final.joblib'
DEVICE      = torch.device("cuda" if torch.cuda.is_available() else "cpu")

# Define your MLP exactly as when you trained it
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

# Load scaler & model
scaler = joblib.load(SCALER_PATH)
model  = MLP(input_dim=len(scaler.feature_names_in_)).to(DEVICE)
model.load_state_dict(torch.load(MODEL_PATH, map_location=DEVICE))
model.eval()

# ── Eye‐history buffer ────────────────────────────────────────────────────────
eye_history = deque(maxlen=100)

# ── Feature extraction ──────────────────────────────────────────────────────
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

    # Only include speeds < 2 for fixation stats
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

# ── Prediction utility ──────────────────────────────────────────────────────
def predict_from_features(df_feats):
    try:
        # align columns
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

# ── Flask routes ────────────────────────────────────────────────────────────
@app.route('/')
def index():
    return render_template('index.html')

@app.route('/predict_webcam', methods=['POST'])
def predict_webcam():
    data = request.json.get('gaze_points', [])
    if len(data) < 5:
        return jsonify({'error': 'Not enough gaze points'}), 400

    eye_history.clear()
    for pt in data:
        # Expect pt = [x, y]
        eye_history.append((pt[0], pt[1]))

    feats = extract_gaze_features()
    if feats is None:
        return jsonify({'error': 'Failed to extract features'}), 400

    prob = predict_from_features(feats)
    if prob is None:
        return jsonify({'error': 'Prediction failed'}), 500

    label = "🧠 Dyslexic" if prob > 0.5 else "✔️ Typical"
    return jsonify({
        'label': label,
        'confidence': round(prob, 2)
    })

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

if __name__ == '__main__':
    app.run(debug=True)
