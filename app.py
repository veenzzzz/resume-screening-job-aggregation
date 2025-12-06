# src/app.py
import streamlit as st
from extractor import extract_text
from parser import find_skills, find_education, extract_experience_years
from matcher import compute_similarity, rank_resumes
from utils import export_rankings_to_csv, export_rankings_to_latex
from pathlib import Path
import tempfile

st.set_page_config(page_title="Resume Screening Bot", layout="wide")
st.title("Resume Screening Bot — AI + NLP")

st.sidebar.header("Upload & Settings")
uploaded_files = st.sidebar.file_uploader("Upload resumes (PDF/DOCX)", accept_multiple_files=True, type=["pdf","docx"])
job_desc = st.sidebar.text_area("Job Description", height=200)
min_score = st.sidebar.slider("Minimum score to show", 0.0, 1.0, 0.0, 0.01)

if st.sidebar.button("Process & Rank"):
    if not uploaded_files:
        st.sidebar.error("Upload at least one resume.")
    elif not job_desc.strip():
        st.sidebar.error("Paste a job description.")
    else:
        st.info("Processing resumes...")
        results = []
        resume_texts = []
        names = []
        for f in uploaded_files:
            # save to temp and extract
            tfile = tempfile.NamedTemporaryFile(delete=False, suffix=Path(f.name).suffix)
            tfile.write(f.read())
            tfile.flush()
            text = extract_text(tfile.name)
            resume_texts.append(text)
            names.append(f.name)

        # compute all similarity scores with improved ranking
        from matcher import rank_resumes
        # Extract skills first for better ranking
        resume_skills_list = []
        for text in resume_texts:
            try:
                skills = find_skills(text)
                resume_skills_list.append(skills)
            except:
                resume_skills_list.append([])
        
        scores = rank_resumes(resume_texts, job_desc, resume_skills_list)
        for name, text, score, skills in zip(names, resume_texts, scores, resume_skills_list):
            education = find_education(text)
            exp = extract_experience_years(text)
            results.append({
                "name": name,
                "score": float(score),
                "skills": ", ".join(skills),
                "education": "; ".join(education),
                "experience_years_estimate": exp
            })

        # sort
        results_sorted = sorted(results, key=lambda x: x["score"], reverse=True)
        # show results
        st.success("Done — ranked candidates:")
        for r in results_sorted:
            if r["score"] < min_score:
                continue
            st.markdown(f"### {r['name']} — **Score: {r['score']:.3f}**")
            st.write(f"**Skills:** {r['skills'] or '—'}")
            st.write(f"**Education lines:** {r['education'] or '—'}")
            st.write(f"**Estimated years experience:** {r['experience_years_estimate'] or '—'}")
            st.write("---")

        # export
        col1, col2 = st.columns(2)
        with col2:
            if st.button("Export rankings to PDF"):
                try:
                    from utils import export_rankings_to_pdf
                    out = export_rankings_to_pdf(results_sorted, filepath="candidate_rankings.pdf")
                    st.success(f"Exported to {out}")
                    st.download_button("Download PDF", data=open(out, "rb"), file_name="candidate_rankings.pdf")
                except Exception as e:
                    st.error(f"Failed to export PDF: {str(e)}")