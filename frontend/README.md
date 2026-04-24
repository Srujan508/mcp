# 🚀 MyCareerPilot

> **Your AI-powered career companion. Upload your resume, get personalized career recommendations, and accelerate your professional growth.**

MyCareerPilot is a Next.js-based career guidance platform that uses PDF resume analysis, rule-based ATS scoring, and Machine Learning to provide personalized career recommendations and learning roadmaps.

![MyCareerPilot Banner](https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=2000&auto=format&fit=crop)

---

## ✨ Core Features

### 📄 **Resume-Driven Analysis**
- **PDF Upload Only**: Upload your resume in PDF format (max 5MB)
- **Intelligent Parsing**: Automatically extracts skills, education, experience, and tools
- **ATS Scoring**: Rule-based scoring (no AI) with detailed breakdown

### 🎯 **Career Recommendations**
- **ML-Powered**: Random Forest model trained on career-skills mapping
- **Top 3 Matches**: Get your best career fits with match percentages
- **Explainable AI**: Understand why each career was recommended
- **Market Intelligence**: AI risk levels and market trends for each career

### 📊 **ATS Score Breakdown**
- **Skill Match (50%)**: How well your skills align with target career
- **Keyword Match (30%)**: Relevant keywords in experience and projects
- **Completeness (20%)**: Resume sections (education, skills, experience, tools)

### 🗺️ **Learning Roadmap**
- **Phased Learning**: Foundation → Intermediate → Advanced
- **Curated Resources**: YouTube tutorials, official docs, and free courses
- **Progress Tracking**: Mark skills as not started, learning, or completed

### 💬 **AI Coach**
- **Groq-Powered**: Uses Llama 3.3 for explanations (NOT for scoring)
- **Context-Aware**: Knows your resume, ATS score, and career recommendations
- **Explainable**: Explains career fits, skill gaps, and ATS scores

---

## 🛠️ Technology Stack

