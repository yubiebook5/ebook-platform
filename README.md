# EBook — Student Knowledge Exchange

A student-powered library for notes, books, and engineering study material. Public visitors can browse and open published resources; signing in is required to upload files or links.

## Stack

- Next.js App Router + TypeScript
- Supabase Auth, Postgres, Row Level Security, and Storage
- Vercel deployment

## Local setup

1. Install Node.js 20.9 or newer.
2. Install dependencies: `npm install`
3. Copy `.env.example` to `.env.local`.
4. Set the Supabase project URL and publishable key in `.env.local`.
5. Start the app: `npm run dev`

## Environment variables

- `NEXT_PUBLIC_SUPABASE_URL`: Supabase project API URL.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Supabase publishable key (or legacy anon key).

Never put a Supabase service-role or secret key in a browser-exposed variable.

## Supabase configuration

The connected Supabase project has the EBook schema and Storage bucket provisioned:

- `profiles`: user display names
- `reading_materials`: material metadata, category, source, uploader and publication state
- `study-materials`: public bucket for supported study files

The eight category identifiers are intentionally stable:
`Maths`, `Physics`, `ComputerAidedEngineeringDrawing(Caed)`, `CRC(CareerReadinessClass)`, `MechanicalEngineering`, `ElectricalEngineering`, `ProgrammingInC(PSC)`, and `Misc`.

Public reading is enabled by database/storage policy. Inserts and file uploads require an authenticated user and uploads are scoped to that user's UUID folder. Supported uploads: PDF, EPUB, TXT, DOC, DOCX; maximum 50 MB.

## Scripts

- `npm run dev` — local development
- `npm run build` — production build
- `npm run start` — serve production build
- `npm run lint` — lint source

## Deployment

Connect this repository to Vercel and add the two environment variables above for Production, Preview, and Development. Vercel will build using the Next.js preset.
