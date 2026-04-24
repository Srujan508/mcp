"""
FastAPI server for ML career recommendation inference

Run with: uvicorn api:app --reload --port 8001
"""

from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Any
import joblib
import pandas as pd
import numpy as np
import json
import os
from PyPDF2 import PdfReader
import io
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Configure Groq API (replacing Gemini)
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
if GROQ_API_KEY:
    print("✅ Groq API configured successfully")
else:
    print("⚠️  GROQ_API_KEY not found in .env file")

app = FastAPI(title="MyCareerPilot ML API", version="1.0.0")

# Enable CORS for Next.js app
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load model and encoders
MODEL_PATH = "models/career_model.pkl"
ENCODER_PATH = "models/skill_encoder.pkl"
FEATURES_PATH = "models/feature_names.pkl"
CAREER_DATA_PATH = "career_skills_mapping.json"

# AI Risk Model paths
AI_RISK_MODEL_PATH = "models/ai_risk_model.pkl"
JOB_ENCODER_PATH = "models/job_title_encoder.pkl"
EDUCATION_ENCODER_PATH = "models/education_encoder.pkl"

# Global variables for loaded models
model = None
skill_encoder = None
feature_names = None
career_data = None
ai_risk_model = None
job_encoder = None
education_encoder = None

@app.on_event("startup")
async def load_models():
    """Load ML models and data on startup"""
    global model, skill_encoder, feature_names, career_data
    global ai_risk_model, job_encoder, education_encoder
    
    try:
        if not os.path.exists(MODEL_PATH):
            print("⚠️  Model not found. Please run train_model.py first!")
            return
        
        model = joblib.load(MODEL_PATH)
        skill_encoder = joblib.load(ENCODER_PATH)
        feature_names = joblib.load(FEATURES_PATH)
        
        with open(CAREER_DATA_PATH, 'r') as f:
            career_data = json.load(f)
        
        # Load AI risk model
        if os.path.exists(AI_RISK_MODEL_PATH):
            ai_risk_model = joblib.load(AI_RISK_MODEL_PATH)
            job_encoder = joblib.load(JOB_ENCODER_PATH)
            education_encoder = joblib.load(EDUCATION_ENCODER_PATH)
            print("✅ AI Risk model loaded successfully")
        else:
            print("⚠️  AI Risk model not found. Run train_ai_risk_model.py")
        
        print("✅ Career recommendation models loaded successfully")
    except Exception as e:
        print(f"❌ Error loading models: {e}")

class ResumeData(BaseModel):
    skills: List[str]
    experience_years: int
    education_level: int  # 0=None, 1=Bachelor, 2=Master, 3=PhD

class CareerPrediction(BaseModel):
    career: str
    match_percentage: float
    confidence: float
    why_this_career: str
    ai_risk: float  # Changed from str to float (percentage)
    market_trend: str
    required_skills: List[str]
    missing_skills: List[str]
    trend_data: List[Dict[str, Any]] = []  # 6-month trend data for chart

class PredictionResponse(BaseModel):
    success: bool
    predictions: List[CareerPrediction]
    message: str = ""

class PathResource(BaseModel):
    title: str
    url: str
    type: str  # "Free" or "Paid"

class LearningPhase(BaseModel):
    phase_title: str
    description: str
    time_estimate: str
    skills_covered: List[str]
    resources: List[PathResource]

class LearningPathResponse(BaseModel):
    success: bool
    path: List[LearningPhase]
    summary: str

class DreamCareerRequest(BaseModel):
    career_name: str
    user_skills: List[str]
    experience_years: int
    education_level: int

class InterviewChatRequest(BaseModel):
    messages: List[Dict[str, str]]
    target_role: str
    resume_context: str = ""

class InterviewFeedbackRequest(BaseModel):
    messages: List[Dict[str, str]]
    target_role: str

class InterviewFeedbackResponse(BaseModel):
    success: bool
    scores: Dict[str, int]  # score out of 100
    feedback_points: List[Dict[str, str]] # {title, content}
    summary: str

class CareerMapNode(BaseModel):
    id: str
    x: int
    y: int
    label: str
    type: str  # 'tech' or 'mgmt'
    salary: str
    demand: str
    skills: List[str]

class CareerMapEdge(BaseModel):
    from_node: str
    to_node: str
    color: str
    dashed: bool = False

class CareerMapResponse(BaseModel):
    success: bool
    nodes: List[CareerMapNode]
    edges: List[CareerMapEdge]
    summary: str

