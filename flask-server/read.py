from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import pyphen
import os

app = Flask(__name__, static_folder='frontend', static_url_path='/')
CORS(app)

dic = pyphen.Pyphen(lang='en')
MAX_WORDS = 5000

@app.route('/split', methods=['POST'])
def split_syllables():
    data = request.json
    text = data.get("text", "")
    words = text.split()

    if len(words) > MAX_WORDS:
        return jsonify({"error": f"Maximum word limit of {MAX_WORDS} exceeded. Please reduce input."}), 400

    result = [dic.inserted(word) for word in words]

    return jsonify({"output": " ".join(result)})

@app.route('/')
def serve_index():
    return send_from_directory(app.static_folder, 'index.html')

if __name__ == "__main__":
    app.run(debug=True)
