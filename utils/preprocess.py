# utils/preprocess.py

import pandas as pd
from sklearn.preprocessing import LabelEncoder

def clean_data(df):
    # Replace blanks with NaN and drop them
    df['TotalCharges'] = pd.to_numeric(df['TotalCharges'], errors='coerce')
    df.dropna(inplace=True)

    # Drop customerID (not useful for model)
    df = df.drop('customerID', axis=1)

    # Encode target variable
    df['Churn'] = df['Churn'].map({'Yes': 1, 'No': 0})

    # Convert categorical columns
    for col in df.select_dtypes(include='object').columns:
        df[col] = LabelEncoder().fit_transform(df[col])

    return df
