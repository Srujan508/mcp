/**
 * Simple Test Script for Resume Upload Flow
 * This bypasses the PDF parsing and tests the ML integration directly
 */

import { db } from './lib/db';
import { users } from './lib/schema';
import { eq } from 'drizzle-orm';
import { parseResumeText } from './lib/pdf-parser';
import { calculateATSScore } from './lib/ats-scorer';
import { getCareerRecommendations } from './lib/ml-client';

async function testResumeFlow(userEmail: string) {
    console.log('🧪 Testing Resume Upload Flow...\n');

    // Sample resume text (same as in sample_resume.txt)
    const resumeText = `SARAH JOHNSON
Full Stack Developer

PROFESSIONAL SUMMARY
Results-driven Full Stack Developer with 5 years of experience building scalable web applications.

SKILLS
JavaScript, TypeScript, React, Node.js, Python, Django, PostgreSQL, MongoDB, Docker, AWS, Git, REST API, GraphQL

EXPERIENCE
Senior Full Stack Developer - TechCorp Solutions | 2022 - Present
Full Stack Developer - StartupHub Inc. | 2020 - 2021

EDUCATION
Bachelor of Science in Computer Science - UC Berkeley | 2019`;

    try {
        // Step 1: Find user
        console.log('Step 1: Finding user...');
        const [user] = await db.select().from(users).where(eq(users.email, userEmail));
        if (!user) {
            console.error('❌ User not found!');
            return;
        }
        console.log(`✅ Found user: ${user.name} (${user.email})\n`);

        // Step 2: Parse resume
        console.log('Step 2: Parsing resume text...');
        const parsedResume = parseResumeText(resumeText);
        console.log('✅ Parsed resume:');
        console.log(`   - Skills: ${parsedResume.skills.length} found`);
        console.log(`   - Experience: ${parsedResume.experienceYears} years`);
        console.log(`   - Education: Level ${parsedResume.educationLevel}\n`);

        // Step 3: Get ML predictions
        console.log('Step 3: Getting ML career recommendations...');
        const careerRecommendations = await getCareerRecommendations(parsedResume);
        console.log(`✅ Got ${careerRecommendations.length} recommendations from ML model:`);
        careerRecommendations.forEach((rec, i) => {
            console.log(`   ${i + 1}. ${rec.career} - ${rec.match_percentage}% match`);
        });
        console.log('');

        // Step 4: Calculate ATS score
        console.log('Step 4: Calculating ATS score...');
        const topCareer = careerRecommendations[0].career;
        const atsBreakdown = calculateATSScore(parsedResume, topCareer);
        console.log(`✅ ATS Score: ${atsBreakdown.total}/100\n`);

        // Step 5: Calculate skill gaps
        console.log('Step 5: Calculating skill gaps...');
        const topCareerSkills = careerRecommendations[0].required_skills;
        const resumeSkillsSet = new Set(parsedResume.skills.map(s => s.toLowerCase()));
        const skillGaps = topCareerSkills.filter(
            skill => !resumeSkillsSet.has(skill.toLowerCase())
        );
        console.log(`✅ Missing skills: ${skillGaps.join(', ')}\n`);

        // Step 6: Update database
        console.log('Step 6: Updating database...');
        const level = Math.min(Math.max(Math.floor(parsedResume.experienceYears / 2) + 1, 1), 10);

        await db.update(users).set({
            resumeUploaded: 1,
            resumeText: resumeText.substring(0, 10000),
            resumeParsedData: parsedResume as any,
            atsScore: atsBreakdown.total,
            atsBreakdown: atsBreakdown as any,
            careerRecommendations: careerRecommendations as any,
            skillGaps: { gaps: skillGaps, targetCareer: topCareer } as any,
            matchScore: atsBreakdown.total,
            level: level,
            targetRole: topCareer,
            xp: level * 1000
        }).where(eq(users.id, user.id));

        console.log('✅ Database updated successfully!\n');

        console.log('🎉 Test completed successfully!');
        console.log('\nYou can now visit:');
        console.log('  - /dashboard - See updated profile');
        console.log('  - /career-recommendation - See ML predictions');
        console.log('  - /resume - See ATS score');
        console.log('  - /roadmap - See learning path');

    } catch (error) {
        console.error('❌ Error:', error);
        throw error;
    }
}

// Run the test
const userEmail = process.argv[2] || 'sandeshspatrot.cs24@rvce.edu.in';
testResumeFlow(userEmail)
    .then(() => process.exit(0))
    .catch((error) => {
        console.error('Test failed:', error);
        process.exit(1);
    });
