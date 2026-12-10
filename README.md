# EBook — Student Knowledge Exchange

A student-powered library for notes, books and engineering study material. Visitors can browse published resources. Students sign in to upload or vote on material.

## Tech used

- Next.js + TypeScript — website pages and behaviour.
- Supabase — sign-in, database and uploaded files.
- Vercel — hosts the live website and builds it after GitHub changes.

## Run it on your computer

1. Install Node.js 20.9 or newer.
2. Open this repository in VS Code.
3. Open **Terminal → New Terminal**.
4. Run `npm install` to install the packages.
5. Copy `.env.example` and rename the copy to `.env.local`.
6. Add the Supabase URL and publishable/anon key to `.env.local`.
7. Run `npm run dev` and open http://localhost:3000.

Never upload `.env.local` to GitHub. Never put a Supabase service-role or secret key in a `NEXT_PUBLIC_` variable.

## Where to edit things

| What you want to change | File to open |
| --- | --- |
| Homepage text, buttons and book artwork | `app/page.tsx` |
| Digital Shelf, search, filters, sorting, uploads and upvotes | `app/library/page.tsx` |
| Subject list shown in uploads | `lib/config/subjects.ts` |
| Physical Book Catalogue and reservations | `app/catalogue/page.tsx` |
| Login and sign-up | `app/login/page.tsx` |
| Student profile | `app/profile/page.tsx` |
| Librarian tools | `app/librarian/page.tsx` |
| Colours, spacing, buttons and responsive layout | `app/globals.css` |
| Supabase connection and shared data types | `lib/supabase.ts` |
| Browser title and shared page setup | `app/layout.tsx` |
| Light/dark theme switch | `components/theme-provider.tsx` |

## Before you edit

- The `app` folder controls pages. A folder name becomes part of the website URL, so don't move page folders casually.
- The `lib` folder holds shared code and settings. The subject list is now separate from the page code.
- Search `app/globals.css` for a class name before adding a new CSS rule. Some older styles have later overrides, so check all matches first.
- Subject names are saved in Supabase. Add a subject in `lib/config/subjects.ts` **and** update the `reading_materials_category_check` database constraint. See [the manual editing guide](docs/MANUAL_EDITING.md).
- Don't rename a category after students have used it unless you also migrate existing resource rows in Supabase.

## Useful commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the local website |
| `npm run lint` | Check code for common issues |
| `npm run build` | Check the production build |
| `npm run start` | Run the built website locally |

Run `npm run lint` and `npm run build` before pushing a larger change.

## Supabase

Main tables: `profiles`, `reading_materials`, `library_books`, `book_reservations`, `library_loans`, `book_requests` and `reading_material_upvotes`. The `study-materials` Storage bucket holds uploaded study files. Public reading is enabled; uploading requires a signed-in user. Supported uploads are PDF, EPUB, TXT, DOC and DOCX, up to 50 MB per file.

## Deployment

GitHub's `main` branch is connected to Vercel. Pushing a commit starts a deployment, but it is only live after the production deployment reaches **Ready**.

Live website: https://bmsebook.vercel.app
