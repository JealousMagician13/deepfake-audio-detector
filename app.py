import os
from flask import Flask, request, render_template, redirect, url_for, session, flash
import tensorflow as tf
import numpy as np
import librosa
from werkzeug.utils import secure_filename
from werkzeug.security import generate_password_hash, check_password_hash
import sqlite3
from datetime import datetime
import secrets

UPLOAD_FOLDER = 'uploads'
ALLOWED_AUDIO_EXTENSIONS = {'flac', 'm4a', 'wav', 'mp3'}

app = Flask(__name__)
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.secret_key = secrets.token_hex(16)  # Generate a secure secret key

# Ensure upload folder exists
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# Initialize database
def init_db():
    conn = sqlite3.connect('users.db')
    c = conn.cursor()
    c.execute('''CREATE TABLE IF NOT EXISTS users
                 (id INTEGER PRIMARY KEY AUTOINCREMENT,
                  username TEXT UNIQUE NOT NULL,
                  email TEXT UNIQUE NOT NULL,
                  password_hash TEXT NOT NULL,
                  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)''')
    
    c.execute('''CREATE TABLE IF NOT EXISTS analysis_history
                 (id INTEGER PRIMARY KEY AUTOINCREMENT,
                  user_id INTEGER,
                  filename TEXT NOT NULL,
                  result TEXT NOT NULL,
                  confidence REAL NOT NULL,
                  analyzed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                  FOREIGN KEY (user_id) REFERENCES users (id))''')
    conn.commit()
    conn.close()

# Load model at startup
MODEL_PATH = 'deepfake_audio_detector.h5'
try:
    model = tf.keras.models.load_model(MODEL_PATH)
    print(f"✓ Neural network loaded successfully from {MODEL_PATH}")
except Exception as e:
    print(f"⚠ Warning: Could not load model from {MODEL_PATH}. Error: {e}")
    model = None

def allowed_file(filename, allowed_ext):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in allowed_ext

def get_user_by_username(username):
    conn = sqlite3.connect('users.db')
    c = conn.cursor()
    c.execute('SELECT * FROM users WHERE username = ?', (username,))
    user = c.fetchone()
    conn.close()
    return user

def create_user(username, email, password):
    conn = sqlite3.connect('users.db')
    c = conn.cursor()
    password_hash = generate_password_hash(password)
    try:
        c.execute('INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)',
                  (username, email, password_hash))
        conn.commit()
        user_id = c.lastrowid
        conn.close()
        return user_id
    except sqlite3.IntegrityError:
        conn.close()
        return None

def save_analysis_result(user_id, filename, result, confidence):
    conn = sqlite3.connect('users.db')
    c = conn.cursor()
    c.execute('INSERT INTO analysis_history (user_id, filename, result, confidence) VALUES (?, ?, ?, ?)',
              (user_id, filename, result, confidence))
    conn.commit()
    conn.close()

def get_user_analysis_history(user_id, limit=10):
    conn = sqlite3.connect('users.db')
    c = conn.cursor()
    c.execute('SELECT filename, result, confidence, analyzed_at FROM analysis_history WHERE user_id = ? ORDER BY analyzed_at DESC LIMIT ?',
              (user_id, limit))
    history = c.fetchall()
    conn.close()
    return history

@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        username = request.form['username']
        password = request.form['password']
        
        user = get_user_by_username(username)
        if user and check_password_hash(user[3], password):
            session['user_id'] = user[0]
            session['username'] = user[1]
            flash('Login successful!', 'success')
            return redirect(url_for('index'))
        else:
            flash('Invalid username or password', 'error')
    
    return render_template('login.html')

@app.route('/signup', methods=['GET', 'POST'])
def signup():
    if request.method == 'POST':
        username = request.form['username']
        email = request.form['email']
        password = request.form['password']
        confirm_password = request.form['confirm_password']
        
        if password != confirm_password:
            flash('Passwords do not match', 'error')
            return render_template('signup.html')
        
        if len(password) < 6:
            flash('Password must be at least 6 characters long', 'error')
            return render_template('signup.html')
        
        user_id = create_user(username, email, password)
        if user_id:
            session['user_id'] = user_id
            session['username'] = username
            flash('Account created successfully!', 'success')
            return redirect(url_for('index'))
        else:
            flash('Username or email already exists', 'error')
    
    return render_template('signup.html')

@app.route('/logout')
def logout():
    session.clear()
    flash('You have been logged out', 'info')
    return redirect(url_for('login'))

