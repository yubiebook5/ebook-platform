/**
 * EBook subject list
 * This is the one place to edit subjects shown in the Digital Shelf upload form.
 * Keep names stable after students start uploading files: Supabase saves this text.
 */

// Keep the main subjects students are most likely to share.
// Add the smaller subjects and lab papers later when the final list is ready.
export const FOUNDATION_SUBJECTS = [
  "Mathematics",
  "Applied Physics",
  "Applied Chemistry",
  "Programming in C",
  "Python Programming",
  "Computer-Aided Engineering Drawing (CAED)",
  "Basic Electrical and Electronics",
  "Communicative English",
  "Indian Constitution and Human Values",
] as const;

// Main CSE subjects.
export const SECOND_YEAR_SUBJECTS = [
  "Data Structures",
  "Design and Analysis of Algorithms",
  "Database Management Systems (DBMS)",
  "Operating Systems",
  "Computer Organization and Architecture",
  "Discrete Mathematics",
  "Object-Oriented Programming",
  "Computer Networks",
  "Software Engineering",
  "Theory of Computation",
  "Web Technology",
] as const;

// Main AI&ML subjects, along with the major shared advanced topics.
export const SPECIALISATION_SUBJECTS = [
  "Artificial Intelligence",
  "Machine Learning",
  "Deep Learning",
  "Natural Language Processing (NLP)",
  "Computer Vision",
  "Data Analytics",
  "Big Data Analytics",
  "Generative AI",
  "Reinforcement Learning",
  "Cloud Computing",
  "Cybersecurity",
  "Internet of Things (IoT)",
] as const;

// Keep the older category names available for existing uploads.
// Misc stays at the end for anything that does not fit the list above.
export const CATEGORIES = [
  "Maths",
  "Physics",
  "ComputerAidedEngineeringDrawing(Caed)",
  "CRC(CareerReadinessClass)",
  "MechanicalEngineering",
  "ElectricalEngineering",
  "ProgrammingInC(PSC)",
  ...FOUNDATION_SUBJECTS,
  ...SECOND_YEAR_SUBJECTS,
  ...SPECIALISATION_SUBJECTS,
  "Misc",
] as const;

export type Category = (typeof CATEGORIES)[number];
