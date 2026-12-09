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
