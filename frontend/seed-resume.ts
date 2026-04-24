/**
 * Manual Database Seeding Script
 * Run this to populate your user account with sample resume data
 * 
 * Usage: node --loader ts-node/esm seed-resume.ts YOUR_EMAIL
 */

import { db } from './lib/db';
import { users, skills, userSkills } from './lib/schema';
import { eq } from 'drizzle-orm';

const sampleResumeData = {
    resumeText: `SARAH JOHNSON
Full Stack Developer
Email: sarah.johnson@email.com | Phone: (555) 987-6543

PROFESSIONAL SUMMARY
Results-driven Full Stack Developer with 5 years of experience building scalable web applications.

SKILLS
JavaScript, TypeScript, React, Node.js, Python, Django, PostgreSQL, MongoDB, Docker, AWS, Git, REST API, GraphQL

EXPERIENCE
Senior Full Stack Developer - TechCorp Solutions | 2022 - Present
Full Stack Developer - StartupHub Inc. | 2020 - 2021
Junior Software Developer - Digital Innovations LLC | 2019 - 2020

EDUCATION
Bachelor of Science in Computer Science - University of California, Berkeley | 2019`,

    resumeParsedData: {
        skills: ['JavaScript', 'TypeScript', 'React', 'Node.js', 'Python', 'Django', 'PostgreSQL', 'MongoDB', 'Docker', 'AWS', 'Git', 'REST API', 'GraphQL'],
        education: [{ degree: 'Bachelor of Science in Computer Science', institution: 'University of California, Berkeley', year: '2019' }],
        experience: [
            { title: 'Senior Full Stack Developer', company: 'TechCorp Solutions' },
            { title: 'Full Stack Developer', company: 'StartupHub Inc.' },
            { title: 'Junior Software Developer', company: 'Digital Innovations LLC' }
        ],
        tools: ['Git', 'Docker', 'Postman'],
        experienceYears: 5,
        educationLevel: 1
    },

    atsScore: 85,

    atsBreakdown: {
        total: 85,
        skillMatch: 42,
        keywordMatch: 26,
        completeness: 17,
        breakdown: {
            skillMatch: { score: 42, max: 50, percentage: 84 },
            keywordMatch: { score: 26, max: 30, percentage: 87 },
            completeness: { score: 17, max: 20, percentage: 85 }
        }
    },

    careerRecommendations: [
        {
            career: 'Full Stack Developer',
            match_percentage: 92.5,
            confidence: 0.925,
            why_this_career: 'You have 10 out of 12 required skills including JavaScript, TypeScript, React, Node.js, Python, PostgreSQL, MongoDB, Docker, AWS, and Git. Your 5 years of experience aligns perfectly with this role.',
            ai_risk: 'Low',
            market_trend: 'Growing',
            required_skills: ['JavaScript', 'TypeScript', 'React', 'Node.js', 'Python', 'PostgreSQL', 'MongoDB', 'Docker', 'AWS', 'Git', 'REST API', 'CI/CD'],
            missing_skills: ['CI/CD']
        },
        {
            career: 'Backend Developer',
            match_percentage: 88.3,
            confidence: 0.883,
            why_this_career: 'Strong backend skills with Node.js, Python, Django, and database expertise. Your experience with REST API and GraphQL is valuable.',
            ai_risk: 'Low',
            market_trend: 'Stable',
            required_skills: ['Python', 'Node.js', 'Django', 'PostgreSQL', 'MongoDB', 'REST API', 'GraphQL', 'Docker', 'Microservices'],
            missing_skills: ['Microservices']
        },
        {
            career: 'Cloud Engineer',
            match_percentage: 75.2,
            confidence: 0.752,
            why_this_career: 'Good foundation with AWS and Docker. Additional cloud certifications would strengthen this path.',
            ai_risk: 'Low',
            market_trend: 'Growing',
            required_skills: ['AWS', 'Docker', 'Kubernetes', 'Terraform', 'Python', 'Linux', 'CI/CD', 'Networking'],
            missing_skills: ['Kubernetes', 'Terraform', 'Linux', 'CI/CD', 'Networking']
        }
    ],

    skillGaps: {
        gaps: ['CI/CD', 'Kubernetes', 'Terraform'],
        targetCareer: 'Full Stack Developer'
    }
};

async function seedResume(userEmail: string) {
    try {
        console.log(`Seeding resume data for user: ${userEmail}`);

        // Find user
        const [user] = await db.select().from(users).where(eq(users.email, userEmail));

        if (!user) {
            console.error(`User with email ${userEmail} not found!`);
            process.exit(1);
        }

        console.log(`Found user: ${user.name} (${user.email})`);

        // Update user with resume data
        await db.update(users).set({
            resumeUploaded: 1,
            resumeText: sampleResumeData.resumeText,
            resumeParsedData: sampleResumeData.resumeParsedData as any,
            atsScore: sampleResumeData.atsScore,
            atsBreakdown: sampleResumeData.atsBreakdown as any,
            careerRecommendations: sampleResumeData.careerRecommendations as any,
            skillGaps: sampleResumeData.skillGaps as any,
            matchScore: sampleResumeData.atsScore,
            level: 4, // 5 years experience = level 4
            targetRole: 'Full Stack Developer',
            xp: 4000
        }).where(eq(users.id, user.id));

        console.log('✅ User profile updated with resume data');

        // Seed skills
        const skillsToAdd = sampleResumeData.resumeParsedData.skills;

        for (const skillName of skillsToAdd) {
            // Check if skill exists
            let [existingSkill] = await db.select().from(skills).where(eq(skills.name, skillName));

            if (!existingSkill) {
                // Create skill
                [existingSkill] = await db.insert(skills).values({
                    name: skillName,
                    category: 'Technical',
                    description: `${skillName} skill`
                }).returning();
                console.log(`  Created skill: ${skillName}`);
            }

            // Check if user already has this skill
            const [existingUserSkill] = await db.select()
                .from(userSkills)
                .where(eq(userSkills.userId, user.id))
                .where(eq(userSkills.skillId, existingSkill.id));

            if (!existingUserSkill) {
                // Add skill to user
                await db.insert(userSkills).values({
                    userId: user.id,
                    skillId: existingSkill.id,
                    level: 3,
                    yearsOfExperience: 2
                });
                console.log(`  Added skill to user: ${skillName}`);
            }
        }

        console.log('\n✅ Resume data seeded successfully!');
        console.log('\nYou can now:');
        console.log('  1. Visit /dashboard to see your updated profile');
        console.log('  2. Visit /career-recommendation to see ML predictions');
        console.log('  3. Visit /resume to see your ATS score');
        console.log('  4. Visit /roadmap to see your learning path');

        process.exit(0);
    } catch (error) {
        console.error('Error seeding resume:', error);
        process.exit(1);
    }
}

// Get email from command line
const userEmail = process.argv[2];

if (!userEmail) {
    console.error('Usage: tsx seed-resume.ts YOUR_EMAIL');
    console.error('Example: tsx seed-resume.ts sandeshspatrot.cs24@rvce.edu.in');
    process.exit(1);
}

seedResume(userEmail);