class CareerMapRequest(BaseModel):
    target_role: str
    current_level: str = "Junior"


@app.get("/")
async def root():
    """Health check endpoint"""
    return {
        "service": "MyCareerPilot ML API",
        "status": "running",
        "model_loaded": model is not None
    }

@app.get("/careers")
async def get_careers():
    """Get list of all available careers"""
    try:
        careers_dict = career_data.get('careers', {})
        career_list = sorted(list(careers_dict.keys()))
        return {
            "success": True,
            "careers": career_list,
            "count": len(career_list)
        }
    except Exception as e:
        print(f"Error getting careers: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to get careers: {str(e)}")


@app.get("/health")
async def health_check():
    """Detailed health check"""
    return {
        "status": "healthy" if model is not None else "model_not_loaded",
        "model_loaded": model is not None,
        "encoder_loaded": skill_encoder is not None,
        "career_data_loaded": career_data is not None,
        "ai_risk_model_loaded": ai_risk_model is not None
    }

def predict_ai_risk(career_name: str, avg_salary: float = 75000, years_exp: int = 5, education: str = "Bachelor's") -> float:
    """
    Predict AI automation risk percentage for a career
    
    Args:
        career_name: Name of the career
        avg_salary: Average salary for the career
        years_exp: Years of experience
        education: Education level
    
    Returns:
        AI risk percentage (0-100)
    """
    if ai_risk_model is None or job_encoder is None:
        # Fallback to static mapping if model not loaded
        risk_mapping = {"Low": 15.0, "Medium": 50.0, "High": 85.0}
        career_info = career_data['careers'].get(career_name, {})
        static_risk = career_info.get('ai_risk', 'Medium')
        return risk_mapping.get(static_risk, 50.0)
    
    try:
        # Check if career is in encoder
        if career_name not in job_encoder.classes_:
            # Use average risk for unknown careers
            return 50.0
        
        # Encode job title
        job_encoded = job_encoder.transform([career_name])[0]
        
        # Encode education
        if education not in education_encoder.classes_:
            education = "Bachelor's"  # Default
        edu_encoded = education_encoder.transform([education])[0]
        
        # Create feature vector (matching training features)
        # Features: Job_Title_Encoded, Average_Salary, Years_Experience, Education_Encoded,
        #           AI_Exposure_Index, Tech_Growth_Factor, Skill_1-10
        features = np.array([[
            job_encoded,
            avg_salary,
            years_exp,
            edu_encoded,
            0.5,  # AI_Exposure_Index (default)
            1.0,  # Tech_Growth_Factor (default)
            0.5, 0.5, 0.5, 0.5, 0.5,  # Skill_1-5 (defaults)
            0.5, 0.5, 0.5, 0.5, 0.5   # Skill_6-10 (defaults)
        ]])
        
        # Predict
        risk_percentage = ai_risk_model.predict(features)[0]
        
        # Ensure it's in valid range
        risk_percentage = max(0.0, min(100.0, risk_percentage))
        
        return round(risk_percentage, 1)
    
    except Exception as e:
        print(f"Error predicting AI risk for {career_name}: {e}")
        return 50.0  # Default to medium risk

def generate_market_trend_data(career_name: str, market_trend: str) -> List[Dict[str, any]]:
    """
    Generate synthetic 6-month market trend data for visualization
    
    Args:
        career_name: Name of the career
        market_trend: Market trend status (Growing/Stable/Declining)
    
    Returns:
        List of dictionaries with month and demand index
    """
    import random
    from datetime import datetime, timedelta
    
    # Generate last 6 months
    months = []
    current = datetime.now()
    for i in range(6, 0, -1):
        month = current - timedelta(days=30*i)
        months.append(month.strftime("%b %Y"))
    
    # Generate trend based on market trend status
    if market_trend == "Growing":
        # Upward trend with some variation
        base = 60
        trend_data = [base + i*6 + random.randint(-4, 4) for i in range(6)]
    elif market_trend == "Declining":
        # Downward trend with some variation
        base = 85
        trend_data = [base - i*5 + random.randint(-3, 3) for i in range(6)]
    else:  # Stable
        # Relatively flat with small variations
        base = 70
        trend_data = [base + random.randint(-6, 6) for _ in range(6)]
    
    # Ensure values stay within reasonable bounds (0-100)
    trend_data = [max(20, min(100, val)) for val in trend_data]
    
    return [{"month": m, "demand": d} for m, d in zip(months, trend_data)]


