/**
 * EBook subject list
 * This is the one place to edit subjects shown on the Digital Shelf.
 * Subjects are grouped by semester and branch so the list stays manageable.
 * Keep the subject text stable after uploads begin: Supabase saves this value.
 */

export const LEGACY_CATEGORIES = [
  "Maths", "Physics", "ComputerAidedEngineeringDrawing(Caed)",
  "CRC(CareerReadinessClass)", "MechanicalEngineering",
  "ElectricalEngineering", "ProgrammingInC(PSC)",
] as const;

// Common foundation subjects taught across branches in Semesters 1–2.
export const FOUNDATION_SUBJECTS = [
  "Mathematics-I & II for CSE", "Applied Physics for CSE", "Applied Chemistry for CSE",
  "Principles of Programming Using C", "Introduction to Python Programming", "Web Programming",
  "Introduction to AI and Applications", "Computer-Aided Engineering Drawing (CAED)",
  "Basic Electronics", "Basic Electrical Engineering", "Communicative English",
  "Samskrutika Kannada", "Balake Kannada", "Indian Constitution", "Innovation and Design Thinking",
] as const;

// Shared CSE foundation/core subjects, mainly Semesters 3–4.
export const SECOND_YEAR_SUBJECTS = [
  "Mathematics for Computer Science", "Digital Design and Computer Organization",
  "Operating Systems", "Data Structures and Applications", "Data Structures Lab",
  "Object-Oriented Programming with Java", "Object-Oriented Programming with C++",
  "Data Analytics with R, Excel and Git", "Social Connect and Responsibility",
  "Analysis and Design of Algorithms", "Artificial Intelligence", "Microcontrollers",
  "Database Management Systems (DBMS)", "Discrete Mathematical Structures",
  "Optimization for Machine Learning", "Analysis and Design of Algorithms Lab",
  "MERN Stack Skill Lab", "MongoDB Skill Lab", "Julia Skill Lab", "Scala Skill Lab",
  "Biology for Engineers", "Universal Human Values",
] as const;

// CSE branch subjects and common advanced labs, Semesters 5–8.
export const CSE_ADVANCED_SUBJECTS = [
  "Software Engineering and Project Management", "Computer Networks", "Theory of Computation",
  "Web Technology Lab", "Research Methodology and IPR", "Unix", "Distributed Systems",
  "Cloud Computing", "Blockchain", "Compiler Design", "DevOps", "Mobile App Development",
  "Project Phase I", "Internet of Things (IoT)", "Parallel Computing", "UI/UX",
  "Cryptography and Network Security", "Major Project Phase II", "Data Security and Privacy",
  "Data Engineering and MLOps", "Technical Seminar", "Research and Industry Internship",
  "Major Project Work and Viva-Voce",
] as const;

// AI & ML branch subjects, Semesters 5–8.
export const AIML_SUBJECTS = [
  "Computer Vision", "Machine Learning", "Machine Learning Lab", "Generative AI",
  "Natural Language Processing (NLP)", "Machine Learning I", "Human-Centred AI",
  "Explainable AI", "PyTorch", "Deep Learning", "Reinforcement Learning", "Machine Learning II",
] as const;

// AI & Data Science branch subjects, Semesters 5–8.
export const AIDS_SUBJECTS = [
  "Data Visualization Lab", "Data Analytics Lab", "Business Intelligence",
  "Information Retrieval", "Time Series Analysis", "Big Data Analytics",
  "Exploratory Data Analysis", "Statistical Data Modeling", "Predictive Analytics",
  "IoT Analytics", "Business Analytics",
] as const;

// The upload form and subject filter both use these groups.
// If a subject moves, move it here; don't create a second copy of its name.
export const SUBJECT_GROUPS = [
  { label: "Common · Semesters 1–2", subjects: FOUNDATION_SUBJECTS },
  { label: "CSE Core · Semesters 3–4", subjects: SECOND_YEAR_SUBJECTS },
  { label: "CSE · Semesters 5–8", subjects: CSE_ADVANCED_SUBJECTS },
  { label: "AI & ML · Semesters 5–8", subjects: AIML_SUBJECTS },
  { label: "AI & Data Science · Semesters 5–8", subjects: AIDS_SUBJECTS },
  { label: "General / older category names", subjects: LEGACY_CATEGORIES },
  { label: "Other", subjects: ["Misc"] as const },
] as const;

export const CATEGORIES = SUBJECT_GROUPS.flatMap((group) => group.subjects);
export type Category = (typeof CATEGORIES)[number];
