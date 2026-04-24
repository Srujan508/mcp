/**
 * ATS (Applicant Tracking System) Scorer for MyCareerPilot
 * Rule-based scoring system (NO ML/AI)
 * 
 * Scoring breakdown:
 * - Skill Match: 50%
 * - Keyword Match: 30%
 * - Resume Completeness: 20%
 */

import { ParsedResume } from './pdf-parser';
import careerData from '../../ml-service/career_skills_mapping.json';

export interface ATSBreakdown {
    skillMatch: number;        // 0-50
    keywordMatch: number;      // 0-30
    completeness: number;      // 0-20
    total: number;             // 0-100
    details: {
        matchedSkills: string[];
        missingSkills: string[];
        matchedKeywords: string[];
        completenessFactors: {
            hasEducation: boolean;
            hasExperience: boolean;
            hasSkills: boolean;
            hasTools: boolean;
        };
    };
}

/**
 * Calculate ATS score for a resume against a target career
 */
export function calculateATSScore(
    resume: ParsedResume,
    targetCareer: string
): ATSBreakdown {
    const careerInfo = careerData.careers[targetCareer as keyof typeof careerData.careers];

    if (!careerInfo) {
        throw new Error(`Career "${targetCareer}" not found in database`);
    }

    const requiredSkills = careerInfo.required_skills;

    // 1. Skill Match (50 points)
    const skillMatchResult = calculateSkillMatch(resume.skills, requiredSkills);

    // 2. Keyword Match (30 points)
    const keywordMatchResult = calculateKeywordMatch(resume, requiredSkills);

    // 3. Completeness (20 points)
    const completenessResult = calculateCompleteness(resume);

    const total = skillMatchResult.score + keywordMatchResult.score + completenessResult.score;

    return {
        skillMatch: skillMatchResult.score,
        keywordMatch: keywordMatchResult.score,
        completeness: completenessResult.score,
        total: Math.round(total),
        details: {
            matchedSkills: skillMatchResult.matched,
            missingSkills: skillMatchResult.missing,
            matchedKeywords: keywordMatchResult.matched,
            completenessFactors: completenessResult.factors,
        },
    };
}

/**
 * Calculate skill match score (0-50 points)
 */
function calculateSkillMatch(
    resumeSkills: string[],
    requiredSkills: string[]
): { score: number; matched: string[]; missing: string[] } {
    const resumeSkillsLower = resumeSkills.map(s => s.toLowerCase());
    const requiredSkillsLower = requiredSkills.map(s => s.toLowerCase());

    const matched: string[] = [];
    const missing: string[] = [];

    for (const skill of requiredSkills) {
        if (resumeSkillsLower.includes(skill.toLowerCase())) {
            matched.push(skill);
        } else {
            missing.push(skill);
        }
    }

    const matchPercentage = requiredSkills.length > 0
        ? matched.length / requiredSkills.length
        : 0;

    const score = matchPercentage * 50; // Max 50 points

    return { score, matched, missing };
}

/**
 * Calculate keyword match score (0-30 points)
 * Checks for presence of required skills in experience descriptions and tools
 */
function calculateKeywordMatch(
    resume: ParsedResume,
    requiredSkills: string[]
): { score: number; matched: string[] } {
    const matched = new Set<string>();

    // Check tools
    const toolsLower = resume.tools.map(t => t.toLowerCase());
    for (const skill of requiredSkills) {
        if (toolsLower.includes(skill.toLowerCase())) {
            matched.add(skill);
        }
    }

    // Check experience titles and descriptions
    for (const exp of resume.experience) {
        const expText = `${exp.title} ${exp.company} ${exp.description || ''}`.toLowerCase();
        for (const skill of requiredSkills) {
            if (expText.includes(skill.toLowerCase())) {
                matched.add(skill);
            }
        }
    }

    const matchPercentage = requiredSkills.length > 0
        ? matched.size / requiredSkills.length
        : 0;

    const score = matchPercentage * 30; // Max 30 points

    return { score, matched: Array.from(matched) };
}

/**
 * Calculate resume completeness score (0-20 points)
 */
function calculateCompleteness(resume: ParsedResume): {
    score: number;
    factors: {
        hasEducation: boolean;
        hasExperience: boolean;
        hasSkills: boolean;
        hasTools: boolean;
    };
} {
    const factors = {
        hasEducation: resume.education.length > 0,
        hasExperience: resume.experience.length > 0,
        hasSkills: resume.skills.length >= 3,
        hasTools: resume.tools.length > 0,
    };

    // Each factor worth 5 points
    let score = 0;
    if (factors.hasEducation) score += 5;
    if (factors.hasExperience) score += 5;
    if (factors.hasSkills) score += 5;
    if (factors.hasTools) score += 5;

    return { score, factors };
}

/**
 * Get ATS score explanation
 */
export function getATSScoreExplanation(breakdown: ATSBreakdown): string {
    const { skillMatch, keywordMatch, completeness, total } = breakdown;

    let explanation = `Your ATS score is ${total}/100. Here's the breakdown:\n\n`;

    // Skill Match
    explanation += `**Skill Match (${skillMatch.toFixed(0)}/50)**: `;
    if (skillMatch >= 40) {
        explanation += `Excellent! You have most of the required skills.\n`;
    } else if (skillMatch >= 25) {
        explanation += `Good skill coverage, but there's room for improvement.\n`;
    } else {
        explanation += `You're missing several key skills for this role.\n`;
    }

    // Keyword Match
    explanation += `**Keyword Match (${keywordMatch.toFixed(0)}/30)**: `;
    if (keywordMatch >= 24) {
        explanation += `Great! Your experience mentions relevant technologies.\n`;
    } else if (keywordMatch >= 15) {
        explanation += `Decent keyword presence in your experience.\n`;
    } else {
        explanation += `Try to incorporate more relevant keywords in your experience section.\n`;
    }

    // Completeness
    explanation += `**Completeness (${completeness.toFixed(0)}/20)**: `;
    if (completeness === 20) {
        explanation += `Perfect! Your resume has all essential sections.\n`;
    } else {
        const missing = [];
        if (!breakdown.details.completenessFactors.hasEducation) missing.push('education');
        if (!breakdown.details.completenessFactors.hasExperience) missing.push('experience');
        if (!breakdown.details.completenessFactors.hasSkills) missing.push('skills');
        if (!breakdown.details.completenessFactors.hasTools) missing.push('tools');
        explanation += `Missing: ${missing.join(', ')}.\n`;
    }

    return explanation;
}