def generate_career_explanation(
    career_name: str,
    match_percentage: float,
    matching_skills: List[str],
    missing_skills: List[str],
    experience_years: int,
    education_level: str,
    ai_risk: float,
    market_trend: str
) -> str:
    """
    Generate personalized career explanation using Gemini API
    
    Args:
        career_name: Name of the career
        match_percentage: ML model match score
        matching_skills: Skills that match the career
        missing_skills: Skills needed for the career
        experience_years: Years of experience
        education_level: Education level
        ai_risk: AI automation risk percentage
        market_trend: Market trend (Growing/Stable/Declining)
    
    Returns:
        Personalized explanation string
    """
    # Fallback template function
    def template_explanation():
        skill_match_pct = (len(matching_skills) / (len(matching_skills) + len(missing_skills)) * 100) if (matching_skills or missing_skills) else 0
        explanation = f"You have {len(matching_skills)} matching skills ({skill_match_pct:.0f}% match). "
        
        if matching_skills:
            top_matches = matching_skills[:3]
            explanation += f"Strong matches: {', '.join(top_matches)}. "
        
        if experience_years >= 5:
            explanation += f"Your {experience_years} years of experience aligns well with this role."
        elif experience_years >= 3:
            explanation += "Your experience level is suitable for mid-level positions in this career."
        else:
            explanation += "This is a great entry-level career path for your skill set."
        
        return explanation
    
    # Try to use Groq API
    if not GROQ_API_KEY:
        return template_explanation()
    
    try:
        # Create diverse prompts with different angles for each career
        import random
        
        # Different prompt styles that focus on different aspects
        prompt_styles = [
            # Style 1: Market-focused
            f"""You're a career advisor. {career_name} is {market_trend.lower()} right now. Explain why this candidate with {experience_years} years of experience and skills in {', '.join(matching_skills[:3]) if matching_skills else 'their background'} should consider this path. Be conversational and mention what skills like {missing_skills[0] if missing_skills else 'advanced techniques'} they could add. 2-3 sentences max.""",
            
            # Style 2: Skills-first
            f"""Talk to this candidate about {career_name}. They have {', '.join(matching_skills[:4]) if matching_skills else 'relevant experience'}. Why does this make them a good fit? What's the opportunity here? Keep it natural and friendly, 2-3 sentences.""",
            
            # Style 3: Experience-focused
            f"""This candidate has {experience_years} years under their belt. Explain why {career_name} makes sense for someone at their level, especially with their {education_level} education and {match_percentage:.0f}% match. Be encouraging and specific. 2-3 sentences.""",
            
            # Style 4: Opportunity-focused
            f"""Why should someone pursue {career_name}? This person has {', '.join(matching_skills[:3]) if matching_skills else 'solid skills'} and {experience_years} years of experience. What's the opportunity? What should they learn next? Make it compelling and natural. 2-3 sentences.""",
            
            # Style 5: Direct and personal
            f"""You're talking to someone interested in {career_name}. They've got {', '.join(matching_skills[:2]) if matching_skills else 'the basics'} down. Tell them why this career suits them and what they should focus on next. Be direct and friendly. 2-3 sentences.""",
            
            # Style 6: Story-like
            f"""Imagine you're advising someone about {career_name}. They bring {experience_years} years of experience and skills like {', '.join(matching_skills[:3]) if matching_skills else 'their background'}. Paint a picture of why this fits them and where they could grow. Natural tone, 2-3 sentences.""",
        ]
        
        # Randomly pick a prompt style for variety
        prompt = random.choice(prompt_styles)
        
        # Call Groq API (much faster and more reliable than Gemini)
        import requests
        
        url = "https://api.groq.com/openai/v1/chat/completions"
        headers = {
            "Authorization": f"Bearer {GROQ_API_KEY}",
            "Content-Type": "application/json"
        }
        payload = {
            "model": "llama-3.3-70b-versatile",  # Fast and high quality
            "messages": [
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            "temperature": 0.7,
            "max_tokens": 150
        }
        
        response = requests.post(url, json=payload, headers=headers, timeout=10)
        response.raise_for_status()
        
        result = response.json()
        if result.get('choices') and len(result['choices']) > 0:
            text = result['choices'][0]['message']['content']
            print(f"✅ Generated LLM explanation for {career_name}")
            return text.strip()
        else:
            print(f"⚠️  Groq API returned empty response for {career_name}")
            return template_explanation()
    
    except Exception as e:
        print(f"❌ Error generating LLM explanation for {career_name}: {str(e)}")
        print(f"   Error type: {type(e).__name__}")
        if hasattr(e, 'response'):
            print(f"   Response status: {e.response.status_code if hasattr(e.response, 'status_code') else 'N/A'}")
            print(f"   Response body: {e.response.text[:200] if hasattr(e.response, 'text') else 'N/A'}")
        return template_explanation()


@app.post("/predict", response_model=PredictionResponse)
async def predict_career(resume: ResumeData):
    """
    Predict top 3 career recommendations based on resume data
    """
    if model is None:
        raise HTTPException(
            status_code=503,
            detail="Model not loaded. Please run train_model.py first."
        )
    
    try:
        # Encode skills
        skills_encoded = skill_encoder.transform([resume.skills])
        # Convert all column names to strings to avoid sklearn errors
        column_names = [str(col) for col in skill_encoder.classes_]
        features_df = pd.DataFrame(skills_encoded, columns=column_names)
        
        # Add other features
        features_df['experience_years'] = resume.experience_years
        features_df['education_level'] = resume.education_level
        
        # Ensure all features are present (convert feature_names to strings too)
        feature_names_str = [str(col) for col in feature_names]
        for col in feature_names_str:
            if col not in features_df.columns:
                features_df[col] = 0
        
        # Reorder columns to match training
        features_df = features_df[feature_names_str]
        
        # Predict probabilities
        probabilities = model.predict_proba(features_df)[0]
        
        # Get top 3 predictions
        top_3_indices = np.argsort(probabilities)[-3:][::-1]
        
        predictions = []
        for idx in top_3_indices:
            career_name = model.classes_[idx]
            probability = float(probabilities[idx])
            
            # Get career metadata
            career_info = career_data['careers'].get(career_name, {})
            required_skills = career_info.get('required_skills', [])
            
            # Calculate missing skills
            resume_skills_set = set(resume.skills)
            required_skills_set = set(required_skills)
            missing_skills = list(required_skills_set - resume_skills_set)
            matching_skills = list(required_skills_set & resume_skills_set)
            
            # Predict AI risk percentage
            education_map = {0: "High School", 1: "Bachelor's", 2: "Master's", 3: "PhD"}
            education_str = education_map.get(resume.education_level, "Bachelor's")
            ai_risk_percentage = predict_ai_risk(
                career_name=career_name,
                years_exp=resume.experience_years,
                education=education_str
            )
            
            # Generate personalized explanation using LLM
            why_explanation = generate_career_explanation(
                career_name=career_name,
                match_percentage=probability * 100,
                matching_skills=matching_skills,
                missing_skills=missing_skills,
                experience_years=resume.experience_years,
                education_level=education_str,
                ai_risk=ai_risk_percentage,
                market_trend=career_info.get('market_trend', 'Stable')
            )
            
            # Generate market trend data for visualization
            trend_data = generate_market_trend_data(
                career_name=career_name,
                market_trend=career_info.get('market_trend', 'Stable')
            )
            
            predictions.append(CareerPrediction(
                career=career_name,
                match_percentage=round(probability * 100, 1),
                confidence=round(probability, 3),
                why_this_career=why_explanation,
                ai_risk=round(ai_risk_percentage, 1),  # Now returns percentage
                market_trend=career_info.get('market_trend', 'Stable'),
                required_skills=required_skills,
                missing_skills=missing_skills,
                trend_data=trend_data  # Add trend data for chart
            ))
        
        return PredictionResponse(
            success=True,
            predictions=predictions,
            message=f"Generated {len(predictions)} career recommendations"
        )
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction error: {str(e)}")

@app.get("/careers")
async def get_all_careers():
    """Get list of all available careers"""
    if career_data is None:
        raise HTTPException(status_code=503, detail="Career data not loaded")
    
    return {
        "careers": list(career_data['careers'].keys()),
        "total": len(career_data['careers'])
    }

@app.get("/career/{career_name}")
async def get_career_details(career_name: str):
    """Get details for a specific career"""
    if career_data is None:
        raise HTTPException(status_code=503, detail="Career data not loaded")
    
    career_info = career_data['careers'].get(career_name)
    if not career_info:
        raise HTTPException(status_code=404, detail=f"Career '{career_name}' not found")
    
    return {
        "career": career_name,
        **career_info
    }

@app.post("/parse-pdf")
async def parse_pdf_endpoint(file: UploadFile = File(...)):
    """
    Extract text from uploaded PDF file using PyPDF2
    """
    try:
        # Validate file type
        if not file.filename.lower().endswith('.pdf'):
            raise HTTPException(status_code=400, detail="Only PDF files are supported")
        
        # Read file content
        content = await file.read()
        
        # Parse PDF
        pdf_reader = PdfReader(io.BytesIO(content))
        
        # Extract text from all pages
        text = ""
        for page in pdf_reader.pages:
            text += page.extract_text() + "\n"
        
        if not text or len(text.strip()) < 50:
            raise HTTPException(
                status_code=400,
                detail="Could not extract sufficient text from PDF. Please ensure it's a text-based PDF."
            )
        
        return {
            "success": True,
            "text": text,
            "pages": len(pdf_reader.pages),
            "length": len(text)
        }
    
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"PDF parsing error: {str(e)}"
        )

