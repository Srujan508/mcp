/**
 * API Route for PDF Text Extraction
 * This avoids import issues by handling PDF parsing in an API route
 */

import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData();
        const file = formData.get('file') as File;

        if (!file) {
            return NextResponse.json(
                { error: 'No file provided' },
                { status: 400 }
            );
        }

        // Validate PDF
        if (!file.name.toLowerCase().endsWith('.pdf')) {
            return NextResponse.json(
                { error: 'Only PDF files are supported' },
                { status: 400 }
            );
        }

        // Convert file to buffer
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        // Use pdf-parse with require (works in API routes)
        const pdfParse = require('pdf-parse');
        const data = await pdfParse(buffer);

        return NextResponse.json({
            success: true,
            text: data.text,
            pages: data.numpages,
            info: data.info
        });

    } catch (error) {
        console.error('PDF parsing error:', error);
        return NextResponse.json(
            {
                error: 'Failed to parse PDF',
                details: error instanceof Error ? error.message : 'Unknown error'
            },
            { status: 500 }
        );
    }
}
