/**
 * EBook subject list
 * This is the one place to edit subjects shown in the Digital Shelf upload form.
 * Keep names stable after students start uploading files: Supabase saves this text.
 */
export const LEGACY_CATEGORIES = [
  "Maths", "Physics", "ComputerAidedEngineeringDrawing(Caed)",
  "CRC(CareerReadinessClass)", "MechanicalEngineering",
  "ElectricalEngineering", "ProgrammingInC(PSC)",
] as const;

// First year: common subjects from the Physics and Chemistry cycles.
export const FOUNDATION_SUBJECTS = [
  "Mathematics-I & II for CSE", "Applied Physics for CSE", "Applied Chemistry for CSE",
  "Principles of Programming Using C", "Introduction to Python Programming", "Web Programming",
  "Introduction to AI and Applications", "Computer-Aided Engineering Drawing (CAED)",
  "Basic Electronics", "Basic Electrical Engineering", "Communicative English",
  "Samskrutika Kannada", "Balake Kannada", "Indian Constitution", "Innovation and Design Thinking",
] as const;

// Second year: shared computing and mathematics subjects.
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

// Third and fourth year: CSE, AI&ML and AI&DS specialisation subjects.
export const SPECIALISATION_SUBJECTS = [
  "Software Engineering and Project Management", "Computer Networks", "Theory of Computation",
  "Web Technology Lab", "Data Visualization Lab", "Data Analytics Lab",
  "Research Methodology and IPR", "Unix", "Computer Vision", "Distributed Systems",
  "Business Intelligence", "Information Retrieval", "Cloud Computing", "Machine Learning",
  "Machine Learning Lab", "Blockchain", "Compiler Design", "DevOps", "Generative AI",
  "Mobile App Development", "Project Phase I", "Natural Language Processing (NLP)",
  "Machine Learning I", "Time Series Analysis", "Human-Centred AI", "PyTorch",
  "Explainable AI", "Big Data Analytics", "Exploratory Data Analysis", "UI/UX",
  "Internet of Things (IoT)", "Parallel Computing", "Cryptography and Network Security",
  "Deep Learning", "Major Project Phase II", "Reinforcement Learning", "Machine Learning II",
  "Data Security and Privacy", "Data Engineering and MLOps", "Statistical Data Modeling",
  "Predictive Analytics", "IoT Analytics", "Business Analytics", "Technical Seminar",
  "Research and Industry Internship", "Major Project Work and Viva-Voce",
] as const;

// Keep Misc at the end for anything that does not fit the subject list.
export const CATEGORIES = [
  ...LEGACY_CATEGORIES,
  ...FOUNDATION_SUBJECTS,
  ...SECOND_YEAR_SUBJECTS,
  ...SPECIALISATION_SUBJECTS,
  "Misc",
] as const;

export type Category = (typeof CATEGORIES)[number];
