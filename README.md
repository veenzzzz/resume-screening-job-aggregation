# Resume Screening Bot - AI + NLP

An intelligent resume screening system that uses AI and NLP to automatically read, parse, and rank candidate resumes against job descriptions.

## 🎯 What It Does

- **Reads Resumes**: Extracts text from PDF and DOCX files
- **Parses Information**: Identifies skills, education, and experience using NLP
- **Matches Candidates**: Uses sentence transformers (BERT) to compute similarity scores
- **Ranks Results**: Sorts candidates by match score with the job description
- **Modern UI**: Professional web dashboard for HR teams

## 🏗️ Project Structure

```
resume/
├── frontend/              # React + TypeScript frontend
│   ├── src/
│   │   ├── components/   # UI components
│   │   ├── types/        # TypeScript definitions
│   │   ├── utils/        # Helper functions
│   │   └── data/         # Mock data
│   └── package.json
├── api_server.py         # FastAPI backend for REST integration
├── app.py                # Streamlit backend (legacy)
├── extractor.py          # PDF/DOCX text extraction
├── parser.py             # NLP parsing (skills, education, experience)
├── matcher.py            # Sentence transformer matching
├── utils.py              # Export utilities
└── requirements.txt      # Python dependencies
```

## 🚀 Quick Start

### Option 1: Use Startup Scripts (Easiest)

**Windows:**
1. Double-click `start_all.bat` to start both servers
   - Or run `start_api_server.bat` first, then `start_frontend.bat` in separate windows

**Linux/Mac:**
1. Make scripts executable: `chmod +x start_api_server.sh start_frontend.sh`
2. Run `./start_api_server.sh` in one terminal
3. Run `./start_frontend.sh` in another terminal

### Option 2: Manual Setup

#### Step 1: Backend Setup (Python - FastAPI)

1. Create a virtual environment (recommended):
```bash
python -m venv .venv
.venv\Scripts\activate  # Windows
# or
source .venv/bin/activate  # Linux/Mac
```

2. Install dependencies:
```bash
pip install -r requirements.txt
python -m spacy download en_core_web_sm
```

3. Start the REST API server:
```bash
python -m uvicorn api_server:app --reload --port 8002
```

You should see:
```
INFO:     Uvicorn running on http://127.0.0.1:8002
INFO:     Model loaded successfully
```

**Verify the server is running:**
- Open `http://localhost:8002/api/health` in your browser
- You should see: `{"status":"ok","message":"API is running"}`

#### Step 2: Frontend Setup (React)

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies (first time only):
```bash
npm install
```

3. Start development server:
```bash
npm run dev
```

4. Open browser at `http://localhost:5173`

> **Important:** The frontend expects the API server to be running on `http://localhost:8002`. Make sure to start the backend first!

### Troubleshooting

**"Cannot connect to the API server" error:**
1. Check if the API server is running: visit `http://localhost:8002/api/health`
2. If not running, start it with: `python -m uvicorn api_server:app --reload --port 8002`
3. Make sure port 8002 is not being used by another application
4. Check the terminal where you started the API server for any error messages

**Port already in use:**
- Find what's using port 8002: `netstat -ano | findstr :8002` (Windows) or `lsof -i :8002` (Linux/Mac)
- Stop that process, or change the port in `start_api_server.bat` and update `frontend/vite.config.ts` proxy target to match

## 🎨 Features

### Backend (Python)
- ✅ PDF/DOCX text extraction
- ✅ Skill detection from predefined list
- ✅ Education parsing
- ✅ Experience years estimation
- ✅ Sentence transformer embeddings (all-MiniLM-L6-v2)
- ✅ Cosine similarity matching
- ✅ Neat PDF report export
- ✅ FastAPI endpoint that processes uploaded resumes only

### Frontend (React)
- ✅ Drag-and-drop file upload
- ✅ Job description input
- ✅ Match score filtering
- ✅ Candidate ranking display
- ✅ Detailed candidate view modal
- ✅ Color-coded match badges
- ✅ Loading states
- ✅ Empty states
- ✅ Responsive design
- ✅ Live connection to backend-only candidate data

## 🔌 API Endpoint

| Method | Endpoint              | Description                               |
|--------|-----------------------|-------------------------------------------|
| POST   | `/api/process-resumes` | Accepts PDF/DOCX uploads + job description, returns ranked candidates containing skills, education, and experience extracted **only** from the uploaded files. |

## 🔧 Technologies

### Backend
- Python 3.x
- Streamlit (legacy UI)
- sentence-transformers (BERT embeddings)
- spaCy (NLP)
- pdfplumber (PDF extraction)
- docx2txt (DOCX extraction)
- pandas (data handling)

### Frontend
- React 19
- TypeScript
- Tailwind CSS v4
- shadcn/ui components
- Vite
- Lucide React icons

## 📊 How It Works

1. **Upload**: HR uploads candidate resumes (PDF/DOCX)
2. **Extract**: System extracts text from documents
3. **Parse**: NLP identifies skills, education, experience
4. **Embed**: Converts resume and job description to vector embeddings
5. **Match**: Computes cosine similarity between embeddings
6. **Rank**: Sorts candidates by match score
7. **Display**: Shows ranked results with detailed information

## 🎯 Use Cases

- **Recruitment**: Screen hundreds of resumes quickly
- **HR Tech**: Automate initial candidate filtering
- **ATS Integration**: Can be integrated into applicant tracking systems
- **Talent Matching**: Match candidates to multiple job openings

## 🔮 Future Enhancements

- [ ] Connect frontend to Python backend via REST API
- [ ] Real-time processing
- [ ] Custom skill lists
- [ ] Multiple job description support
- [ ] Candidate comparison view
- [ ] Email integration
- [ ] Advanced filtering (location, salary, etc.)
- [ ] Interview scheduling

## 📝 License

This is a demo project for learning AI + NLP applications in HR tech.

## 👥 Contributing

This is a mini-project for educational purposes. Feel free to fork and enhance!