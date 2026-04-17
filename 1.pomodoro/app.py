

import os
import json
from flask import Flask, render_template, request, jsonify


app = Flask(__name__)
DATA_FILE = os.path.join(os.path.dirname(__file__), 'data', 'progress.json')

def load_progress():
	if not os.path.exists(DATA_FILE):
		return {"sessions": 0, "focus_minutes": 0}
	with open(DATA_FILE, 'r', encoding='utf-8') as f:
		return json.load(f)

def save_progress(progress):
	with open(DATA_FILE, 'w', encoding='utf-8') as f:
		json.dump(progress, f, ensure_ascii=False)


@app.route('/')
def index():
	return render_template('index.html')

@app.route('/api/progress', methods=['GET'])
def get_progress():
	progress = load_progress()
	return jsonify(progress)

@app.route('/api/progress', methods=['POST'])
def post_progress():
	data = request.json
	progress = load_progress()
	progress['sessions'] = progress.get('sessions', 0) + 1
	progress['focus_minutes'] = progress.get('focus_minutes', 0) + data.get('focus_minutes', 25)
	save_progress(progress)
	return jsonify(progress)

if __name__ == '__main__':
	import os
	debug_mode = os.environ.get('FLASK_DEBUG', '0') == '1'
	app.run(debug=debug_mode)
