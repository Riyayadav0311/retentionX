from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3
import hashlib
import secrets
import os
from datetime import datetime
import logging

# ---------------------- Flask App Setup ----------------------
app = Flask(__name__)
CORS(app, origins=["http://localhost:3000"])  # Allow frontend to call backend

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# ---------------------- Database Setup ----------------------
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
USER_DB = os.path.join(BASE_DIR, "database.db")          # For user authentication
CUSTOMER_DB = os.path.join(BASE_DIR, "customer_churn.db") # For customer management

def get_user_db_connection():
    """Database connection for users"""
    conn = sqlite3.connect(USER_DB)
    conn.row_factory = sqlite3.Row
    return conn

def get_customer_db_connection():
    """Database connection for customers"""
    conn = sqlite3.connect(CUSTOMER_DB)
    conn.row_factory = sqlite3.Row
    return conn

# ---------------------- Utility Functions ----------------------
def hash_password(password):
    return hashlib.sha256(password.encode()).hexdigest()

def init_customer_database():
    """Initialize the customer database with customer table"""
    conn = get_customer_db_connection()
    conn.execute('''
        CREATE TABLE IF NOT EXISTS customers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            customerId TEXT UNIQUE NOT NULL,
            customerName TEXT NOT NULL,
            contact TEXT NOT NULL,
            gender TEXT,
            seniorCitizen BOOLEAN DEFAULT 0,
            partner BOOLEAN DEFAULT 0,
            dependents BOOLEAN DEFAULT 0,
            tenure INTEGER DEFAULT 0,
            phoneService BOOLEAN DEFAULT 0,
            multipleLines TEXT DEFAULT 'No',
            internetService TEXT DEFAULT 'No',
            onlineSecurity TEXT DEFAULT 'No internet service',
            onlineBackup TEXT DEFAULT 'No internet service',
            deviceProtection TEXT DEFAULT 'No internet service',
            techSupport TEXT DEFAULT 'No internet service',
            streamingTV TEXT DEFAULT 'No internet service',
            streamingMovies TEXT DEFAULT 'No internet service',
            contract TEXT DEFAULT 'Month-to-month',
            paperlessBilling BOOLEAN DEFAULT 0,
            paymentMethod TEXT DEFAULT 'Electronic check',
            monthlyCharges REAL DEFAULT 0.0,
            totalCharges REAL DEFAULT 0.0,
            churn REAL DEFAULT 0.0,
            date TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    conn.commit()
    conn.close()
    logger.info("Customer database initialized successfully")

def calculate_churn_probability(customer_data):
    """Simple churn probability logic (replace with ML model if needed)"""
    score = 0.0

    if customer_data.get('seniorCitizen'):
        score += 0.1
    contract = customer_data.get('contract', '')
    if contract == 'Month-to-month':
        score += 0.3
    elif contract == 'One year':
        score += 0.1
    internet_service = customer_data.get('internetService', '')
    if internet_service == 'Fiber optic':
        score += 0.2
    if customer_data.get('paymentMethod', '') == 'Electronic check':
        score += 0.2
    if customer_data.get('paperlessBilling'):
        score += 0.1
    tenure = int(customer_data.get('tenure', 0))
    if tenure < 12:
        score += 0.2
    elif tenure < 24:
        score += 0.1
    monthly_charges = float(customer_data.get('monthlyCharges', 0))
    if monthly_charges > 80:
        score += 0.2
    elif monthly_charges > 50:
        score += 0.1
    services_count = sum([
        customer_data.get('phoneService', False),
        customer_data.get('onlineSecurity') == 'Yes',
        customer_data.get('onlineBackup') == 'Yes',
        customer_data.get('deviceProtection') == 'Yes',
        customer_data.get('techSupport') == 'Yes',
        customer_data.get('streamingTV') == 'Yes',
        customer_data.get('streamingMovies') == 'Yes'
    ])
    if services_count <= 2:
        score += 0.1
    elif services_count >= 5:
        score -= 0.1

    churn_probability = min(max(score, 0), 1)
    return round(churn_probability, 3)

# ---------------------- User Authentication ----------------------
@app.route('/api/register', methods=['POST'])
def register():
    data = request.get_json()
    username = data.get('username')
    email = data.get('email')
    password = hash_password(data.get('password'))

    conn = get_user_db_connection()
    cursor = conn.cursor()

    try:
        cursor.execute('CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT, email TEXT UNIQUE, password TEXT)')
        cursor.execute('INSERT INTO users (username, email, password) VALUES (?, ?, ?)', (username, email, password))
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

    conn = get_user_db_connection()
    user = conn.execute('SELECT * FROM users WHERE email = ? AND password = ?', (email, password)).fetchone()
    conn.close()

    if user:
        token = secrets.token_hex(16)
        return jsonify({'message': 'Login successful!', 'user': dict(user), 'token': token}), 200
    else:
        return jsonify({'message': 'Invalid credentials'}), 401

# ---------------------- Customer Management ----------------------
@app.route('/api/customers', methods=['GET'])
def get_customers():
    try:
        conn = get_customer_db_connection()
        customers = conn.execute('SELECT * FROM customers ORDER BY created_at DESC').fetchall()
        conn.close()
        return jsonify([dict(c) for c in customers]), 200
    except Exception as e:
        logger.error(f"Error fetching customers: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@app.route('/api/customers/<int:customer_id>', methods=['GET'])
def get_customer(customer_id):
    try:
        conn = get_customer_db_connection()
        customer = conn.execute('SELECT * FROM customers WHERE id = ?', (customer_id,)).fetchone()
        conn.close()
        if customer:
            return jsonify(dict(customer)), 200
        else:
            return jsonify({'error': 'Customer not found'}), 404
    except Exception as e:
        logger.error(f"Error fetching customer {customer_id}: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@app.route('/api/customers', methods=['POST'])
def add_customer():
    try:
        data = request.get_json()
        required_fields = ['customerId', 'customerName', 'contact', 'date']
        for f in required_fields:
            if not data.get(f):
                return jsonify({'error': f'{f} is required'}), 400
        churn_probability = calculate_churn_probability(data)
        conn = get_customer_db_connection()
        existing = conn.execute('SELECT id FROM customers WHERE customerId = ?', (data['customerId'],)).fetchone()
        if existing:
            conn.close()
            return jsonify({'error': 'Customer ID already exists'}), 400
        cursor = conn.execute('''
            INSERT INTO customers (
                customerId, customerName, contact, gender, seniorCitizen, partner, dependents,
                tenure, phoneService, multipleLines, internetService, onlineSecurity, onlineBackup,
                deviceProtection, techSupport, streamingTV, streamingMovies, contract, paperlessBilling,
                paymentMethod, monthlyCharges, totalCharges, churn, date
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            data['customerId'], data['customerName'], data['contact'], data.get('gender', ''),
            data.get('seniorCitizen', False), data.get('partner', False), data.get('dependents', False),
            int(data.get('tenure', 0)), data.get('phoneService', False), data.get('multipleLines', 'No'),
            data.get('internetService', 'No'), data.get('onlineSecurity', 'No internet service'),
            data.get('onlineBackup', 'No internet service'), data.get('deviceProtection', 'No internet service'),
            data.get('techSupport', 'No internet service'), data.get('streamingTV', 'No internet service'),
            data.get('streamingMovies', 'No internet service'), data.get('contract', 'Month-to-month'),
            data.get('paperlessBilling', False), data.get('paymentMethod', 'Electronic check'),
            float(data.get('monthlyCharges', 0.0)), float(data.get('totalCharges', 0.0)),
            churn_probability, data['date']
        ))
        new_id = cursor.lastrowid
        conn.commit()
        conn.close()
        return jsonify({'message': 'Customer added successfully', 'id': new_id, 'churn_probability': churn_probability}), 201
    except Exception as e:
        logger.error(f"Error adding customer: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@app.route('/api/customers/<int:customer_id>', methods=['PUT'])
def update_customer(customer_id):
    try:
        data = request.get_json()
        required_fields = ['customerId', 'customerName', 'contact', 'date']
        for f in required_fields:
            if not data.get(f):
                return jsonify({'error': f'{f} is required'}), 400
        churn_probability = calculate_churn_probability(data)
        conn = get_customer_db_connection()
        existing = conn.execute('SELECT id FROM customers WHERE id = ?', (customer_id,)).fetchone()
        if not existing:
            conn.close()
            return jsonify({'error': 'Customer not found'}), 404
        duplicate = conn.execute('SELECT id FROM customers WHERE customerId = ? AND id != ?', (data['customerId'], customer_id)).fetchone()
        if duplicate:
            conn.close()
            return jsonify({'error': 'Customer ID already exists'}), 400
        conn.execute('''
            UPDATE customers SET
                customerId=?, customerName=?, contact=?, gender=?, seniorCitizen=?, partner=?, dependents=?, tenure=?,
                phoneService=?, multipleLines=?, internetService=?, onlineSecurity=?, onlineBackup=?, deviceProtection=?,
                techSupport=?, streamingTV=?, streamingMovies=?, contract=?, paperlessBilling=?, paymentMethod=?,
                monthlyCharges=?, totalCharges=?, churn=?, date=?, updated_at=CURRENT_TIMESTAMP
            WHERE id=?
        ''', (
            data['customerId'], data['customerName'], data['contact'], data.get('gender', ''),
            data.get('seniorCitizen', False), data.get('partner', False), data.get('dependents', False),
            int(data.get('tenure', 0)), data.get('phoneService', False), data.get('multipleLines', 'No'),
            data.get('internetService', 'No'), data.get('onlineSecurity', 'No internet service'),
            data.get('onlineBackup', 'No internet service'), data.get('deviceProtection', 'No internet service'),
            data.get('techSupport', 'No internet service'), data.get('streamingTV', 'No internet service'),
            data.get('streamingMovies', 'No internet service'), data.get('contract', 'Month-to-month'),
            data.get('paperlessBilling', False), data.get('paymentMethod', 'Electronic check'),
            float(data.get('monthlyCharges', 0.0)), float(data.get('totalCharges', 0.0)),
            churn_probability, data['date'], customer_id
        ))
        conn.commit()
        conn.close()
        return jsonify({'message': 'Customer updated successfully', 'churn_probability': churn_probability}), 200
    except Exception as e:
        logger.error(f"Error updating customer {customer_id}: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@app.route('/api/customers/<int:customer_id>', methods=['DELETE'])
def delete_customer(customer_id):
    try:
        conn = get_customer_db_connection()
        existing = conn.execute('SELECT id FROM customers WHERE id=?', (customer_id,)).fetchone()
        if not existing:
            conn.close()
            return jsonify({'error': 'Customer not found'}), 404
        conn.execute('DELETE FROM customers WHERE id=?', (customer_id,))
        conn.commit()
        conn.close()
        return jsonify({'message': 'Customer deleted successfully'}), 200
    except Exception as e:
        logger.error(f"Error deleting customer {customer_id}: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@app.route('/api/customers/search', methods=['GET'])
def search_customers():
    try:
        term = request.args.get('q', '').strip()
        if not term:
            return jsonify({'error': 'Search term is required'}), 400
        conn = get_customer_db_connection()
        customers = conn.execute('''
            SELECT * FROM customers WHERE customerId LIKE ? OR customerName LIKE ? OR contact LIKE ? ORDER BY created_at DESC
        ''', (f'%{term}%', f'%{term}%', f'%{term}%')).fetchall()
        conn.close()
        return jsonify([dict(c) for c in customers]), 200
    except Exception as e:
        logger.error(f"Error searching customers: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@app.route('/api/customers/stats', methods=['GET'])
def get_customer_stats():
    try:
        conn = get_customer_db_connection()
        stats = conn.execute('''
            SELECT 
                COUNT(*) as total_customers,
                AVG(monthlyCharges) as avg_monthly_charges,
                AVG(tenure) as avg_tenure,
                AVG(churn) as avg_churn_probability,
                COUNT(CASE WHEN churn > 0.5 THEN 1 END) as high_risk_customers,
                COUNT(CASE WHEN seniorCitizen = 1 THEN 1 END) as senior_citizens,
                COUNT(CASE WHEN phoneService = 1 THEN 1 END) as phone_service_customers,
                COUNT(CASE WHEN internetService != 'No' THEN 1 END) as internet_customers
            FROM customers
        ''').fetchone()
        conn.close()
        return jsonify(dict(stats)), 200
    except Exception as e:
        logger.error(f"Error fetching customer stats: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

# ---------------------- Misc Endpoints ----------------------
@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'healthy','timestamp': datetime.now().isoformat(),'database': 'connected'}), 200

@app.errorhandler(404)
def not_found(error):
    return jsonify({'error': 'Endpoint not found'}), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({'error': 'Internal server error'}), 500

# ---------------------- Run App ----------------------
if __name__ == '__main__':
    init_customer_database()
    app.run(debug=True, host='0.0.0.0', port=5000)