@app.post("/analyze-dream-career")
async def analyze_dream_career(request: DreamCareerRequest):
    """
    Analyze how user's skills match against a custom career input
    """
    try:
        career_name = request.career_name.strip()
        user_skills = request.user_skills
        experience_years = request.experience_years
        education_level = request.education_level
        
        # Map education level to string
        education_map = {0: "None", 1: "Bachelor's", 2: "Master's", 3: "PhD"}
        education_str = education_map.get(education_level, "Bachelor's")
        
        # Try to find career in database
        career_info = None
        careers_dict = career_data.get('careers', {})
        
        # Check if career exists in database
        if career_name in careers_dict:
            career_info = careers_dict[career_name]
            career_info['career'] = career_name  # Add career name to info
        else:
            # Try case-insensitive match
            for career_key, career_value in careers_dict.items():
                if career_key.lower() == career_name.lower():
                    career_info = career_value
                    career_info['career'] = career_key
                    break
        
        # If not found, create generic career info
        if not career_info:
            career_info = {
                'career': career_name,
                'required_skills': user_skills[:5],  # Use user's top skills as baseline
                'market_trend': 'Stable'
            }
        
        required_skills = career_info.get('required_skills', [])
        
        # Debug logging
        print(f"DEBUG - Career: {career_name}")
        print(f"DEBUG - User skills: {user_skills}")
        print(f"DEBUG - Required skills: {required_skills}")
        
        # Calculate matching and missing skills (case-insensitive)
        matching_skills = []
        for user_skill in user_skills:
            for req_skill in required_skills:
                if user_skill.lower().strip() == req_skill.lower().strip():
                    matching_skills.append(req_skill)
                    break
        
        missing_skills = []
        for req_skill in required_skills:
            if not any(user_skill.lower().strip() == req_skill.lower().strip() for user_skill in user_skills):
                missing_skills.append(req_skill)
        
        print(f"DEBUG - Matching skills: {matching_skills}")
        print(f"DEBUG - Missing skills: {missing_skills}")
        
        # Calculate match percentage
        if required_skills:
            match_percentage = (len(matching_skills) / len(required_skills)) * 100
        else:
            match_percentage = 75.0  # Default moderate match
        
        # Get AI risk prediction
        ai_risk_percentage = predict_ai_risk(
            career_name=career_name,
            years_exp=experience_years,
            education=education_str
        )
        
        # Get market trend
        market_trend = career_info.get('market_trend', 'Stable')
        
        # Generate AI explanation
        why_explanation = generate_career_explanation(
            career_name=career_name,
            match_percentage=match_percentage,
            matching_skills=matching_skills,
            missing_skills=missing_skills,
            experience_years=experience_years,
            education_level=education_str,
            ai_risk=ai_risk_percentage,
            market_trend=market_trend
        )
        
        # Generate trend data
        trend_data = generate_market_trend_data(
            career_name=career_name,
            market_trend=market_trend
        )
        
        return {
            "success": True,
            "prediction": {
                "career": career_name,
                "match_percentage": round(match_percentage, 1),
                "confidence": round(match_percentage / 100, 3),
                "why_this_career": why_explanation,
                "ai_risk": round(ai_risk_percentage, 1),
                "market_trend": market_trend,
                "required_skills": matching_skills,
                "missing_skills": missing_skills,
                "trend_data": trend_data
            }
        }
    
    except Exception as e:
        print(f"Error analyzing dream career: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to analyze career: {str(e)}")


