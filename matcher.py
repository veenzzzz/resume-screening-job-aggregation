# src/matcher.py
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np
from parser import find_skills

# load model once
MODEL_NAME = "all-MiniLM-L6-v2"
model = SentenceTransformer(MODEL_NAME)

def embed_texts(texts):
    return model.encode(texts, convert_to_numpy=True)

def compute_similarity(resume_text, job_description):
    emb = embed_texts([resume_text, job_description])
    sim = cosine_similarity([emb[0]], [emb[1]])[0][0]
    return float(sim)

def extract_skills_from_job_description(job_description):
    """Extract skills mentioned in the job description"""
    # Use the same skill finding logic as resumes
    job_skills = find_skills(job_description.lower())
    return set(job_skills)

def calculate_skill_match_score(resume_skills, job_skills):
    """Calculate how well resume skills match job requirements"""
    if not job_skills:
        return 0.0
    
    resume_skill_set = set(resume_skills) if isinstance(resume_skills, list) else set()
    if not resume_skill_set:
        return 0.0
    
    # Calculate Jaccard similarity (intersection over union)
    intersection = len(resume_skill_set & job_skills)
    union = len(resume_skill_set | job_skills)
    
    if union == 0:
        return 0.0
    
    return intersection / union

def rank_resumes(resume_texts, job_description, resume_skills_list=None):
    """
    Rank resumes based on job description.
    Uses both semantic similarity and skill matching for better accuracy.
    
    Args:
        resume_texts: List of resume text strings
        job_description: Job description text
        resume_skills_list: Optional list of skill lists (one per resume)
    
    Returns:
        List of similarity scores (one per resume)
    """
    # Extract skills from job description
    job_skills = extract_skills_from_job_description(job_description)
    
    # Calculate semantic similarity using embeddings
    emb_job = embed_texts([job_description])[0]
    embs_res = embed_texts(resume_texts)
    semantic_sims = cosine_similarity(embs_res, [emb_job]).reshape(-1)
    
    # Calculate final scores with skill matching boost
    final_scores = []
    for idx, semantic_sim in enumerate(semantic_sims):
        base_score = float(semantic_sim)
        
        # If we have skill information, boost the score based on skill match
        if resume_skills_list and idx < len(resume_skills_list):
            resume_skills = resume_skills_list[idx]
            skill_match = calculate_skill_match_score(resume_skills, job_skills)
            
            # Weighted combination: 70% semantic similarity, 30% skill match
            # Skill match provides a boost of up to 0.3 points
            final_score = base_score * 0.7 + skill_match * 0.3
        else:
            # If no skill info, use semantic similarity only
            final_score = base_score
        
        final_scores.append(final_score)
    
    return final_scores
