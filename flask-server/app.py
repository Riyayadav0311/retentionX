from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
import sqlite3
import hashlib
import secrets
import os
from datetime import datetime
import logging
import pandas as pd
import numpy as np
import joblib
from sklearn.preprocessing import LabelEncoder
import re  # For contact validation regex
import csv
from io import StringIO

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

# ---------------------- ML Model Setup ----------------------
churn_model = None
scaler = None
label_encoders = {}

def load_ml_model():
    """Load the trained model and scaler at startup"""
    global churn_model, scaler
    try:
        BASE_DIR = os.path.dirname(os.path.abspath(__file__))
        model_path = os.path.join(BASE_DIR, 'churn_model.pkl')
        scaler_path = os.path.join(BASE_DIR, 'scaler.pkl')
        
        if os.path.exists(model_path) and os.path.exists(scaler_path):
            churn_model = joblib.load(model_path)
            scaler = joblib.load(scaler_path)
            logger.info("ML model and scaler loaded successfully")
            return True
        else:
            logger.warning("Model files not found. Using fallback prediction logic.")
            return False
    except Exception as e:
        logger.error(f"Error loading ML model: {str(e)}")
        return False

# ---------------------- Utility Functions ----------------------
def hash_password(password):
    return hashlib.sha256(password.encode()).hexdigest()

def init_customer_database():
    """Initialize the customer database with customer and predictions tables"""
    conn = get_customer_db_connection()
    
    # customers table creation 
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
            date TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Create predictions table
    conn.execute('''
        CREATE TABLE IF NOT EXISTS predictions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            customerId TEXT NOT NULL,
            churn REAL NOT NULL,
            confidence REAL NOT NULL,
            riskLevel TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (customerId) REFERENCES customers (customerId)
        )
    ''')
    
    conn.commit()
    conn.close()
    logger.info("Customer database initialized successfully")

def calculate_churn_probability(customer_data):
    """Simple churn probability logic"""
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

def calculate_churn_probability_ml(customer_data):
    """Calculate churn probability using the trained ML model"""
    global churn_model, scaler
    
    try:
        if churn_model is None or scaler is None:
            # Fallback to your existing rule-based prediction
            return calculate_churn_probability(customer_data), []
        
        # Preprocess the customer data
        features_df = preprocess_customer_data(customer_data)
        
        # Scale the features
        features_scaled = scaler.transform(features_df)
        
        # Make prediction
        churn_probability = churn_model.predict_proba(features_scaled)[0][1]  # Probability of churn (class 1)
        
        # Get feature importance (if available)
        feature_importance = []
        if hasattr(churn_model, 'feature_importances_'):
            feature_names = features_df.columns
            importances = churn_model.feature_importances_
            # Get top 4 most important features
            top_indices = np.argsort(importances)[-4:][::-1]
            for idx in top_indices:
                feature_importance.append({
                    "factor": feature_names[idx],
                    "impact": round(importances[idx], 3)
                })
        
        return churn_probability, feature_importance
        
    except Exception as e:
        logger.error(f"Error in ML prediction: {str(e)}")
        # Fallback to rule-based prediction
        return calculate_churn_probability(customer_data), []

def get_risk_level(churn_probability):
    """Determine risk level based on churn probability"""
    if churn_probability >= 0.7:
        return 'High'
    elif churn_probability >= 0.4:
        return 'Medium'
    else:
        return 'Low'