class SkillGapRequest(BaseModel):
    user_skills: List[str]
    target_role: str
    target_role_skills: List[str] = []

def generate_skill_gap_summary(
    target_role: str,
    missing_skills: List[str],
    user_skills: List[str]
) -> str:
    """Generate personalized skill gap summary using Groq API"""
    if not GROQ_API_KEY:
        return f"To become a {target_role}, you need to acquire skills in {', '.join(missing_skills[:3])}."
    
    try:
        import requests
        import random
        
        prompt = f"""
        You are an expert career coach. The user wants to be a "{target_role}".
        
        They HAVE these skills: {', '.join(user_skills[:5]) if user_skills else 'None listed'}...
        They are MISSING these critical skills: {', '.join(missing_skills)}.
        
        Write a 3-4 sentence strategic summary of their skill gap.
        - Be encouraging but direct.
        - Mention the most high-impact missing skills first.
        - Suggest a logical learning order (e.g., "Start with X, then build into Y").
        - Do NOT use bullet points. Write a cohesive paragraph.
        """
        
        url = "https://api.groq.com/openai/v1/chat/completions"
        headers = {
            "Authorization": f"Bearer {GROQ_API_KEY}",
            "Content-Type": "application/json"
        }
        payload = {
            "model": "llama-3.3-70b-versatile",
            "messages": [{"role": "user", "content": prompt}],
            "temperature": 0.7,
            "max_tokens": 150
        }
        
        response = requests.post(url, json=payload, headers=headers, timeout=10)
        response.raise_for_status()
        result = response.json()
        
        if result.get('choices'):
            return result['choices'][0]['message']['content'].strip()
        return f"Focus on mastering {', '.join(missing_skills[:3])} to qualify for {target_role} roles."
        
    except Exception as e:
        print(f"Error generating skill gap summary: {e}")
        return f"To become a {target_role}, focus on: {', '.join(missing_skills[:5])}."

