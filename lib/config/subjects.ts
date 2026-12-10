/**
 * EBook subject list
 * Keep this list short for now: only the main CSE and AI&ML subjects.
 * We can arrange these properly by semester and branch when the final list is ready.
 * Keep saved category names stable once students have uploaded materials.
 */

// Shared foundations used by both CSE and AI&ML students.
export const FOUNDATION_SUBJECTS = [
  "Mathematics",
  "Applied Physics",
  "Programming in C",
  "Python Programming",
] as const;

// The main Computer Science and Engineering (CSE) subjects.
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

// The major Artificial Intelligence and Machine Learning (AI&ML) subjects.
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
] as const;

export const CATEGORIES = [
  ...FOUNDATION_SUBJECTS,
  ...SECOND_YEAR_SUBJECTS,
  ...SPECIALISATION_SUBJECTS,
  "Misc",
] as const;

export type Category = (typeof CATEGORIES)[number];
