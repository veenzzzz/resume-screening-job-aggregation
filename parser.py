# src/parser.py
import re
import spacy
from pathlib import Path

nlp = spacy.load("en_core_web_sm")

# Minimal skill list - extend this file or load from a CSV.
# This list has been expanded a bit so common tech / data skills are detected out of the box.
DEFAULT_SKILLS = [
    # Programming languages
    "python", "java", "c++", "c#", "c", "javascript", "typescript", "go", "scala",
    "sql", "r",
    # Web / backend
    "html", "css", "react", "angular", "vue", "node", "express", "django", "flask",
    "rest", "graphql", "api",
    # Data / ml / ai
    "tensorflow", "pytorch", "keras", "nlp", "natural language processing",
    "machine learning", "deep learning", "data analysis", "data science",
    "pandas", "numpy", "scikit-learn", "sklearn",
    # Devops / cloud
    "docker", "kubernetes", "ci/cd", "git", "linux",
    "aws", "azure", "gcp",
    # Data tooling / bi
    "sql server", "mysql", "postgresql", "oracle", "mongodb",
    "power bi", "tableau", "excel",
    # General / soft skills (optional but often requested)
    "project management", "agile", "scrum", "communication", "leadership",
]

EDUCATION_KEYWORDS = ["bachelor", "b.sc", "b.tech", "master", "m.sc", "m.tech", "phd", "bachelors", "master of", "bs", "ms"]

def find_skills(text, skill_list=None):
    if skill_list is None:
        skill_list = DEFAULT_SKILLS
    text_lower = text.lower()
    found = set()
    for skill in skill_list:
        if re.search(r'\b' + re.escape(skill.lower()) + r'\b', text_lower):
            found.add(skill)
    return sorted(found)

def find_education(text):
    text_lower = text.lower()
    found = []
    seen = set()
    for kw in EDUCATION_KEYWORDS:
        if kw in text_lower:
            # grab the line containing the keyword
            lines = [l.strip() for l in text.splitlines() if kw in l.lower()]
            for line in lines:
                if line and line not in seen:
                    seen.add(line)
                    found.append(line)
    return found

def extract_experience_years(text):
    # simple heuristic: look for patterns like "X years", "X+ years"
    matches = re.findall(r'(\d+)\+?\s+years', text.lower())
    if matches:
        # return max found as an estimate
        years = [int(m) for m in matches]
        return max(years)
    return None

def extract_entities(text):
    doc = nlp(text)
    orgs = sorted({ent.text for ent in doc.ents if ent.label_ == "ORG"})
    positions = sorted({ent.text for ent in doc.ents if ent.label_ in ("PERSON", "NORP", "ORG")})
    return {"orgs": orgs, "positions": positions}


def parse_resume_content(text, skill_list=None):
    """
    Returns a structured summary for a single resume text.
    Ensures that only the supplied resume content is analyzed.
    """
    return {
        "skills": find_skills(text, skill_list),
        "education": find_education(text),
        "experience_years": extract_experience_years(text),
    }
