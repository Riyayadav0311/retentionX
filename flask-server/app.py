from flask import Flask,request, jsonify
from flask_cors import CORS
import sqlite3
import hashlib
import secrets
import os
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
db_path = os.path.join(BASE_DIR, "database.db")

app = Flask(__name__)
CORS(app,origins=["http://localhost:3000"])  # Allow frontend to call backend

def get_db_connection():
    conn=sqlite3.connect(db_path)
    conn.row_factory=sqlite3.Row
    return conn
def hash_password(password):
    return hashlib.sha256(password.encode()).hexdigest()

@app.route('/api/register', methods=['POST'])
def register():
    data = request.get_json()
    username = data.get('username')
    email = data.get('email')
    password = hash_password(data.get('password'))

    conn = get_db_connection()
    cursor = conn.cursor()

    try:
        cursor.execute('INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
                       (username, email, password))
        conn.commit()
        return jsonify({'message': 'User registered successfully!'}), 201
    except sqlite3.IntegrityError:
        return jsonify({'message': 'Email already exists!'}), 400
    finally:
        conn.close()

@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email')
    password = hash_password(data.get('password'))

    conn = get_db_connection()
    user = conn.execute('SELECT * FROM users WHERE email = ? AND password = ?', (email, password)).fetchone()
    conn.close()

    if user:
        token=secrets.token_hex(16)
        return jsonify({'message': 'Login successful!', 'user': dict(user),'token':token}), 200
    else:
        return jsonify({'message': 'Invalid credentials'}), 401




if __name__ == '__main__':
    app.run(debug=True)
