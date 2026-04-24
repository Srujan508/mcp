"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { users, userSkills, skills } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { extractPDFText, parseResumeText } from "@/lib/pdf-parser";
import { calculateATSScore } from "@/lib/ats-scorer";
import { getCareerRecommendations } from "@/lib/ml-client";

export async function parseResumeAndSeed(formData: FormData) {
    const session = await auth();
    if (!session?.user?.id) throw new Error("Unauthorized");

    const file = formData.get("resume") as File;
    if (!file) throw new Error("No file uploaded");

    // Validate file type (PDF or TXT)
    const fileName = file.name.toLowerCase();
    if (!fileName.endsWith('.pdf') && !fileName.endsWith('.txt')) {
        throw new Error("Only PDF and TXT files are supported");
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
        throw new Error("File size must be less than 5MB");
    }

    try {
        console.log('Step 1: Extracting text from file...');
        // Step 1: Extract PDF text
        const buffer = Buffer.from(await file.arrayBuffer());
        const resumeText = await extractPDFText(buffer, file.name);
        console.log('Text extracted, length:', resumeText.length);

        if (!resumeText || resumeText.trim().length < 100) {
            throw new Error("Could not extract sufficient text from file. Please ensure it contains readable text.");
        }

        console.log('Step 2: Parsing resume text...');
        // Step 2: Parse resume data
        const parsedResume = parseResumeText(resumeText);
        console.log('Parsed resume:', {
            skills: parsedResume.skills.length,
            experience: parsedResume.experience.length,
            experienceYears: parsedResume.experienceYears
        });

        console.log('Step 3: Getting ML career recommendations...');
        // Step 3: Get ML career recommendations
        let careerRecommendations;
        try {
            careerRecommendations = await getCareerRecommendations(parsedResume);
            console.log('Got recommendations:', careerRecommendations.length);
        } catch (mlError) {
            console.error("ML service error:", mlError);
            throw new Error(
                `ML service error: ${mlError instanceof Error ? mlError.message : 'Unknown error'}`
            );
        }

        if (!careerRecommendations || careerRecommendations.length === 0) {
            throw new Error("Failed to generate career recommendations");
        }

        console.log('Step 4: Calculating ATS score...');
        // Step 4: Calculate ATS score for top recommended career
        const topCareer = careerRecommendations[0].career;
        const atsBreakdown = calculateATSScore(parsedResume, topCareer);
        console.log('ATS score:', atsBreakdown.total);

        // Step 5: Calculate skill gaps
        const topCareerSkills = careerRecommendations[0].required_skills;
        const resumeSkillsSet = new Set(parsedResume.skills.map(s => s.toLowerCase()));
        const skillGaps = topCareerSkills.filter(
            skill => !resumeSkillsSet.has(skill.toLowerCase())
        );

        // Step 6: Determine level from experience
        const level = Math.min(Math.max(Math.floor(parsedResume.experienceYears / 2) + 1, 1), 10);

        console.log('Step 7: Updating database...');
        // Step 7: Update user profile
        await db.update(users).set({
            resumeUploaded: 1,
            resumeText: resumeText.substring(0, 10000), // Store first 10k chars
            resumeParsedData: parsedResume as any,
            atsScore: atsBreakdown.total,
            atsBreakdown: atsBreakdown as any,
            careerRecommendations: careerRecommendations as any,
            skillGaps: { gaps: skillGaps, targetCareer: topCareer } as any,
            matchScore: atsBreakdown.total,
            level: level,
            xp: level * 1000,
            currentRole: parsedResume.experience[0]?.title || "Professional",
            targetRole: topCareer,
            location: "Remote",
            professionalAnalysis: {
                strengths: atsBreakdown.details.matchedSkills.slice(0, 5),
                weaknesses: skillGaps.slice(0, 5),
                marketPosition: atsBreakdown.total >= 70 ? "Strong" : atsBreakdown.total >= 50 ? "Competitive" : "Developing"
            } as any,
            careerInsights: {
                immediate: `Focus on learning ${skillGaps.slice(0, 2).join(' and ')} to boost your match score.`,
                strategic: `Build expertise in ${topCareer} by working on projects involving ${topCareerSkills.slice(0, 3).join(', ')}.`,
                targetRoles: careerRecommendations.slice(0, 3).map(c => c.career),
                recommendedResources: []
            } as any,
        }).where(eq(users.id, session.user.id));

        // Step 8: Seed/Update Skills
        if (parsedResume.skills && parsedResume.skills.length > 0) {
            for (const skillName of parsedResume.skills) {
                let [existingSkill] = await db.select().from(skills).where(eq(skills.name, skillName));
                let skillId;

                if (!existingSkill) {
                    const [newSkill] = await db.insert(skills).values({
                        name: skillName,
                        category: "core",
                        level: 1
                    }).returning();
                    skillId = newSkill.id;
                } else {
                    skillId = existingSkill.id;
                }

                // Determine proficiency based on whether it's in top career requirements
                const proficiency = topCareerSkills.includes(skillName) ? 7 : 5;

                await db.insert(userSkills).values({
                    userId: session.user.id,
                    skillId: skillId,
                    proficiency: proficiency,
                    verified: 1
                }).onConflictDoUpdate({
                    target: [userSkills.userId, userSkills.skillId],
                    set: { proficiency: proficiency }
                });
            }
        }

        revalidatePath("/dashboard");
        revalidatePath("/tree");
        revalidatePath("/profile");
        revalidatePath("/career-recommendation");

        return {
            success: true,
            atsScore: atsBreakdown.total,
            topCareer: topCareer,
            skillsFound: parsedResume.skills.length
        };
    } catch (error) {
        console.error("Resume Analysis Failed:", error);
        throw error instanceof Error ? error : new Error("Resume analysis failed. Please try again.");
    }
}
