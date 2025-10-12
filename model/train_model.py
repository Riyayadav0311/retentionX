# model/train_model.py

import pandas as pd
from sklearn import logger
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import accuracy_score, classification_report
import joblib
import sys
import os
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from sklearn.preprocessing import LabelEncoder

from utils.preprocess import clean_data


BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_PATH = r"C:\Users\vaishnavi gore\Documents\MP_Practical\main_churn_prediction\retentionX\dataset\telecom_churn.csv"

# Load data
df = pd.read_csv(DATA_PATH)
df = clean_data(df)

# Features & target
X = df.drop('Churn', axis=1)
y = df['Churn']

# Split
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# Scale numeric features
scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.transform(X_test)

# Model
model = RandomForestClassifier(n_estimators=100, random_state=42)
model.fit(X_train_scaled, y_train)

# Add these functions after your existing calculate_churn_probability function:

def preprocess_customer_data(customer_data):
    """Preprocess customer data to match training format"""
    try:
        # Create a DataFrame with the customer data
        df = pd.DataFrame([customer_data])
        
        # Map database fields to model features (adjust based on your training data)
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
                # Set default values for missing fields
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
        
        # Handle categorical encoding
        categorical_columns = ['gender', 'Partner', 'Dependents', 'PhoneService', 'MultipleLines',
                             'InternetService', 'OnlineSecurity', 'OnlineBackup', 'DeviceProtection',
                             'TechSupport', 'StreamingTV', 'StreamingMovies', 'Contract', 
                             'PaperlessBilling', 'PaymentMethod']
        
        # Simple label encoding (you might need to adjust this based on your training preprocessing)
        for col in categorical_columns:
            if col in features.columns:
                le = LabelEncoder()
                # Handle common categories
                if col == 'gender':
                    features[col] = features[col].map({'Male': 1, 'Female': 0}).fillna(0)
                elif col in ['Partner', 'Dependents', 'PhoneService', 'PaperlessBilling']:
                    features[col] = features[col].map({'Yes': 1, 'No': 0}).fillna(0)
                elif col == 'InternetService':
                    features[col] = features[col].map({'DSL': 0, 'Fiber optic': 1, 'No': 2}).fillna(2)
                elif col == 'Contract':
                    features[col] = features[col].map({'Month-to-month': 0, 'One year': 1, 'Two year': 2}).fillna(0)
                else:
                    # For other categorical variables, use a simple encoding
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
        raise


# Evaluate
y_pred = model.predict(X_test_scaled)
print("Accuracy:", accuracy_score(y_test, y_pred))
print(classification_report(y_test, y_pred))

# Save model and scaler
joblib.dump(model, 'churn_model.pkl')
joblib.dump(scaler, 'scaler.pkl')
