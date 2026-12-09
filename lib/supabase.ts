import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabase = url && key ? createClient(url, key) : null;

export const CATEGORIES = [
  "Maths",
  "Physics",
  "ComputerAidedEngineeringDrawing(Caed)",
  "CRC(CareerReadinessClass)",
  "MechanicalEngineering",
  "ElectricalEngineering",
  "ProgrammingInC(PSC)",
  "Mathematics-I & II for CSE",
  "Applied Physics for CSE",
  "Applied Chemistry for CSE",
  "Principles of Programming Using C",
  "Introduction to Python Programming",
  "Web Programming",
  "Introduction to AI and Applications",
  "Computer-Aided Engineering Drawing (CAED)",
  "Basic Electronics",
  "Basic Electrical Engineering",
  "Communicative English",
  "Samskrutika Kannada",
  "Balake Kannada",
  "Indian Constitution",
  "Innovation and Design Thinking",
  "Mathematics for Computer Science",
  "Digital Design and Computer Organization",
  "Operating Systems",
  "Data Structures and Applications",
  "Data Structures Lab",
  "Object-Oriented Programming with Java",
  "Object-Oriented Programming with C++",
  "Data Analytics with R, Excel and Git",
  "Social Connect and Responsibility",
  "Analysis and Design of Algorithms",
  "Artificial Intelligence",
  "Microcontrollers",
  "Database Management Systems (DBMS)",
  "Discrete Mathematical Structures",
  "Optimization for Machine Learning",
  "Analysis and Design of Algorithms Lab",
  "MERN Stack Skill Lab",
  "MongoDB Skill Lab",
  "Julia Skill Lab",
  "Scala Skill Lab",
  "Biology for Engineers",
  "Universal Human Values",
  "Software Engineering and Project Management",
  "Computer Networks",
  "Theory of Computation",
  "Web Technology Lab",
  "Data Visualization Lab",
  "Data Analytics Lab",
  "Research Methodology and IPR",
  "Unix",
  "Computer Vision",
  "Distributed Systems",
  "Business Intelligence",
  "Information Retrieval",
  "Cloud Computing",
  "Machine Learning",
  "Machine Learning Lab",
  "Blockchain",
  "Compiler Design",
  "DevOps",
  "Generative AI",
  "Mobile App Development",
  "Project Phase I",
  "Natural Language Processing (NLP)",
  "Machine Learning I",
  "Time Series Analysis",
  "Human-Centred AI",
  "PyTorch",
  "Explainable AI",
  "Big Data Analytics",
  "Exploratory Data Analysis",
  "UI/UX",
  "Internet of Things (IoT)",
  "Parallel Computing",
  "Cryptography and Network Security",
  "Deep Learning",
  "Major Project Phase II",
  "Reinforcement Learning",
  "Machine Learning II",
  "Data Security and Privacy",
  "Data Engineering and MLOps",
  "Statistical Data Modeling",
  "Predictive Analytics",
  "IoT Analytics",
  "Business Analytics",
  "Technical Seminar",
  "Research and Industry Internship",
  "Major Project Work and Viva-Voce",
  "Misc",
] as const;

export type Category = (typeof CATEGORIES)[number];

export type Material = {
  id: string;
  title: string;
  description: string | null;
  category: Category;
  source_type: "file" | "link";
  material_type: "PDF" | "Notes";
  source_url: string | null;
  storage_path: string | null;
  file_name: string | null;
  file_size_bytes?: number | null;
  uploaded_by: string;
  created_at: string;
};
