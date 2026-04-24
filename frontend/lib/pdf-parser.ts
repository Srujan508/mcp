/**
 * PDF Parser using ML Service
 * Delegates PDF parsing to the Python ML service which uses PyPDF2
 */

export interface ParsedResume {
    skills: string[];
    education: Array<{
        degree: string;
        institution: string;
        year?: string;
    }>;
    experience: Array<{
        title: string;
        company: string;
        duration?: string;
        description?: string;
    }>;
    tools: string[];
    experienceYears: number;
    educationLevel: number;
}

/**
 * Extract text from PDF or TXT file using ML service
 */
export async function extractPDFText(buffer: Buffer, filename?: string): Promise<string> {
    try {
        // If it's a text file, just read it directly
        if (filename && filename.toLowerCase().endsWith('.txt')) {
            const text = buffer.toString('utf-8');
            if (text && text.length > 50) {
                return text;
            }
        }

        // For PDFs, use the ML service endpoint
        const ML_API_URL = process.env.ML_API_URL || 'http://localhost:8001';

        const formData = new FormData();
        const blob = new Blob([buffer], { type: 'application/pdf' });
        formData.append('file', blob, filename || 'resume.pdf');

        const response = await fetch(`${ML_API_URL}/parse-pdf`, {
            method: 'POST',
            body: formData,
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail || 'PDF parsing failed');
        }

        const data = await response.json();

        if (!data.success || !data.text) {
            throw new Error('Failed to extract text from PDF');
        }

        return data.text;

    } catch (error) {
        console.error('PDF extraction error:', error);
        throw new Error(`Failed to extract text from file: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}

/**
 * Parse resume text into structured data
 */
export function parseResumeText(text: string): ParsedResume {
    const skills = extractSkills(text);
    const education = extractEducation(text);
    const experience = extractExperience(text);
    const tools = extractTools(text);
    const experienceYears = calculateExperienceYears(text, experience);
    const educationLevel = determineEducationLevel(education);

    return {
        skills,
        education,
        experience,
        tools,
        experienceYears,
        educationLevel
    };
}

function extractSkills(text: string): string[] {
    const skillKeywords = [
        'JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C#', 'Go', 'Rust', 'PHP', 'Ruby', 'Swift', 'Kotlin',
        'React', 'Vue', 'Angular', 'Next.js', 'Svelte', 'HTML', 'CSS', 'Tailwind', 'Bootstrap',
        'Node.js', 'Express', 'Django', 'Flask', 'FastAPI', 'Spring Boot', 'Laravel', 'Rails', 'GraphQL', 'REST API',
        'PostgreSQL', 'MongoDB', 'MySQL', 'Redis', 'SQL', 'NoSQL',
        'AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes', 'CI/CD', 'Jenkins', 'GitHub Actions', 'Terraform',
        'Machine Learning', 'TensorFlow', 'PyTorch', 'Scikit-learn', 'NLP',
        'React Native', 'Flutter', 'iOS', 'Android',
        'Git', 'GitHub', 'Jira', 'Figma', 'Postman',
        'Microservices', 'Agile', 'Scrum', 'Linux', 'Testing'
    ];

    const foundSkills = new Set<string>();
    for (const skill of skillKeywords) {
        // Escape special regex characters
        const escapedSkill = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(`\\b${escapedSkill}\\b`, 'i');
        if (regex.test(text)) {
            foundSkills.add(skill);
        }
    }
    return Array.from(foundSkills);
}

function extractEducation(text: string): Array<{ degree: string; institution: string; year?: string }> {
    const education: Array<{ degree: string; institution: string; year?: string }> = [];
    const degreePatterns = [
        /(?:Bachelor|B\.S\.|B\.A\.|B\.Tech|B\.E\.|BS|BA)(?:\s+(?:of|in))?\s+([^\n,]+)/gi,
        /(?:Master|M\.S\.|M\.A\.|M\.Tech|MS|MA)(?:\s+(?:of|in))?\s+([^\n,]+)/gi,
        /(?:Ph\.?D\.?|Doctorate)(?:\s+(?:of|in))?\s+([^\n,]+)/gi,
    ];

    for (const pattern of degreePatterns) {
        const matches = text.matchAll(pattern);
        for (const match of matches) {
            education.push({ degree: match[0].trim(), institution: 'Unknown' });
        }
    }
    return education;
}

function extractExperience(text: string): Array<{ title: string; company: string; duration?: string }> {
    const experience: Array<{ title: string; company: string; duration?: string }> = [];
    const titlePatterns = [
        /(?:Senior|Junior|Lead|Principal|Staff)?\s*(?:Software|Full[- ]?Stack|Front[- ]?end|Back[- ]?end|DevOps|Data|ML|Cloud|Solutions|Systems)\s+(?:Engineer|Developer|Architect|Scientist|Analyst)/gi,
        /(?:Product|Project|Engineering|Technical)\s+Manager/gi,
    ];

    for (const pattern of titlePatterns) {
        const matches = text.matchAll(pattern);
        for (const match of matches) {
            experience.push({ title: match[0].trim(), company: 'Unknown' });
        }
    }
    return experience;
}

function extractTools(text: string): string[] {
    const toolKeywords = ['Git', 'Docker', 'Kubernetes', 'Jenkins', 'Jira', 'Postman', 'Figma'];
    const foundTools = new Set<string>();
    for (const tool of toolKeywords) {
        // Escape special regex characters
        const escapedTool = tool.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(`\\b${escapedTool}\\b`, 'i');
        if (regex.test(text)) {
            foundTools.add(tool);
        }
    }
    return Array.from(foundTools);
}

function calculateExperienceYears(text: string, experience: any[]): number {
    const yearPatterns = [
        /(\d+)\+?\s*years?\s+(?:of\s+)?experience/i,
        /experience\s*:\s*(\d+)\+?\s*years?/i,
    ];

    for (const pattern of yearPatterns) {
        const match = text.match(pattern);
        if (match) return parseInt(match[1]);
    }

    if (experience.length > 0) {
        return Math.min(experience.length * 2, 15);
    }
    return 1;
}

function determineEducationLevel(education: any[]): number {
    if (education.length === 0) return 1;
    const highestDegree = education[0].degree.toLowerCase();
    if (highestDegree.includes('phd') || highestDegree.includes('doctorate')) return 3;
    if (highestDegree.includes('master') || highestDegree.includes('m.s') || highestDegree.includes('m.a')) return 2;
    return 1;
}
