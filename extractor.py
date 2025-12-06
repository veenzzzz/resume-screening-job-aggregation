import pdfplumber
import docx2txt
from pathlib import Path
import logging

# Configure logging
logging.basicConfig(level=logging.WARNING)
logger = logging.getLogger(__name__)

def extract_text_from_pdf_pdfplumber(path):
    """Extract text using pdfplumber (best for most PDFs)"""
    try:
        text = ""
        with pdfplumber.open(path) as pdf:
            for page_num, page in enumerate(pdf.pages, 1):
                try:
                    page_text = page.extract_text()
                    if page_text:
                        text += page_text + "\n"
                except Exception as page_error:
                    logger.warning(f"Error extracting page {page_num} with pdfplumber: {page_error}")
                    continue
        return text.strip() if text else None
    except Exception as e:
        logger.warning(f"pdfplumber extraction failed: {e}")
        return None

def extract_text_from_pdf_pypdf2(path):
    """Fallback: Extract text using PyPDF2"""
    try:
        import PyPDF2
        text = ""
        with open(path, 'rb') as file:
            pdf_reader = PyPDF2.PdfReader(file)
            for page_num, page in enumerate(pdf_reader.pages, 1):
                try:
                    page_text = page.extract_text()
                    if page_text:
                        text += page_text + "\n"
                except Exception as page_error:
                    logger.warning(f"Error extracting page {page_num} with PyPDF2: {page_error}")
                    continue
        return text.strip() if text else None
    except ImportError:
        logger.warning("PyPDF2 not available")
        return None
    except Exception as e:
        logger.warning(f"PyPDF2 extraction failed: {e}")
        return None

def extract_text_from_pdf_pdfminer(path):
    """Fallback: Extract text using pdfminer.six"""
    try:
        from pdfminer.high_level import extract_text as pdfminer_extract
        text = pdfminer_extract(path)
        return text.strip() if text else None
    except ImportError:
        logger.warning("pdfminer.six not available")
        return None
    except Exception as e:
        logger.warning(f"pdfminer extraction failed: {e}")
        return None

def extract_text_from_pdf(path):
    """Extract text from PDF using multiple fallback methods"""
    errors = []
    
    # Try pdfplumber first (best quality)
    try:
        text = extract_text_from_pdf_pdfplumber(path)
        if text and len(text.strip()) > 10:  # Lower threshold to catch more text
            logger.info(f"Successfully extracted text using pdfplumber from {path}")
            return text
    except Exception as e:
        errors.append(f"pdfplumber: {str(e)}")
        logger.warning(f"pdfplumber failed for {path}: {e}")
    
    # Try PyPDF2 as fallback
    try:
        text = extract_text_from_pdf_pypdf2(path)
        if text and len(text.strip()) > 10:
            logger.info(f"Successfully extracted text using PyPDF2 from {path}")
            return text
    except Exception as e:
        errors.append(f"PyPDF2: {str(e)}")
        logger.warning(f"PyPDF2 failed for {path}: {e}")
    
    # Try pdfminer as last resort
    try:
        text = extract_text_from_pdf_pdfminer(path)
        if text and len(text.strip()) > 10:
            logger.info(f"Successfully extracted text using pdfminer from {path}")
            return text
    except Exception as e:
        errors.append(f"pdfminer: {str(e)}")
        logger.warning(f"pdfminer failed for {path}: {e}")
    
    # If all methods failed, try to return whatever we got (even if minimal)
    # This helps with edge cases where PDFs have very little text
    all_texts = []
    try:
        text = extract_text_from_pdf_pdfplumber(path)
        if text and text.strip():
            all_texts.append(text)
    except:
        pass
    
    try:
        text = extract_text_from_pdf_pypdf2(path)
        if text and text.strip():
            all_texts.append(text)
    except:
        pass
    
    try:
        text = extract_text_from_pdf_pdfminer(path)
        if text and text.strip():
            all_texts.append(text)
    except:
        pass
    
    # If we got any text at all, return the longest one
    if all_texts:
        best_text = max(all_texts, key=len)
        logger.warning(f"Extracted minimal text from {path} using fallback methods")
        return best_text
    
    # If all methods completely failed, raise an error with helpful message
    error_summary = "; ".join(errors) if errors else "All extraction methods failed"
    raise ValueError(
        f"Failed to extract text from PDF: {Path(path).name}. "
        f"Errors: {error_summary}. "
        "The PDF might be corrupted, password-protected, or contain only images. "
        "Please ensure the PDF contains selectable text."
    )

def extract_text_from_docx(path):
    """Extract text from DOCX files"""
    try:
        text = docx2txt.process(path)
        if not text or not text.strip():
            raise ValueError(f"No text found in DOCX file: {path}")
        return text.strip()
    except Exception as e:
        logger.error(f"DOCX extraction failed: {e}")
        raise ValueError(f"Failed to extract text from DOCX: {path}. Error: {str(e)}")

def extract_text(path):
    """Main extraction function with proper error handling"""
    path = Path(path)
    suffix = path.suffix.lower()
    
    if not path.exists():
        raise FileNotFoundError(f"File not found: {path}")
    
    try:
        if suffix == ".pdf":
            return extract_text_from_pdf(str(path))
        elif suffix in [".docx", ".doc"]:
            return extract_text_from_docx(str(path))
        else:
            raise ValueError(f"Unsupported file type: {suffix}. Supported types: .pdf, .docx, .doc")
    except Exception as e:
        logger.error(f"Extraction error for {path}: {e}")
        raise