@app.post("/analyze-skill-gaps")
async def analyze_skill_gaps(request: SkillGapRequest):
    """Analyze skill gaps and generate AI summary"""
    try:
        target_role = request.target_role
        user_skills = request.user_skills
        
        # Determine missing skills
        if request.target_role_skills:
            required_skills = request.target_role_skills
        else:
            # Look up in DB
            career_info = None
            careers_dict = career_data.get('careers', {})
            
            # Try exact then case-insensitive match
            if target_role in careers_dict:
                career_info = careers_dict[target_role]
            else:
                for k, v in careers_dict.items():
                    if k.lower() == target_role.lower():
                        career_info = v
                        break
            
            required_skills = career_info.get('required_skills', []) if career_info else []
        
        # Calculate missing
        user_skills_set = set(s.lower() for s in user_skills)
        missing_skills = [s for s in required_skills if s.lower() not in user_skills_set]
        
        if not missing_skills:
            return {
                "success": True,
                "summary": f"You are fully qualified for {target_role}! You have all the core required skills."
            }
            
        # Generate summary
        summary = generate_skill_gap_summary(target_role, missing_skills, user_skills)
        
        return {
            "success": True,
            "summary": summary,
            "missing_count": len(missing_skills)
        }
        
    except Exception as e:
        print(f"Error in analyze-skill-gaps: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/generate-personalized-path", response_model=LearningPathResponse)