@app.route('/dashboard')
def dashboard():
    if 'user_id' not in session:
        return redirect(url_for('login'))
    
    history = get_user_analysis_history(session['user_id'])
    return render_template('dashboard.html', history=history)

@app.route('/', methods=['GET', 'POST'])
def index():
    if 'user_id' not in session:
        return redirect(url_for('login'))
    
    predictions = []
    error = None
    
    if request.method == 'POST':
        if model is None:
            error = "Neural network model not available. Please ensure the model file is in the correct location."
            return render_template('index.html', error=error, predictions=predictions)
        
        if 'audio_files' not in request.files:
            error = "Please upload audio files for analysis."
            return render_template('index.html', error=error, predictions=predictions)
        
        audio_files = request.files.getlist('audio_files')
        if not audio_files or all(f.filename == '' for f in audio_files):
            error = "Please select audio files to analyze."
            return render_template('index.html', error=error, predictions=predictions)

        x = []
        filenames = []
        
        print(f"🔄 Processing {len(audio_files)} audio files for user {session['username']}...")
        
        for audio_file in audio_files:
            if allowed_file(audio_file.filename, ALLOWED_AUDIO_EXTENSIONS):
                filename = secure_filename(audio_file.filename)
                filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
                audio_file.save(filepath)
                
                try:
                    print(f"   📊 Extracting features from {filename}...")
                    
                    audio, _ = librosa.load(filepath, sr=22050)
                    
                    n_mels = 128
                    max_time_steps = 87
                    mel_spectrogram = librosa.feature.melspectrogram(
                        y=audio, 
                        sr=22050,
                        n_mels=n_mels,
                        hop_length=512,
                        win_length=2048
                    )
                    mel_spectrogram = librosa.power_to_db(mel_spectrogram, ref=np.max)
                    
                    if mel_spectrogram.shape[1] < max_time_steps:
                        mel_spectrogram = np.pad(
                            mel_spectrogram, 
                            ((0, 0), (0, max_time_steps - mel_spectrogram.shape[1])), 
                            mode='constant'
                        )
                    else:
                        mel_spectrogram = mel_spectrogram[:, :max_time_steps]
                    
                    x.append(mel_spectrogram)
                    filenames.append(filename)
                    
                    os.remove(filepath)
                    
                except Exception as e:
                    print(f"❌ Error processing {filename}: {e}")
                    if os.path.exists(filepath):
                        os.remove(filepath)
                    continue
            else:
                error = f"Invalid file format: {audio_file.filename}. Please use FLAC, M4A, WAV, or MP3 files."
                return render_template('index.html', error=error, predictions=predictions)

        if not x:
            error = "No valid audio files were processed. Please check your file formats and try again."
            return render_template('index.html', error=error, predictions=predictions)

        try:
            print("🧠 Running neural network analysis...")
            
            x = np.array(x)
            x = np.expand_dims(x, axis=-1)
            
            preds = model.predict(x, verbose=0)
            
            print("✅ Analysis complete. Processing results...")
            
            for idx, p in enumerate(preds):
                if len(p) >= 2:
                    ai_prob = float(p[0]) * 100
                    human_prob = float(p[1]) * 100
                else:
                    human_prob = float(p[0]) * 100
                    ai_prob = 100 - human_prob
                
                result = {
                    'filename': filenames[idx],
                    'human_prob': round(human_prob, 1),
                    'ai_prob': round(ai_prob, 1),
                    'label': "AUTHENTIC" if human_prob > ai_prob else "SYNTHETIC",
                    'confidence': round(max(human_prob, ai_prob), 1),
                    'is_human': human_prob > ai_prob
                }
                predictions.append(result)
                
                # Save to database
                save_analysis_result(session['user_id'], filenames[idx], result['label'], result['confidence'])
                
                status = "✓ AUTHENTIC" if human_prob > ai_prob else "⚠ SYNTHETIC"
                print(f"   {status} - {filenames[idx]} ({max(human_prob, ai_prob):.1f}% confidence)")
                
        except Exception as e:
            error = f"Error during neural network analysis: {str(e)}"
            print(f"❌ Prediction error: {e}")
            return render_template('index.html', error=error, predictions=predictions)

    return render_template('index.html', error=error, predictions=predictions)

@app.route('/health')
def health_check():
    status = {
        'status': 'healthy',
        'model_loaded': model is not None,
        'upload_folder': os.path.exists(UPLOAD_FOLDER)
    }
    return status

if __name__ == '__main__':
    init_db()
    print("🚀 Starting AI Audio Detector...")
    print("📡 Server will be available at http://localhost:5000")
    app.run(debug=True, host='0.0.0.0', port=5000)
