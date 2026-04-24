"""
Train AI Risk Prediction Model

This script trains a Random Forest Regressor to predict AI automation risk
as a percentage (0-100%) based on the AI_Impact_on_Jobs_2030 dataset.
"""

import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import mean_squared_error, r2_score, mean_absolute_error
import joblib
import os

# Paths
DATA_PATH = "AI_Impact_on_Jobs_2030.csv"
MODEL_DIR = "models"
AI_RISK_MODEL_PATH = os.path.join(MODEL_DIR, "ai_risk_model.pkl")
JOB_ENCODER_PATH = os.path.join(MODEL_DIR, "job_title_encoder.pkl")
EDUCATION_ENCODER_PATH = os.path.join(MODEL_DIR, "education_encoder.pkl")

def load_and_prepare_data():
    """Load and prepare the AI Impact dataset"""
    print("📊 Loading AI Impact on Jobs 2030 dataset...")
    df = pd.read_csv(DATA_PATH)
    
    print(f"Dataset shape: {df.shape}")
    print(f"Columns: {df.columns.tolist()}")
    
    # Check for missing values
    print(f"\nMissing values:\n{df.isnull().sum()}")
    
    return df

def engineer_features(df):
    """Engineer features for the model"""
    print("\n🔧 Engineering features...")
    
    # Encode categorical variables
    job_encoder = LabelEncoder()
    education_encoder = LabelEncoder()
    
    df['Job_Title_Encoded'] = job_encoder.fit_transform(df['Job_Title'])
    df['Education_Encoded'] = education_encoder.fit_transform(df['Education_Level'])
    
    # Select features
    feature_columns = [
        'Job_Title_Encoded',
        'Average_Salary',
        'Years_Experience',
        'Education_Encoded',
        'AI_Exposure_Index',
        'Tech_Growth_Factor',
        'Skill_1', 'Skill_2', 'Skill_3', 'Skill_4', 'Skill_5',
        'Skill_6', 'Skill_7', 'Skill_8', 'Skill_9', 'Skill_10'
    ]
    
    X = df[feature_columns]
    
    # Target: Convert Automation_Probability_2030 to percentage (0-100)
    y = df['Automation_Probability_2030'] * 100
    
    print(f"Features shape: {X.shape}")
    print(f"Target range: {y.min():.2f}% - {y.max():.2f}%")
    print(f"Target mean: {y.mean():.2f}%")
    
    return X, y, job_encoder, education_encoder, feature_columns

def train_model(X, y):
    """Train Random Forest Regressor"""
    print("\n🤖 Training Random Forest Regressor...")
    
    # Split data
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )
    
    print(f"Training set: {X_train.shape}")
    print(f"Test set: {X_test.shape}")
    
    # Train model
    model = RandomForestRegressor(
        n_estimators=100,
        max_depth=20,
        min_samples_split=5,
        min_samples_leaf=2,
        random_state=42,
        n_jobs=-1
    )
    
    model.fit(X_train, y_train)
    
    # Evaluate
    train_pred = model.predict(X_train)
    test_pred = model.predict(X_test)
    
    print("\n📈 Model Performance:")
    print(f"Training R² Score: {r2_score(y_train, train_pred):.4f}")
    print(f"Test R² Score: {r2_score(y_test, test_pred):.4f}")
    print(f"Test MAE: {mean_absolute_error(y_test, test_pred):.2f}%")
    print(f"Test RMSE: {np.sqrt(mean_squared_error(y_test, test_pred)):.2f}%")
    
    # Feature importance
    feature_importance = pd.DataFrame({
        'feature': X.columns,
        'importance': model.feature_importances_
    }).sort_values('importance', ascending=False)
    
    print("\n🎯 Top 10 Most Important Features:")
    print(feature_importance.head(10).to_string(index=False))
    
    return model

def save_model(model, job_encoder, education_encoder):
    """Save trained model and encoders"""
    print("\n💾 Saving model and encoders...")
    
    # Create models directory if it doesn't exist
    os.makedirs(MODEL_DIR, exist_ok=True)
    
    # Save model
    joblib.dump(model, AI_RISK_MODEL_PATH)
    print(f"✅ Model saved to {AI_RISK_MODEL_PATH}")
    
    # Save encoders
    joblib.dump(job_encoder, JOB_ENCODER_PATH)
    print(f"✅ Job encoder saved to {JOB_ENCODER_PATH}")
    
    joblib.dump(education_encoder, EDUCATION_ENCODER_PATH)
    print(f"✅ Education encoder saved to {EDUCATION_ENCODER_PATH}")

def main():
    """Main training pipeline"""
    print("=" * 60)
    print("AI RISK PREDICTION MODEL TRAINING")
    print("=" * 60)
    
    # Load data
    df = load_and_prepare_data()
    
    # Engineer features
    X, y, job_encoder, education_encoder, feature_columns = engineer_features(df)
    
    # Train model
    model = train_model(X, y)
    
    # Save model
    save_model(model, job_encoder, education_encoder)
    
    print("\n" + "=" * 60)
    print("✨ Training completed successfully!")
    print("=" * 60)

if __name__ == "__main__":
    main()
