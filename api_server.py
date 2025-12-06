from __future__ import annotations

import tempfile
import time
import uuid
import logging
from pathlib import Path
from typing import List

from fastapi import FastAPI, File, Form, HTTPException, UploadFile, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse

from extractor import extract_text
from matcher import rank_resumes
from parser import (
    extract_experience_years,
    find_education,
    find_skills,
)
from utils import export_rankings_to_latex, export_rankings_to_pdf

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Pre-load the model on startup to avoid delays on first request
logger.info("Loading sentence transformer model...")
try:
    from matcher import model
    logger.info("Model loaded successfully")
except Exception as e:
    logger.error(f"Failed to load model: {e}")

ALLOWED_SUFFIXES = {".pdf", ".doc", ".docx"}

app = FastAPI(
    title="Resume Screening API",
    description="Processes uploaded resumes and returns structured ranking data.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _validate_suffix(filename: str | None) -> str:
    suffix = Path(filename or "").suffix.lower()
    if suffix not in ALLOWED_SUFFIXES:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type for {filename or 'uploaded file'}",
        )
    return suffix


async def _read_uploaded_file(upload: UploadFile, suffix: str) -> str:
    try:
        contents = await upload.read()
    except Exception as exc:  # pragma: no cover - FastAPI handles logging
        raise HTTPException(
            status_code=400, detail=f"Unable to read file {upload.filename}"
        ) from exc

    if not contents:
        raise HTTPException(
            status_code=400,
            detail=f"Uploaded file {upload.filename or ''} is empty.",
        )

    tmp_path = None
    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            tmp.write(contents)
            tmp.flush()
            tmp_path = tmp.name
        try:
            text = extract_text(tmp_path)
        except ValueError as ve:
            # Re-raise with more context
            raise HTTPException(
                status_code=400,
                detail=f"Failed to extract text from {upload.filename or 'uploaded file'}: {str(ve)}"
            ) from ve
        except FileNotFoundError as fe:
            raise HTTPException(
                status_code=400,
                detail=f"File not found: {str(fe)}"
            ) from fe
        except Exception as e:
            raise HTTPException(
                status_code=400,
                detail=f"Error processing {upload.filename or 'uploaded file'}: {str(e)}. Please ensure the file is not corrupted and contains readable text."
            ) from e
    finally:
        if tmp_path:
            Path(tmp_path).unlink(missing_ok=True)
    
    if not text or not text.strip():
        raise HTTPException(
            status_code=400,
            detail=f"No readable text detected in {upload.filename or 'uploaded file'}. The file might be image-based or corrupted.",
        )
    return text


@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": "Resume Screening API",
        "version": "1.0.0",
        "endpoints": {
            "health": "/api/health",
            "process_resumes": "/api/process-resumes",
            "export_pdf": "/api/export-pdf",
            "export_latex": "/api/export-latex"
        }
    }


@app.get("/api/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "ok", "message": "API is running"}


@app.post("/api/process-resumes")
async def process_resumes(
    job_description: str = Form(..., alias="job_description"),
    min_score: float = Form(0.0, alias="min_score"),
    files: List[UploadFile] = File(...),
):
    """
    Process resumes and rank them based on job description.
    Handles multiple files and continues processing even if some fail.
    """
    logger.info(f"Received request to process {len(files)} resume(s)")
    job_description = job_description.strip()
    if not job_description:
        raise HTTPException(status_code=400, detail="Job description is required.")
    if not files:
        raise HTTPException(status_code=400, detail="Upload at least one resume.")

    min_score = max(0.0, min(1.0, float(min_score)))

    start = time.time()
    parsed_resumes = []
    failed_files = []
    
    # Process each file with individual error handling
    for upload in files:
        try:
            logger.info(f"Processing file: {upload.filename}")
            suffix = _validate_suffix(upload.filename)
            text = await _read_uploaded_file(upload, suffix)
            logger.info(f"Successfully extracted {len(text)} characters from {upload.filename}")
            parsed_resumes.append(
                {
                    "file_name": upload.filename or f"resume-{len(parsed_resumes) + 1}",
                    "text": text,
                }
            )
        except Exception as e:
            # Log the error but continue with other files
            logger.error(f"Failed to process {upload.filename}: {str(e)}")
            failed_files.append({
                "fileName": upload.filename or "unknown",
                "error": str(e)
            })
            continue
    
    # Check if we have any successfully parsed resumes
    if not parsed_resumes:
        raise HTTPException(
            status_code=400,
            detail=f"Failed to extract text from all uploaded files. Please check that your files are valid PDFs or DOCX files with readable text. Errors: {failed_files}"
        )

    # Extract skills from all resumes first for better ranking
    resume_skills_list = []
    for item in parsed_resumes:
        try:
            skills = find_skills(item["text"])
            resume_skills_list.append(skills)
        except Exception as e:
            # If skill extraction fails, use empty list
            resume_skills_list.append([])
    
    # Rank the successfully parsed resumes with skill information
    try:
        resume_texts = [item["text"] for item in parsed_resumes]
        scores = rank_resumes(resume_texts, job_description, resume_skills_list)
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to rank resumes: {str(e)}"
        )

    candidates = []
    for payload, score, skills in zip(parsed_resumes, scores, resume_skills_list):
        try:
            education = find_education(payload["text"])
            experience = extract_experience_years(payload["text"])
            candidate = {
                "id": str(uuid.uuid4()),
                "fileName": payload["file_name"],
                "matchScore": float(score),
                "skills": skills,
                "education": education,
                "experienceYears": experience,
            }
            if candidate["matchScore"] >= min_score:
                candidates.append(candidate)
        except Exception as e:
            # If parsing fails for one candidate, continue with others
            failed_files.append({
                "fileName": payload["file_name"],
                "error": f"Failed to parse candidate data: {str(e)}"
            })
            continue

    candidates.sort(key=lambda item: item["matchScore"], reverse=True)

    elapsed_ms = (time.time() - start) * 1000
    logger.info(f"Processed {len(parsed_resumes)} resumes in {elapsed_ms:.2f}ms, found {len(candidates)} candidates above threshold")
    response = {
        "candidates": candidates,
        "processingTimeMs": round(elapsed_ms, 2),
        "totalProcessed": len(parsed_resumes),
        "totalUploaded": len(files),
        "failedFiles": failed_files if failed_files else None,
    }
    return response


