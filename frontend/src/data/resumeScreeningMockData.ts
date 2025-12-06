// Mock data for resume screening application

export const mockRootProps = {
  initialMinScore: 0.0,
  maxFileSize: 10485760,
  acceptedFileTypes: [".pdf", ".docx"] as const,
  apiEndpoint: "/api/process-resumes" as const
};

export const mockQuery = {
  rankedCandidates: [
    {
      id: "candidate-1" as const,
      fileName: "john_doe_resume.pdf" as const,
      matchScore: 0.87,
      skills: ["Python", "Machine Learning", "TensorFlow", "NLP", "Docker", "AWS"],
      education: ["B.Tech in Computer Science, MIT 2018", "Master of Science in AI, Stanford 2020"],
      experienceYears: 5
    },
    {
      id: "candidate-2" as const,
      fileName: "jane_smith_resume.pdf" as const,
      matchScore: 0.76,
      skills: ["Java", "React", "Node.js", "SQL", "Kubernetes"],
      education: ["Bachelor of Engineering, UC Berkeley 2019"],
      experienceYears: 4
    },
    {
      id: "candidate-3" as const,
      fileName: "alex_johnson_resume.docx" as const,
      matchScore: 0.65,
      skills: ["JavaScript", "React", "HTML", "CSS", "Data Analysis"],
      education: ["B.Sc Computer Science, University of Toronto 2020"],
      experienceYears: 3
    },
    {
      id: "candidate-4" as const,
      fileName: "maria_garcia_resume.pdf" as const,
      matchScore: 0.54,
      skills: ["Python", "Pandas", "NumPy", "Data Analysis", "SQL"],
      education: ["Master in Data Science, NYU 2021"],
      experienceYears: 2
    },
    {
      id: "candidate-5" as const,
      fileName: "robert_chen_resume.pdf" as const,
      matchScore: 0.42,
      skills: ["C++", "Java", "Azure", "Docker"],
      education: ["B.Tech in Software Engineering, IIT Delhi 2021"],
      experienceYears: 2
    }
  ],
  jobDescription: "We are looking for a Senior Machine Learning Engineer with 5+ years of experience in Python, TensorFlow, and NLP. Strong background in cloud platforms (AWS/Azure) and containerization (Docker/Kubernetes) required. Master's degree in Computer Science or related field preferred." as const
};