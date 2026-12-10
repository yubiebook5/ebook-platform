import { createClient } from "@supabase/supabase-js";
import { CATEGORIES, type Category } from "@/lib/config/subjects";

// Keep these exports here so pages can import shared Supabase data in one place.
export { CATEGORIES };
export type { Category };

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabase = url && key ? createClient(url, key) : null;

export type Material = {
  id: string;
  title: string;
  description: string | null;
  category: Category;
  source_type: "file" | "link";
  material_type: "PDF" | "Notes" | "Question papers" | "Learning resources";
  source_url: string | null;
  storage_path: string | null;
  file_name: string | null;
  file_size_bytes?: number | null;
  uploaded_by: string;
  created_at: string;
};