### Frontend
- **Framework**: [Next.js 16](https://nextjs.org/) (App Router)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Animations**: [Framer Motion](https://www.framer.com/motion/)
- **Icons**: [Lucide React](https://lucide.dev/)

### Backend
- **Database**: [Neon Postgres](https://neon.tech/) (Serverless)
- **ORM**: [Drizzle ORM](https://orm.drizzle.team/)
- **Auth**: [Auth.js v5](https://authjs.dev/) (NextAuth)
- **Auth**: [Auth.js v5](https://authjs.dev/) (NextAuth)
- **PDF Extraction**: Delegated to ML Service

### ML Service
- **Framework**: [FastAPI](https://fastapi.tiangolo.com/)
- **ML Library**: [scikit-learn](https://scikit-learn.org/)
- **Model**: Random Forest Classifier
- **Features**: Skills (multi-label binary), experience years, education level

### AI
- **Provider**: [Groq SDK](https://groq.com/)
- **Model**: Llama 3.3-70B
- **Usage**: Explanations only (NOT for scoring or predictions)

---

## 🚦 Getting Started

### Prerequisites
- Node.js 18+
- Python 3.8+
- A Neon Database account
- A Groq API key

### 1. Clone the Repository
```bash
git clone https://github.com/your-repo/mycareerpilot.git
cd mycareerpilot
```

### 2. Install Next.js Dependencies
```bash
cd frontend
npm install
```

### 3. Set Up Environment Variables
Copy the example environment file:
```bash
cp .env.example .env.local
```

Fill in your credentials:
```env
# Database
DATABASE_URL=your_neon_postgres_url

# Auth
AUTH_SECRET=your_auth_secret
NEXTAUTH_URL=http://localhost:3000

# Groq AI
GROQ_API_KEY=your_groq_api_key

# ML Service
ML_API_URL=http://localhost:8001
```

### 4. Set Up Database
Push the schema to your Neon database:
```bash
npx drizzle-kit push
```

### 5. Set Up ML Service
Navigate to the ML service directory:
```bash
cd ../ml-service
```

Create a Python virtual environment:
```bash
# Windows
python -m venv venv
venv\Scripts\activate

# Linux/Mac
python3 -m venv venv
source venv/bin/activate
```

Install Python dependencies:
```bash
pip install -r requirements.txt
```

Train the ML model:
```bash
python train_model.py
```

This will create a `models/` directory with:
- `career_model.pkl` - Trained Random Forest model
- `skill_encoder.pkl` - Skill encoder
- `feature_names.pkl` - Feature names

### 6. Start the ML Service
```bash
uvicorn api:app --reload --port 8001
```

The ML API will be available at `http://localhost:8001`

### 7. Start the Next.js App
In a new terminal, navigate back to the Next.js app:
```bash
cd ../frontend
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see MyCareerPilot in action!

---

## 📂 Project Structure

```
mycareerpilot/
├── frontend/                   # Next.js Application
│   ├── app/
│   │   ├── (auth)/            # Authentication routes
│   │   ├── (dashboard)/       # Main application
│   │   │   ├── dashboard/     # Dashboard page
│   │   │   ├── career-recommendation/  # Career recommendations
│   │   │   ├── resume/        # Resume analysis & ATS score
│   │   │   ├── roadmap/       # Learning roadmap
│   │   │   ├── tree/          # Skill tree visualization
│   │   │   ├── jobs/          # Job opportunities
│   │   │   ├── interview/     # AI Coach
│   │   │   └── profile/       # Resume upload
│   │   └── api/               # API routes
│   ├── components/
│   │   ├── features/          # Feature-specific components
│   │   ├── layout/            # Layout components (Sidebar)
│   │   └── ui/                # UI primitives
│   ├── lib/
│   │   ├── schema.ts          # Database schema
│   │   ├── pdf-parser.ts      # PDF parsing logic
│   │   ├── ats-scorer.ts      # ATS scoring (rule-based)
│   │   ├── ml-client.ts       # ML service client
│   │   ├── ai.ts              # Groq AI integration
│   │   └── auth.ts            # Authentication
│   └── package.json
│
├── ml-service/                # Python ML Service
│   ├── api.py                 # FastAPI server
│   ├── train_model.py         # Model training script
│   ├── career_skills_mapping.json  # Career data
│   ├── requirements.txt       # Python dependencies
│   └── models/                # Trained models (generated)
│
└── package.json               # Workspace root
```

---

## 🎯 How It Works

### 1. Resume Upload
1. User uploads PDF resume on `/profile` page
2. PDF text is extracted using **PyPDF2** (via ML Service)
3. Resume is parsed to extract:
   - Skills (JavaScript, Python, React, etc.)
   - Education (Bachelor's, Master's, PhD)
   - Experience (job titles, companies, years)
   - Tools (Git, Docker, AWS, etc.)

### 2. ATS Score Calculation (Rule-Based)
```
ATS Score = Skill Match (50%) + Keyword Match (30%) + Completeness (20%)
```

- **Skill Match**: Compares resume skills with target career requirements
- **Keyword Match**: Checks for career keywords in experience/projects
- **Completeness**: Verifies presence of education, skills, experience, tools

**No AI/ML is used for ATS scoring** - it's purely rule-based for transparency.

### 3. ML Career Recommendations
1. Parsed resume data is sent to ML service
2. Features are created:
   - Skills: Multi-label binary encoding
   - Experience years: Integer
   - Education level: 0-3 (None, Bachelor's, Master's, PhD)
3. Random Forest model predicts top 3 careers with probabilities
4. Each prediction includes:
   - Career name
   - Match percentage
   - Why this career? (skill overlap explanation)
   - AI risk level (Low/Medium/High)
   - Market trend (Growing/Stable/Declining)
   - Required skills
   - Missing skills

### 4. Dashboard Updates
After resume analysis:
- **Match Score**: Set to ATS score
- **Current Level**: Derived from experience years (1-10)
- **Target Role**: Top ML-recommended career
- **Skill Tree**: Shows skills from resume
- **Gap List**: Shows missing skills for target career

### 5. Learning Roadmap
- Generated from missing skills
- Organized into Foundation → Intermediate → Advanced
- Each skill includes learning resources (YouTube, MDN, official docs)
- Progress can be tracked (future feature)

### 6. AI Coach (Groq)
- Explains career recommendations
- Breaks down ATS score
- Explains skill gaps
- Generates mock interview questions
- **Does NOT** calculate scores or make predictions

---

## 🔐 Explainable AI Approach

MyCareerPilot prioritizes transparency:

1. **ATS Scoring**: 100% rule-based, no black box
2. **ML Predictions**: Feature importance shown, model is interpretable (Random Forest)
3. **Career Explanations**: "Why this career?" based on skill overlap
4. **AI Coach**: Uses Groq for natural language explanations, not decisions

---

## 📊 API Endpoints

### ML Service (`http://localhost:8001`)

#### Health Check
```
GET /health
```

#### Predict Careers
```
POST /predict
```

Request:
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

#### Get All Careers
```
GET /careers
```

#### Get Career Details
```
GET /career/{career_name}
```

---

## 🧪 Testing

### Test Resume Upload
1. Navigate to `/profile`
2. Upload a PDF resume
3. Wait for processing (5-10 seconds)
4. Check `/dashboard` for updated match score
5. Visit `/career-recommendation` for ML predictions
6. Check `/resume` for ATS score breakdown
7. Explore `/roadmap` for learning path

### Test ML Service
```bash
cd ml-service
python train_model.py
```

This will train the model and test a sample prediction.

---

## 🚀 Deployment

### Next.js App
Deploy to Vercel:
```bash
vercel deploy
```

### ML Service
Deploy to:
- **Railway**: Easy Python deployment
- **Render**: Free tier available
- **AWS Lambda**: Serverless option
- **Google Cloud Run**: Containerized deployment

Update `ML_API_URL` in `.env.local` to point to your deployed ML service.

---

## 🤝 Contributing

Contributions are welcome! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📜 License

Built with ❤️ by the MyCareerPilot Team.

---

## 🙏 Acknowledgments

- **Groq**: For fast LLM inference
- **Neon**: For serverless Postgres
- **scikit-learn**: For ML capabilities
- **Next.js**: For the amazing framework
- **Tailwind CSS**: For beautiful styling

---

## 📞 Support

For issues or questions:
- Open an issue on GitHub
- Contact: support@mycareerpilot.com

---

**MyCareerPilot** - Empowering careers through AI and data.
