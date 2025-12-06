# src/utils.py
from pathlib import Path
from pylatex import Document, Section, Subsection, Command, Tabular, NoEscape
from pylatex.utils import bold, escape_latex
from pylatex import NewPage
from pylatex import Package
import shutil

def export_rankings_to_latex(rankings, filepath="candidate_rankings.tex", title="Candidate Rankings Report"):
    """
    Export candidate rankings to a minimal LaTeX tabular (no preamble or extra LaTeX code).
    This writes only the tabular environment so the generated .tex contains only the table
    and nothing else (no documentclass, no packages, no comments).
    """
    def esc(val):
        return escape_latex(str(val)) if val is not None else ''

    lines = []
    # table header
    lines.append(r"\\begin{tabular}{|l|l|p{4cm}|p{5cm}|c|}")
    lines.append(r"\\hline")
    lines.append(r"Rank & Name & Skills & Education & Score \\")
    lines.append(r"\\hline")

    for idx, candidate in enumerate(rankings, 1):
        name = esc(candidate.get('name', 'Unknown'))
        skills = esc(candidate.get('skills', 'N/A'))
        education = esc(candidate.get('education', 'N/A'))
        score = f"{candidate.get('score', 0):.3f}"
        # truncate long fields to keep cells readable
        skills = skills[:300]
        education = education[:500]
        lines.append(f"{idx} & {name} & {skills} & {education} & {score} \\")
        lines.append(r"\\hline")

    lines.append(r"\\end{tabular}")

    content = "\n".join(lines)
    # write out the .tex file directly
    Path(filepath).write_text(content, encoding="utf-8")
    return Path(filepath).absolute()

def export_rankings_to_pdf(rankings, filepath="candidate_rankings.pdf", title="Candidate Rankings Report"):
    """
    Export candidate rankings to a neat and clean PDF report using pylatex.
    Handles errors gracefully and checks for LaTeX installation.
    """
    if not shutil.which("pdflatex"):
        raise RuntimeError("LaTeX (pdflatex) is not installed or not in PATH. Please install MiKTeX or TeX Live.")
    if not rankings:
        raise ValueError("No candidate data to export.")
    try:
        doc = Document(documentclass="article")
        doc.packages.append(Package('geometry', options=['margin=1in']))
        doc.preamble.append(Command('title', title))
        doc.preamble.append(Command('author', 'Resume Screening System'))
        doc.preamble.append(Command('date', NoEscape(r'\today')))
        doc.append(NoEscape(r'\maketitle'))

        with doc.create(Section('Summary')):
            doc.append(f"Total candidates ranked: {len(rankings)}")
            if rankings:
                avg_score = sum(r.get('score', 0) for r in rankings) / len(rankings)
                doc.append(f"\nAverage match score: {avg_score:.3f}")
                max_score = max(r.get('score', 0) for r in rankings)
                doc.append(f"\nHighest match score: {max_score:.3f}")

        with doc.create(Section('Ranked Candidates')):
            with doc.create(Tabular('|l|c|p{3cm}|p{4cm}|c|')) as table:
                table.add_hline()
                table.add_row((bold('Rank'), bold('Name'), bold('Skills'), bold('Education'), bold('Score')))
                table.add_hline()
                for idx, candidate in enumerate(rankings, 1):
                    name = escape_latex(str(candidate.get('name', 'Unknown')))
                    score = f"{candidate.get('score', 0):.3f}"
                    skills = escape_latex(str(candidate.get('skills', 'N/A'))[:100])
                    education = escape_latex(str(candidate.get('education', 'N/A'))[:150])
                    table.add_row((str(idx), name, skills, education, score))
                    table.add_hline()

        doc.append(NewPage())
        with doc.create(Section('Detailed Candidate Information')):
            for idx, candidate in enumerate(rankings, 1):
                with doc.create(Subsection(f"Rank {idx}: {escape_latex(str(candidate.get('name', 'Unknown')))}")):
                    doc.append(f"Match Score: {bold(str(candidate.get('score', 0)))}")
                    doc.append("\n\n")
                    doc.append(bold("Skills: "))
                    skills_str = candidate.get('skills', 'N/A')
                    if isinstance(skills_str, list):
                        skills_str = ', '.join(skills_str)
                    doc.append(escape_latex(str(skills_str)))
                    doc.append("\n\n")
                    doc.append(bold("Education: "))
                    edu_str = candidate.get('education', 'N/A')
                    if isinstance(edu_str, list):
                        edu_str = '; '.join(edu_str)
                    doc.append(escape_latex(str(edu_str)))
                    doc.append("\n\n")
                    doc.append(bold("Experience (Years): "))
                    exp = candidate.get('experience_years_estimate', 'N/A')
                    doc.append(str(exp) if exp else 'N/A')
                    doc.append("\n\n")
        # Generate the PDF file using pdflatex directly (avoid latexmk which may require Perl)
        doc.generate_pdf(filepath.replace('.pdf', ''), clean_tex=True, compiler="pdflatex")
        pdf_path = Path(filepath.replace('.pdf', '') + '.pdf').absolute()
        return pdf_path
    except Exception as e:
        raise RuntimeError(f"PDF export failed: {str(e)}. Ensure LaTeX (pdflatex) is installed and candidate data is valid.")
