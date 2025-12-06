# Quick Start Guide

## 🚀 Fastest Way to Get Started

### For Windows Users:

1. **First Time Setup:**
   ```bash
   # Install Python dependencies
   pip install -r requirements.txt
   python -m spacy download en_core_web_sm
   
   # Install frontend dependencies
   cd frontend
   npm install
   cd ..
   ```

2. **Start the Application:**
   - **Option A:** Double-click `start_all.bat` (starts both servers)
   - **Option B:** 
     - Double-click `start_api_server.bat` (starts API server)
     - Then double-click `start_frontend.bat` (starts frontend)

3. **Access the Application:**
   - Frontend: http://localhost:5173
   - API Health Check: http://localhost:8002/api/health

### For Linux/Mac Users:

1. **First Time Setup:**
   ```bash
   # Install Python dependencies
   pip install -r requirements.txt
   python -m spacy download en_core_web_sm
   
   # Install frontend dependencies
   cd frontend
   npm install
   cd ..
   
   # Make scripts executable
   chmod +x start_api_server.sh start_frontend.sh
   ```

2. **Start the Application:**
   ```bash
   # Terminal 1: Start API server
   ./start_api_server.sh
   
   # Terminal 2: Start frontend
   ./start_frontend.sh
   ```

3. **Access the Application:**
   - Frontend: http://localhost:5173
   - API Health Check: http://localhost:8002/api/health

## ✅ Verify Everything is Working

1. **Check API Server:**
   - Open: http://localhost:8002/api/health
   - Should see: `{"status":"ok","message":"API is running"}`

2. **Check Frontend:**
   - Open: http://localhost:5173
   - Should see the Resume Screening interface

3. **Test Upload:**
   - Upload a PDF resume
   - Enter a job description
   - Click "Process & Rank Candidates"
   - Should see ranked results

## 🐛 Common Issues

### Issue: "Cannot connect to the API server"

**Solution:**
1. Make sure the API server is running
2. Check terminal for errors
3. Verify port 8002 is not in use
4. Try accessing http://localhost:8002/api/health directly

### Issue: "Failed to extract text from PDF"

**Solution:**
1. Make sure the PDF has selectable text (not just images)
2. Try a different PDF file
3. Check the terminal for detailed error messages

### Issue: Port 8002 already in use

**Solution:**
1. Find what's using port 8002: `netstat -ano | findstr :8002` (Windows) or `lsof -i :8002` (Linux/Mac)
2. Stop that process, or change the port in `start_api_server.bat` (Windows) / `start_api_server.sh` (Linux/Mac) and update `frontend/vite.config.ts` proxy target

## 📝 Manual Commands

If scripts don't work, use these commands:

**API Server:**
```bash
python -m uvicorn api_server:app --reload --port 8002
```

**Frontend:**
```bash
cd frontend
npm run dev
```

## 🎯 Next Steps

1. Upload multiple resumes
2. Enter a detailed job description
3. View ranked candidates
4. Export results to PDF


