# MyCareerPilot ML Service

This directory contains the Machine Learning service for career recommendations.

## Setup

1. **Create virtual environment:**
```bash
python -m venv venv
```

2. **Activate virtual environment:**
```bash
# Windows
venv\Scripts\activate

# Linux/Mac
source venv/bin/activate
```

3. **Install dependencies:**
```bash
pip install -r requirements.txt
```

4. **Train the model:**
```bash
python train_model.py
```

This will create a `models/` directory with:
- `career_model.pkl` - Trained Random Forest model
- `skill_encoder.pkl` - Skill encoder for feature transformation
- `feature_names.pkl` - Feature names for consistency

## Running the API

```bash
uvicorn api:app --reload --port 8001
```

The API will be available at `http://localhost:8001`

## API Endpoints

### Health Check
```
GET /
GET /health
```

### Predict Careers
```
POST /predict
```

Request body:
```json
{
  "skills": ["Python", "TensorFlow", "Docker", "AWS"],
  "experience_years": 5,
  "education_level": 2
}
```

Response:
```json
{
  "success": true,
  "predictions": [
    {
      "career": "Machine Learning Engineer",
      "match_percentage": 85.5,
      "confidence": 0.855,
      "why_this_career": "You have 8 out of 12 required skills...",
      "ai_risk": "Low",
      "market_trend": "Growing",
      "required_skills": [...],
      "missing_skills": [...]
    }
  ]
}
```

### Get All Careers
```
GET /careers
```

### Get Career Details
```
GET /career/{career_name}
```

## Model Details

- **Algorithm**: Random Forest Classifier
- **Features**: Skills (multi-label binary), experience years, education level
- **Output**: Top 3 career predictions with probabilities
- **Training Data**: Synthetic data based on career-skills mapping (replace with real CSV in production)

## Integration with Next.js

The Next.js app will call this API from server actions to get career predictions after resume parsing.
