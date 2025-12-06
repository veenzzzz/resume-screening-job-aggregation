# Resume Screening Bot - Frontend

A modern React-based frontend for the AI-powered Resume Screening Bot that helps HR teams efficiently screen and rank candidates.

## Features

- **Multi-file Resume Upload**: Drag-and-drop or browse to upload multiple PDF/DOCX files
- **Job Description Input**: Paste job descriptions to match against candidate resumes
- **AI-Powered Matching**: Uses NLP and machine learning to rank candidates by fit
- **Match Score Filtering**: Adjustable threshold to filter candidates by minimum match score
- **Detailed Candidate View**: Expandable cards showing skills, education, and experience
- **Color-Coded Badges**: Visual indicators for match quality (Top/Strong/Good/Fair/Weak)
- **Export to PDF**: Download a neat report-ready candidate ranking
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Tech Stack

- **React 19** with TypeScript
- **Tailwind CSS v4** for styling
- **shadcn/ui** component library
- **Vite** for fast development and building
- **Lucide React** for icons

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager

### Installation

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and visit: `http://localhost:5173`

### Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## Project Structure

```
frontend/
├── src/
│   ├── components/          # React components
│   │   ├── ui/             # shadcn UI components
│   │   ├── ResumeScreeningApp.tsx
│   │   ├── FileUploadZone.tsx
│   │   ├── CandidateCard.tsx
│   │   ├── CandidateDetailModal.tsx
│   │   ├── MatchBadge.tsx
│   │   └── EmptyState.tsx
│   ├── types/              # TypeScript type definitions
│   │   ├── enums.ts
│   │   └── schema.ts
│   ├── utils/              # Utility functions
│   │   └── formatters.ts
│   ├── data/               # Mock data
│   │   └── resumeScreeningMockData.ts
│   ├── App.tsx             # Main app component
│   └── index.css           # Global styles and theme
├── public/                 # Static assets
└── package.json
```

## Integration with Backend

The frontend is designed to work with the Python backend located in the parent directory. To connect them:

1. The backend should expose REST API endpoints for:
   - POST `/api/process-resumes` - Upload and process resumes
   - POST `/api/export-pdf` - Generate a PDF report of ranked candidates

2. Update the `apiEndpoint` prop in `ResumeScreeningApp` to point to your backend URL

3. Currently uses mock data for demonstration. Replace with actual API calls in production.

## Customization

### Theme Colors

Edit `src/index.css` to customize the color palette:
- Primary colors (blue tones)
- Success colors (green for high matches)
- Warning colors (amber for medium matches)
- Danger colors (red for low matches)

### Match Score Thresholds

Adjust the match level thresholds in `src/utils/formatters.ts`:
```typescript
export const getMatchLevel = (score: number): MatchLevel => {
  if (score >= 0.8) return MatchLevel.TOP;
  if (score >= 0.6) return MatchLevel.STRONG;
  // ... customize as needed
};
```

## License

This project is part of the Resume Screening Bot system.