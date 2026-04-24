-- Manual Resume Data Seeding Script
-- IMPORTANT: Database uses snake_case column names!

-- First, verify your user exists:
SELECT id, email, name FROM "user" WHERE email = 'sandeshspatrot.cs24@rvce.edu.in';

-- Then update with resume data (using correct snake_case column names):
UPDATE "user"
SET 
    resume_uploaded = 1,
    resume_text = 'SARAH JOHNSON
Full Stack Developer

PROFESSIONAL SUMMARY
Results-driven Full Stack Developer with 5 years of experience building scalable web applications.

SKILLS
JavaScript, TypeScript, React, Node.js, Python, Django, PostgreSQL, MongoDB, Docker, AWS, Git, REST API, GraphQL

EXPERIENCE
Senior Full Stack Developer - TechCorp Solutions | 2022 - Present
Full Stack Developer - StartupHub Inc. | 2020 - 2021

EDUCATION
Bachelor of Science in Computer Science - UC Berkeley | 2019',
    
    resume_parsed_data = '{"skills":["JavaScript","TypeScript","React","Node.js","Python","Django","PostgreSQL","MongoDB","Docker","AWS","Git","REST API","GraphQL"],"education":[{"degree":"Bachelor of Science in Computer Science","institution":"UC Berkeley","year":"2019"}],"experience":[{"title":"Senior Full Stack Developer","company":"TechCorp Solutions"},{"title":"Full Stack Developer","company":"StartupHub Inc."}],"tools":["Git","Docker"],"experienceYears":5,"educationLevel":1}'::jsonb,
    
    ats_score = 85,
    
    ats_breakdown = '{"total":85,"skillMatch":42,"keywordMatch":26,"completeness":17,"breakdown":{"skillMatch":{"score":42,"max":50,"percentage":84},"keywordMatch":{"score":26,"max":30,"percentage":87},"completeness":{"score":17,"max":20,"percentage":85}}}'::jsonb,
    
    career_recommendations = '[{"career":"Full Stack Developer","match_percentage":92.5,"confidence":0.925,"why_this_career":"You have 10 out of 12 required skills including JavaScript, TypeScript, React, Node.js, Python, PostgreSQL, MongoDB, Docker, AWS, and Git. Your 5 years of experience aligns perfectly with this role.","ai_risk":"Low","market_trend":"Growing","required_skills":["JavaScript","TypeScript","React","Node.js","Python","PostgreSQL","MongoDB","Docker","AWS","Git","REST API","CI/CD"],"missing_skills":["CI/CD"]},{"career":"Backend Developer","match_percentage":88.3,"confidence":0.883,"why_this_career":"Strong backend skills with Node.js, Python, Django, and database expertise. Your experience with REST API and GraphQL is valuable.","ai_risk":"Low","market_trend":"Stable","required_skills":["Python","Node.js","Django","PostgreSQL","MongoDB","REST API","GraphQL","Docker","Microservices"],"missing_skills":["Microservices"]},{"career":"Cloud Engineer","match_percentage":75.2,"confidence":0.752,"why_this_career":"Good foundation with AWS and Docker. Additional cloud certifications would strengthen this path.","ai_risk":"Low","market_trend":"Growing","required_skills":["AWS","Docker","Kubernetes","Terraform","Python","Linux","CI/CD"],"missing_skills":["Kubernetes","Terraform","Linux","CI/CD"]}]'::jsonb,
    
    skill_gaps = '{"gaps":["CI/CD","Kubernetes","Terraform"],"targetCareer":"Full Stack Developer"}'::jsonb,
    
    match_score = 85,
    level = 4,
    target_role = 'Full Stack Developer',
    xp = 4000

WHERE email = 'sandeshspatrot.cs24@rvce.edu.in';

-- Verify the update worked:
SELECT 
    id, 
    email, 
    name, 
    resume_uploaded, 
    ats_score, 
    match_score, 
    level, 
    target_role
FROM "user" 
WHERE email = 'sandeshspatrot.cs24@rvce.edu.in';
