"""
ML Career Recommendation Model Training Script

This script trains a simple ML model for career recommendations based on resume features.
Since we don't have the actual CSV yet, this creates a synthetic training dataset
based on the career-skills mapping.
"""

import json
import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import MultiLabelBinarizer
from sklearn.metrics import classification_report, accuracy_score
import joblib
import os

# Load career-skills mapping
with open('career_skills_mapping.json', 'r') as f:
    career_data = json.load(f)

careers = career_data['careers']
all_skills = set()
for career_info in careers.values():
    all_skills.update(career_info['required_skills'])

all_skills = sorted(list(all_skills))
career_names = list(careers.keys())

print(f"Total careers: {len(career_names)}")
print(f"Total unique skills: {len(all_skills)}")

# Create synthetic training data
# In production, you would load this from your CSV file
def generate_synthetic_data(n_samples=1000):
    """Generate synthetic resume data for training"""
    data = []
    
    for _ in range(n_samples):
        # Randomly select a target career
        target_career = np.random.choice(career_names)
        required_skills = careers[target_career]['required_skills']
        
        # Simulate a resume with some of the required skills + random skills
        # 60-90% of required skills present
        n_required = len(required_skills)
        n_present = np.random.randint(int(n_required * 0.6), int(n_required * 0.9) + 1)
        present_skills = set(np.random.choice(required_skills, n_present, replace=False))
        
        # Add 0-5 random skills from other domains
        n_random = np.random.randint(0, 6)
        random_skills = set(np.random.choice(all_skills, n_random, replace=False))
        
        resume_skills = list(present_skills | random_skills)
        
        # Simulate experience years (1-15)
        experience_years = np.random.randint(1, 16)
        
        # Simulate education level (0=None, 1=Bachelor, 2=Master, 3=PhD)
        education_level = np.random.choice([1, 2, 3], p=[0.5, 0.4, 0.1])
        
        data.append({
            'skills': resume_skills,
            'experience_years': experience_years,
            'education_level': education_level,
            'target_career': target_career
        })
    
    return pd.DataFrame(data)

# Generate training data
print("\nGenerating synthetic training data...")
df = generate_synthetic_data(n_samples=2000)

# Create feature matrix
print("\nCreating feature matrix...")

# Binarize skills
mlb = MultiLabelBinarizer()
skills_encoded = mlb.fit_transform(df['skills'])
# Convert all column names to strings to avoid sklearn warnings
skill_columns = [str(skill) for skill in mlb.classes_]
skills_df = pd.DataFrame(skills_encoded, columns=skill_columns)

# Add other features
features_df = skills_df.copy()
features_df['experience_years'] = df['experience_years'].values
features_df['education_level'] = df['education_level'].values

# Target variable
y = df['target_career']

# Split data
X_train, X_test, y_train, y_test = train_test_split(
    features_df, y, test_size=0.2, random_state=42, stratify=y
)

print(f"\nTraining set size: {len(X_train)}")
print(f"Test set size: {len(X_test)}")

# Train Random Forest model
print("\nTraining Random Forest model...")
model = RandomForestClassifier(
    n_estimators=100,
    max_depth=20,
    min_samples_split=5,
    random_state=42,
    n_jobs=-1
)

model.fit(X_train, y_train)

# Evaluate
y_pred = model.predict(X_test)
accuracy = accuracy_score(y_test, y_pred)

print(f"\nModel Accuracy: {accuracy:.2%}")
print("\nTop 10 Feature Importances:")
feature_importance = pd.DataFrame({
    'feature': features_df.columns,
    'importance': model.feature_importances_
}).sort_values('importance', ascending=False)

print(feature_importance.head(10))

# Save model and encoders
print("\nSaving model and encoders...")
os.makedirs('models', exist_ok=True)

joblib.dump(model, 'models/career_model.pkl')
joblib.dump(mlb, 'models/skill_encoder.pkl')
joblib.dump(list(features_df.columns), 'models/feature_names.pkl')

print("\n✅ Model training complete!")
print("Saved files:")
print("  - models/career_model.pkl")
print("  - models/skill_encoder.pkl")
print("  - models/feature_names.pkl")

# Test prediction
print("\n--- Testing Prediction ---")
test_resume = {
    'skills': ['Python', 'TensorFlow', 'Machine Learning', 'Docker', 'AWS'],
    'experience_years': 5,
    'education_level': 2
}

# Encode test resume
test_skills_encoded = mlb.transform([test_resume['skills']])
test_features = pd.DataFrame(test_skills_encoded, columns=skill_columns)
test_features['experience_years'] = test_resume['experience_years']
test_features['education_level'] = test_resume['education_level']

# Ensure all features are present
for col in features_df.columns:
    if col not in test_features.columns:
        test_features[col] = 0

test_features = test_features[features_df.columns]

# Predict
probabilities = model.predict_proba(test_features)[0]
top_3_indices = np.argsort(probabilities)[-3:][::-1]
top_3_careers = [(model.classes_[i], probabilities[i]) for i in top_3_indices]

print(f"\nTest Resume Skills: {test_resume['skills']}")
print(f"Experience: {test_resume['experience_years']} years")
print(f"\nTop 3 Career Predictions:")
for i, (career, prob) in enumerate(top_3_careers, 1):
    print(f"  {i}. {career}: {prob:.1%}")
