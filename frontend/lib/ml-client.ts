/**
 * ML Client for MyCareerPilot
 * Communicates with the Python FastAPI ML service
 */

import { ParsedResume } from './pdf-parser';

const ML_API_URL = process.env.ML_API_URL || 'http://localhost:8001';

export interface CareerPrediction {
    career: string;
    match_percentage: number;
    confidence: number;
    why_this_career: string;
    ai_risk: string;
    market_trend: string;
    required_skills: string[];
    missing_skills: string[];
}

export interface MLPredictionResponse {
    success: boolean;
    predictions: CareerPrediction[];
    message?: string;
}

/**
 * Get career recommendations from ML service
 */
export async function getCareerRecommendations(
    resume: ParsedResume
): Promise<CareerPrediction[]> {
    try {
        const response = await fetch(`${ML_API_URL}/predict`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                skills: resume.skills,
                experience_years: resume.experienceYears,
                education_level: resume.educationLevel,
            }),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail || 'ML API request failed');
        }

        const data: MLPredictionResponse = await response.json();

        if (!data.success) {
            throw new Error(data.message || 'ML prediction failed');
        }

        return data.predictions;
    } catch (error) {
        console.error('ML API Error:', error);

        // Fallback: Return empty predictions or throw
        // For now, we'll throw to make errors visible
        throw new Error(
            `Failed to get career recommendations. Make sure ML service is running at ${ML_API_URL}. Error: ${error}`
        );
    }
}

/**
 * Check if ML service is available
 */
export async function checkMLServiceHealth(): Promise<boolean> {
    try {
        const response = await fetch(`${ML_API_URL}/health`, {
            method: 'GET',
        });

        if (!response.ok) return false;

        const data = await response.json();
        return data.status === 'healthy' && data.model_loaded;
    } catch (error) {
        console.error('ML service health check failed:', error);
        return false;
    }
}

/**
 * Get all available careers from ML service
 */
export async function getAllCareers(): Promise<string[]> {
    try {
        const response = await fetch(`${ML_API_URL}/careers`);

        if (!response.ok) {
            throw new Error('Failed to fetch careers');
        }

        const data = await response.json();
        return data.careers || [];
    } catch (error) {
        console.error('Error fetching careers:', error);
        return [];
    }
}

/**
 * Get details for a specific career
 */
export async function getCareerDetails(careerName: string): Promise<any> {
    try {
        const response = await fetch(`${ML_API_URL}/career/${encodeURIComponent(careerName)}`);

        if (!response.ok) {
            throw new Error(`Career "${careerName}" not found`);
        }

        return await response.json();
    } catch (error) {
        console.error(`Error fetching career details for "${careerName}":`, error);
        return null;
    }
}