async def generate_personalized_path(request: SkillGapRequest):
    """Generate a step-by-step personalized learning path using AI"""
    if not GROQ_API_KEY:
        # Fallback basic path
        return {
            "success": True,
            "path": [{
                "phase_title": "Foundation",
                "description": "Getting started with core missing skills",
                "time_estimate": "4-6 Weeks",
                "skills_covered": request.target_role_skills[:3],
                "resources": [{"title": "General Documentation", "url": "https://docs.google.com", "type": "Free"}]
            }],
            "summary": "Basic path generated (AI Key missing)"
        }
    
    try:
        import requests
        
        prompt = f"""
        You are an elite technical career architect. Create a high-fidelity, chronological learning path for someone who wants to be a "{request.target_role}".
        
        USER SKILLS: {', '.join(request.user_skills)}
        MISSING SKILLS (FOCUS AREAS): {', '.join(request.target_role_skills if request.target_role_skills else ["Standard Role Skills"])}
        
        Create a path with exactly 3-4 phases (Foundation, Intermediate, Advanced, etc.).
        For each phase, provide:
        - phase_title: A professional name
        - description: Clear goal of the phase
        - time_estimate: Weeks or months (e.g. "3 Weeks")
        - skills_covered: List of specific skills from the focus areas
        - resources: Exactly 2-3 high-quality resources, mix of "Free" (Docs/YouTube) and "Paid" (Courses/Certs). Use REAL URLs where possible or placeholders for well-known platforms.
        
        RETURN ONLY VALID JSON in this structure:
        {{
            "path": [
                {{
                    "phase_title": "...",
                    "description": "...",
                    "time_estimate": "...",
                    "skills_covered": ["...", "..."],
                    "resources": [{{"title": "...", "url": "...", "type": "Free/Paid"}}]
                }}
            ],
            "summary": "Short 2-sentence encouraging intro"
        }}
        """
        
        url = "https://api.groq.com/openai/v1/chat/completions"
        headers = {
            "Authorization": f"Bearer {GROQ_API_KEY}",
            "Content-Type": "application/json"
        }
        payload = {
            "model": "llama-3.3-70b-versatile",
            "messages": [
                {"role": "system", "content": "You are a specialized JSON-only output technical advisor."},
                {"role": "user", "content": prompt}
            ],
            "temperature": 0.5,
            "response_format": { "type": "json_object" }
        }
        
        response = requests.post(url, json=payload, headers=headers, timeout=20)
        response.raise_for_status()
        result_json = response.json()
        
        # Parse the nested content if Llama returns it as a string or directly as JSON
        content = result_json['choices'][0]['message']['content']
        if isinstance(content, str):
            data = json.loads(content)
        else:
            data = content
            
        return {
            "success": True,
            "path": data.get("path", []),
            "summary": data.get("summary", "Your personalized path is ready.")
        }
        
    except Exception as e:
        print(f"Error in generate-personalized-path: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/interview/transcribe")
async def transcribe_audio(file: UploadFile = File(...)):
    """Transcribe audio chunks using Groq Whisper"""
    if not GROQ_API_KEY:
        return {"success": False, "text": "API Key missing"}
        
    try:
        import requests
        
        # Read file content
        content = await file.read()
        
        url = "https://api.groq.com/openai/v1/audio/transcriptions"
        headers = {
            "Authorization": f"Bearer {GROQ_API_KEY}"
        }
        
        files = {
            "file": (file.filename, content, "audio/wav"),
            "model": (None, "whisper-large-v3"),
            "language": (None, "en"),
            "response_format": (None, "json")
        }
        
        response = requests.post(url, headers=headers, files=files, timeout=30)
        response.raise_for_status()
        
        return {
            "success": True,
            "text": response.json().get("text", "")
        }
    except Exception as e:
        print(f"Transcription error: {e}")
        return {"success": False, "error": str(e)}

@app.post("/interview/chat")
async def interview_chat(request: InterviewChatRequest):
    """Handle the AI conversation during the interview"""
    if not GROQ_API_KEY:
        return {"success": False, "text": "I'm sorry, I'm offline right now."}
        
    try:
        import requests
        
        system_prompt = f"""
        You are an elite expert technical interviewer for the position of {request.target_role}.
        You are conducting a live mock interview with a candidate.
        
        CONTEXT:
        Target Role: {request.target_role}
        Candidate Background: {request.resume_context[:1000] if request.resume_context else "No resume provided."}
        
        GUIDELINES:
        1. Be professional, slightly tough but encouraging.
        2. Ask ONE focused question at a time.
        3. Start with a brief intro if the conversation is starting (START).
        4. Progress through: Introduction -> Project/Experience -> Technical Depth -> Behavioral -> Conclusion.
        5. Keep responses concise (under 50 words) to maintain a fast pace.
        6. Reference their resume naturally if available.
        """
        
        messages = [{"role": "system", "content": system_prompt}] + request.messages
        
        url = "https://api.groq.com/openai/v1/chat/completions"
        headers = {
            "Authorization": f"Bearer {GROQ_API_KEY}",
            "Content-Type": "application/json"
        }
        payload = {
            "model": "llama-3.3-70b-versatile",
            "messages": messages,
            "temperature": 0.7,
            "max_tokens": 150
        }
        
        response = requests.post(url, json=payload, headers=headers, timeout=15)
        print(f"DEBUG: Groq API status: {response.status_code}")
        response.raise_for_status()
        
        result = response.json()
        ai_text = result['choices'][0]['message']['content']
        print(f"DEBUG: AI Response: {ai_text[:50]}...")
        return {
            "success": True,
            "text": ai_text
        }
    except Exception as e:
        print(f"DEBUG: Interview chat error: {e}")
        return {"success": False, "error": str(e)}