def preprocess_customer_data(customer_data):
    """Preprocess customer data to match training format"""
    try:
        import pandas as pd
        
        # Create a DataFrame with the customer data
        df = pd.DataFrame([customer_data])
        
        # Map database fields to model features
        feature_mapping = {
            'gender': 'gender',
            'seniorCitizen': 'SeniorCitizen',
            'partner': 'Partner',
            'dependents': 'Dependents',
            'tenure': 'tenure',
            'phoneService': 'PhoneService',
            'multipleLines': 'MultipleLines',
            'internetService': 'InternetService',
            'onlineSecurity': 'OnlineSecurity',
            'onlineBackup': 'OnlineBackup',
            'deviceProtection': 'DeviceProtection',
            'techSupport': 'TechSupport',
            'streamingTV': 'StreamingTV',
            'streamingMovies': 'StreamingMovies',
            'contract': 'Contract',
            'paperlessBilling': 'PaperlessBilling',
            'paymentMethod': 'PaymentMethod',
            'monthlyCharges': 'MonthlyCharges',
            'totalCharges': 'TotalCharges'
        }
        
        # Create features DataFrame
        features = pd.DataFrame()
        for db_field, model_field in feature_mapping.items():
            if db_field in customer_data:
                features[model_field] = [customer_data[db_field]]
            else:
                # Set default values
                if model_field in ['tenure', 'MonthlyCharges', 'TotalCharges']:
                    features[model_field] = [0.0]
                elif model_field == 'SeniorCitizen':
                    features[model_field] = [0]
                else:
                    features[model_field] = ['No']
        
        # Handle boolean to string conversions
        bool_to_yes_no = ['Partner', 'Dependents', 'PhoneService', 'PaperlessBilling']
        for col in bool_to_yes_no:
            if col in features.columns:
                features[col] = features[col].apply(lambda x: 'Yes' if x else 'No')
        
        # Simple encoding for categories
        categorical_columns = ['gender', 'Partner', 'Dependents', 'PhoneService', 'MultipleLines',
                             'InternetService', 'OnlineSecurity', 'OnlineBackup', 'DeviceProtection',
                             'TechSupport', 'StreamingTV', 'StreamingMovies', 'Contract', 
                             'PaperlessBilling', 'PaymentMethod']
        
        for col in categorical_columns:
            if col in features.columns:
                if col == 'gender':
                    features[col] = features[col].map({'Male': 1, 'Female': 0}).fillna(0)
                elif col in ['Partner', 'Dependents', 'PhoneService', 'PaperlessBilling']:
                    features[col] = features[col].map({'Yes': 1, 'No': 0}).fillna(0)
                elif col == 'InternetService':
                    features[col] = features[col].map({'DSL': 0, 'Fiber optic': 1, 'No': 2}).fillna(2)
                elif col == 'Contract':
                    features[col] = features[col].map({'Month-to-month': 0, 'One year': 1, 'Two year': 2}).fillna(0)
                elif col == 'PaymentMethod':
                    features[col] = features[col].map({
                        'Electronic check': 0, 
                        'Mailed check': 1, 
                        'Bank transfer (automatic)': 2, 
                        'Credit card (automatic)': 3
                    }).fillna(0)
                else:
                    # For other categories, simple numeric encoding
                    unique_values = features[col].unique()
                    for i, val in enumerate(unique_values):
                        features[col] = features[col].replace(val, i)
        
        # Ensure numeric columns are float
        numeric_columns = ['tenure', 'MonthlyCharges', 'TotalCharges', 'SeniorCitizen']
        for col in numeric_columns:
            if col in features.columns:
                features[col] = pd.to_numeric(features[col], errors='coerce').fillna(0)
        
        return features
        
    except Exception as e:
        logger.error(f"Error preprocessing customer data: {str(e)}")
        return None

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

@app.route('/api/customers/<string:customer_id>', methods=['GET'])
def get_customer(customer_id):
    try:
        conn = get_customer_db_connection()
        customer = conn.execute('SELECT * FROM customers WHERE customerId = ?', (customer_id,)).fetchone()
        conn.close()
        if customer:
            return jsonify(dict(customer)), 200
        else:
            return jsonify({'error': 'Customer not found'}), 404
    except Exception as e:
        logger.error(f"Error fetching customer {customer_id}: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

# Endpoint to get the next auto-incremented Customer ID
@app.route('/api/customers/next-id', methods=['GET'])
def get_next_customer_id():
    try:
        conn = get_customer_db_connection()
        # Get total count as fallback
        total_count = conn.execute('SELECT COUNT(*) FROM customers').fetchone()[0]
        # Try to get max customerId
        max_id_row = conn.execute('SELECT MAX(customerId) FROM customers').fetchone()
        max_id = max_id_row[0]
        conn.close()

        next_num = 1  # Default start
        if max_id:
            # Parse if it matches 'Cxxx' pattern
            match = re.match(r'^C(\d{3})$', max_id)
            if match:
                next_num = int(match.group(1)) + 1
            else:
                # Fallback: use total count + 1
                next_num = total_count + 1
        else:
            # No customers: start at 1
            next_num = 1

        # Pad to 3 digits and prefix 'C'
        next_id = f'C{next_num:03d}'
        logger.info(f"Generated next Customer ID: {next_id}")
        return jsonify({'nextId': next_id}), 200
    except Exception as e:
        logger.error(f"Error generating next Customer ID: {str(e)}")
        # Fallback to 'C001'
        return jsonify({'nextId': 'C001'}), 500

@app.route('/api/customers', methods=['POST'])
def add_customer():
    try:
        data = request.get_json()
        required_fields = ['customerId', 'customerName', 'contact', 'date']
        for f in required_fields:
            if not data.get(f):
                return jsonify({'error': f'{f} is required'}), 400

        # Contact validation (exactly 10 digits)
        contact = data.get('contact', '')
        if not re.match(r'^\d{10}$', contact):
            return jsonify({'error': 'Contact must be exactly 10 digits'}), 400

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
                paymentMethod, monthlyCharges, totalCharges, date
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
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
            data['date']
        ))
        new_id = cursor.lastrowid
        conn.commit()
        conn.close()
        return jsonify({'message': 'Customer added successfully', 'id': new_id}), 201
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

        # Contact validation (exactly 10 digits)
        contact = data.get('contact', '')
        if not re.match(r'^\d{10}$', contact):
            return jsonify({'error': 'Contact must be exactly 10 digits'}), 400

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
                monthlyCharges=?, totalCharges=?, date=?, updated_at=CURRENT_TIMESTAMP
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
            data['date'], customer_id
        ))
        conn.commit()
        conn.close()
        return jsonify({'message': 'Customer updated successfully'}), 200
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

