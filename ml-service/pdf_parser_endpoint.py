"""
PDF Parser endpoint for MyCareerPilot
Handles PDF text extraction using PyPDF2
"""

from fastapi import UploadFile, File, HTTPException
from PyPDF2 import PdfReader
import io

@app.post("/parse-pdf")
async def parse_pdf_endpoint(file: UploadFile = File(...)):
    """
    Extract text from uploaded PDF file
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