@app.post("/generate-career-map", response_model=CareerMapResponse)
async def generate_career_map(request: CareerMapRequest):
    """
    Generate a dynamic career metro map using AI.
    Returns nodes (stations) and edges (lines) connecting them in a graph-like structure.
    """
    if not GROQ_API_KEY:
        return {"success": False, "nodes": [], "edges": [], "summary": "API offline"}
        
    try:
        import requests
        
        prompt = f"""
        Generate a professional Career Architecture Map (subway map/graph style) for a {request.target_role}.
        
        VISUAL LAYOUT RULES:
        1. DO NOT place nodes in a straight line. This is a GRAPH, not a timeline.
        2. Use x coordinates from 100 to 1100 and y coordinates from 100 to 700.
        3. The core path (Technical) should have varied y-values to create a zig-zag or circuit-like look.
        4. The Management track MUST branch off from a mid-level or senior node.
        
        CAREER TRACK HIERARCHY FOR {request.target_role}:
        - If Technical: Follow depth-first growth (e.g., Junior -> Senior -> Architect/Principal).
        - If Management: Follow leadership-first growth (e.g., Senior -> Manager -> Director/VP).
        
        Example JSON structure to return:
        {{
            "nodes": [
                {{ "id": "j1", "x": 100, "y": 400, "label": "Junior...", "type": "tech", "salary": "$60k-$80k", "demand": "High", "skills": ["Skill A", "Skill B"] }}
            ],
            "edges": [
                {{ "from_node": "j1", "to_node": "m1", "color": "#0ea5e9", "dashed": false }}
            ],
            "summary": "AI strategic trajectory for {request.target_role} across Technical and Management paths."
        }}
        
        Colors: #0ea5e9 (Technical Line), #6366f1 (Management Line).
        Total nodes: 8-12. Make it look like a professional, non-linear network.
        """
        
        url = "https://api.groq.com/openai/v1/chat/completions"
        headers = {
            "Authorization": f"Bearer {GROQ_API_KEY}",
            "Content-Type": "application/json"
        }
        payload = {
            "model": "llama-3.3-70b-versatile",
            "messages": [{"role": "user", "content": prompt}],
            "temperature": 0.3,
            "response_format": { "type": "json_object" }
        }
        
        response = requests.post(url, json=payload, headers=headers, timeout=20)
        response.raise_for_status()
        
        data = response.json()['choices'][0]['message']['content']
        if isinstance(data, str):
            data = json.loads(data)
            
        return {
            "success": True,
            "nodes": data.get("nodes", []),
            "edges": data.get("edges", []),
            "summary": data.get("summary", "Personalized career map generated.")
        }
    except Exception as e:
        print(f"Career map error: {e}")
        return {"success": False, "nodes": [], "edges": [], "summary": f"Error: {e}"}

@app.post("/interview/feedback", response_model=InterviewFeedbackResponse)
async def interview_feedback(request: InterviewFeedbackRequest):
    """Generate a detailed performance report after the interview"""
    try:
        import requests
        
        transcript = "\n".join([f"{m['role']}: {m['content']}" for m in request.messages])
        
        prompt = f"""
        Analyze this mock interview transcript for the role of {request.target_role}.
        
        TRANSCRIPT:
        {transcript}
        
        Provide a detailed feedback report in JSON format.
        Return EXACTLY this structure:
        {{
            "scores": {{
                "Technical Depth": 0-100,
                "Communication": 0-100,
                "Confidence": 0-100,
                "Overall": 0-100
            }},
            "feedback_points": [
                {{"title": "Strength", "content": "..."}},
                {{"title": "Weakness", "content": "..."}},
                {{"title": "Star Project", "content": "..."}}
            ],
            "summary": "2-sentence executive summary."
        }}
        """
        
        url = "https://api.groq.com/openai/v1/chat/completions"
        headers = {
            "Authorization": f"Bearer {GROQ_API_KEY}",
            "Content-Type": "application/json"
        }
        payload = {
            "model": "llama-3.3-70b-versatile",
            "messages": [{"role": "user", "content": prompt}],
            "temperature": 0.3,
            "response_format": { "type": "json_object" }
        }
        
        response = requests.post(url, json=payload, headers=headers, timeout=20)
        response.raise_for_status()
        
        data = response.json()['choices'][0]['message']['content']
        if isinstance(data, str):
            data = json.loads(data)
            
        return {
            "success": True,
            "scores": data.get("scores", {}),
            "feedback_points": data.get("feedback_points", []),
            "summary": data.get("summary", "Analysis complete.")
        }
    except Exception as e:
        print(f"Feedback error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