@app.post("/api/export-latex")
async def export_latex(
    job_description: str = Form(..., alias="job_description"),
    min_score: float = Form(0.0, alias="min_score"),
    files: List[UploadFile] = File(...),
):
    """Process resumes and export results as LaTeX document"""
    job_description = job_description.strip()
    if not job_description:
        raise HTTPException(status_code=400, detail="Job description is required.")
    if not files:
        raise HTTPException(status_code=400, detail="Upload at least one resume.")

    min_score = max(0.0, min(1.0, float(min_score)))

    start = time.time()
    parsed_resumes = []
    for upload in files:
        suffix = _validate_suffix(upload.filename)
        text = await _read_uploaded_file(upload, suffix)
        parsed_resumes.append(
            {
                "file_name": upload.filename or f"resume-{len(parsed_resumes) + 1}",
                "text": text,
            }
        )

    resume_texts = [item["text"] for item in parsed_resumes]
    scores = rank_resumes(resume_texts, job_description)

    candidates = []
    for payload, score in zip(parsed_resumes, scores):
        skills = find_skills(payload["text"])
        education = find_education(payload["text"])
        experience = extract_experience_years(payload["text"])
        candidate = {
            "name": payload["file_name"],
            "score": float(score),
            "skills": ", ".join(skills) if isinstance(skills, list) else str(skills),
            "education": "; ".join(education) if isinstance(education, list) else str(education),
            "experience_years_estimate": experience,
        }
        if candidate["score"] >= min_score:
            candidates.append(candidate)

    candidates.sort(key=lambda item: item["score"], reverse=True)

    # Generate LaTeX file
    try:
        latex_path = export_rankings_to_latex(
            candidates,
            filepath=str(Path(tempfile.gettempdir()) / f"candidate_rankings_{uuid.uuid4().hex[:8]}.tex"),
            title=f"Candidate Rankings Report - {len(candidates)} Candidates"
        )
        
        return FileResponse(
            path=str(latex_path),
            filename="candidate_rankings.tex",
            media_type="application/x-tex",
        )
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to generate LaTeX export: {str(e)}"
        )


@app.post("/api/export-pdf")
async def export_pdf(
    job_description: str = Form(..., alias="job_description"),
    min_score: float = Form(0.0, alias="min_score"),
    files: List[UploadFile] = File(...),
):
    """Process resumes and export results as PDF document"""
    job_description = job_description.strip()
    if not job_description:
        raise HTTPException(status_code=400, detail="Job description is required.")
    if not files:
        raise HTTPException(status_code=400, detail="Upload at least one resume.")

    min_score = max(0.0, min(1.0, float(min_score)))

    start = time.time()
    parsed_resumes = []
    failed_files = []
    for upload in files:
        try:
            suffix = _validate_suffix(upload.filename)
            text = await _read_uploaded_file(upload, suffix)
            parsed_resumes.append(
                {
                    "file_name": upload.filename or f"resume-{len(parsed_resumes) + 1}",
                    "text": text,
                }
            )
        except Exception as e:
            failed_files.append({
                "fileName": upload.filename or "unknown",
                "error": str(e)
            })
            continue

    resume_texts = [item["text"] for item in parsed_resumes]
    scores = rank_resumes(resume_texts, job_description)

    candidates = []
    for payload, score in zip(parsed_resumes, scores):
        skills = find_skills(payload["text"])
        education = find_education(payload["text"])
        experience = extract_experience_years(payload["text"])
        candidate = {
            "name": payload["file_name"],
            "score": float(score),
            "skills": ", ".join(skills) if isinstance(skills, list) else str(skills),
            "education": "; ".join(education) if isinstance(education, list) else str(education),
            "experience_years_estimate": experience,
        }
        if candidate["score"] >= min_score:
            candidates.append(candidate)

    candidates.sort(key=lambda item: item["score"], reverse=True)

    # Generate PDF file
    try:
        pdf_path = export_rankings_to_pdf(
            candidates,
            filepath=str(Path(tempfile.gettempdir()) / f"candidate_rankings_{uuid.uuid4().hex[:8]}.pdf"),
            title=f"Candidate Rankings Report - {len(candidates)} Candidates"
        )
        return FileResponse(
            path=str(pdf_path),
            filename="candidate_rankings.pdf",
            media_type="application/pdf",
        )
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to generate PDF export: {str(e)}"
        )