# ---------------------- Prediction Endpoints ----------------------
@app.route('/api/predict/churn', methods=['POST'])
def predict_churn():
    try:
        data = request.get_json()
        customer_id = data.get('customerId')
        
        if not customer_id:
            return jsonify({'error': 'customerId is required'}), 400
        
        # Fetch customer data from database
        conn = get_customer_db_connection()
        customer = conn.execute('SELECT * FROM customers WHERE customerId = ?', (customer_id,)).fetchone()
        
        if not customer:
            conn.close()
            return jsonify({'error': 'Customer not found'}), 404
        
        customer_data = dict(customer)
        
        # Run ML prediction
        if churn_model is not None and scaler is not None:
            churn_probability, feature_importance = calculate_churn_probability_ml(customer_data)
        else:
            churn_probability = calculate_churn_probability(customer_data)
            feature_importance = [
                {"factor": "Contract type", "impact": 0.3},
                {"factor": "Monthly charges", "impact": 0.25},
                {"factor": "Tenure", "impact": 0.2},
                {"factor": "Payment method", "impact": 0.15}
            ]
        
        # Calculate risk level and confidence
        risk_level = get_risk_level(churn_probability)
        confidence_score = round(0.85 + (0.1 * (1 - churn_probability)), 2)
        
        # Store prediction in database
        conn.execute('''
            INSERT INTO predictions (customerId, churn, confidence, riskLevel)
            VALUES (?, ?, ?, ?)
        ''', (customer_id, churn_probability, confidence_score, risk_level))
        conn.commit()
        conn.close()
        
        response = {
            "churn_probability": round(churn_probability, 3),
            "confidence_score": confidence_score,
            "risk_level": risk_level,
            "feature_importance": feature_importance
        }
        
        return jsonify(response), 200
    except Exception as e:
        logger.error(f"Error in churn prediction: {str(e)}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/predictions/recent', methods=['GET'])
def get_recent_predictions():
    try:
        limit = request.args.get('limit', 10, type=int)
        
        conn = get_customer_db_connection()
        predictions = conn.execute('''
            SELECT 
                p.id,
                p.customerId,
                c.customerName,
                p.churn,
                p.confidence,
                p.riskLevel,
                p.created_at
            FROM predictions p
            JOIN customers c ON p.customerId = c.customerId
            ORDER BY p.created_at DESC
            LIMIT ?
        ''', (limit,)).fetchall()
        conn.close()
        
        return jsonify([dict(p) for p in predictions]), 200
    except Exception as e:
        logger.error(f"Error fetching recent predictions: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@app.route('/api/predictions/<string:customer_id>', methods=['GET'])
def get_customer_prediction(customer_id):
    """Get the latest prediction for a specific customer"""
    try:
        conn = get_customer_db_connection()
        
        # Get the most recent prediction for this customer
        prediction = conn.execute('''
            SELECT 
                p.id,
                p.customerId,
                c.customerName,
                p.churn as churn_probability,
                p.confidence as confidence_score,
                p.riskLevel as risk_level,
                p.created_at
            FROM predictions p
            JOIN customers c ON p.customerId = c.customerId
            WHERE p.customerId = ?
            ORDER BY p.created_at DESC
            LIMIT 1
        ''', (customer_id,)).fetchone()
        
        if not prediction:
            conn.close()
            return jsonify({'error': 'No prediction found for this customer'}), 404
        
        result = dict(prediction)
        
        # Add feature importance based on customer data
        customer = conn.execute('SELECT * FROM customers WHERE customerId = ?', (customer_id,)).fetchone()
        conn.close()
        
        if customer:
            customer_data = dict(customer)
            
            # Generate feature importance
            feature_importance = []
            
            # Contract type
            if customer_data.get('contract') == 'Month-to-month':
                feature_importance.append({"factor": "Contract type (Month-to-month)", "impact": 0.3})
            
            # Monthly charges
            monthly = float(customer_data.get('monthlyCharges', 0))
            if monthly > 70:
                feature_importance.append({"factor": f"High monthly charges (${monthly:.2f})", "impact": 0.25})
            
            # Tenure
            tenure = int(customer_data.get('tenure', 0))
            if tenure < 12:
                feature_importance.append({"factor": f"Short tenure ({tenure} months)", "impact": 0.2})
            
            # Payment method
            if customer_data.get('paymentMethod') == 'Electronic check':
                feature_importance.append({"factor": "Payment method (Electronic check)", "impact": 0.15})
            
            # Add to result
            result['feature_importance'] = feature_importance
        
        return jsonify(result), 200
        
    except Exception as e:
        logger.error(f"Error fetching prediction for customer {customer_id}: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@app.route('/api/predictions/export-csv', methods=['GET'])
def export_predictions_csv():
    try:
        conn = get_customer_db_connection()
        
        # Get all predictions with customer details
        predictions = conn.execute('''
            SELECT 
                c.customerId,
                c.customerName,
                c.contact,
                c.gender,
                c.tenure,
                c.contract,
                c.monthlyCharges,
                c.totalCharges,
                c.internetService,
                c.paymentMethod,
                p.churn as churn_probability,
                p.confidence,
                p.riskLevel,
                p.created_at as prediction_date
            FROM predictions p
            JOIN customers c ON p.customerId = c.customerId
            ORDER BY p.created_at DESC
        ''').fetchall()
        
        conn.close()
        
        if not predictions:
            return jsonify({'error': 'No predictions found'}), 404
        
        # Create CSV content
        output = StringIO()
        writer = csv.writer(output)
        
        # Write headers
        writer.writerow([
            'Customer ID', 'Customer Name', 'Contact', 'Gender', 'Tenure (Months)',
            'Contract Type', 'Monthly Charges', 'Total Charges', 'Internet Service',
            'Payment Method', 'Churn Probability', 'Confidence Score', 'Risk Level', 
            'Prediction Date'
        ])
        
        # Write data rows
        for prediction in predictions:
            writer.writerow([
                prediction['customerId'],
                prediction['customerName'],
                prediction['contact'],
                prediction['gender'],
                prediction['tenure'],
                prediction['contract'],
                f"${prediction['monthlyCharges']:.2f}",
                f"${prediction['totalCharges']:.2f}",
                prediction['internetService'],
                prediction['paymentMethod'],
                f"{prediction['churn_probability']:.1%}",
                f"{prediction['confidence']:.1%}",
                prediction['riskLevel'],
                prediction['prediction_date']
            ])
        
        # Create response
        output.seek(0)
        csv_content = output.getvalue()
        output.close()
        
        # Generate filename with timestamp
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        filename = f"churn_predictions_report_{timestamp}.csv"
        
        return app.response_class(
            csv_content,
            mimetype='text/csv',
            headers={"Content-disposition": f"attachment; filename={filename}"}
        )
        
    except Exception as e:
        logger.error(f"Error exporting predictions CSV: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@app.route('/api/predictions/export-stats', methods=['GET'])
def get_export_stats():
    try:
        conn = get_customer_db_connection()
        
        stats = conn.execute('''
            SELECT 
                COUNT(*) as total_predictions,
                COUNT(CASE WHEN p.riskLevel = 'High' THEN 1 END) as high_risk_count,
                COUNT(CASE WHEN p.riskLevel = 'Medium' THEN 1 END) as medium_risk_count,
                COUNT(CASE WHEN p.riskLevel = 'Low' THEN 1 END) as low_risk_count,
                AVG(p.churn) as avg_churn_probability,
                MIN(p.created_at) as first_prediction,
                MAX(p.created_at) as last_prediction
            FROM predictions p
        ''').fetchone()
        
        conn.close()
        
        return jsonify(dict(stats)), 200
        
    except Exception as e:
        logger.error(f"Error fetching export stats: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

# ---------------------- Misc Endpoints ----------------------
@app.route('/api/health', methods=['GET'])
def health_check():
    model_status = "loaded" if churn_model is not None else "not_loaded"
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.now().isoformat(),
        'database': 'connected',
        'ml_model': model_status
    }), 200

@app.errorhandler(404)
def not_found(error):
    return jsonify({'error': 'Endpoint not found'}), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({'error': 'Internal server error'}), 500

# ---------------------- Run App ----------------------
if __name__ == '__main__':
    init_customer_database()
    load_ml_model()
    app.run(debug=True, host='0.0.0.0', port=5000)