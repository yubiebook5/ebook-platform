# Manual editing guide

This guide is for making changes yourself in VS Code, without needing an AI tool to edit the project.

## 1. Open the project

- Open VS Code and choose **File → Open Folder**.
- Select the downloaded `ebook-platform` folder.
- Choose **Terminal → New Terminal**.
- First time only, run `npm install`.
- Start the local site with `npm run dev` and visit http://localhost:3000.

Keep the terminal open while you work. Save a file and refresh the browser to see most changes.

## 2. Find the right file

- Homepage words and buttons: `app/page.tsx`
- Digital Shelf: `app/library/page.tsx`
- Subject choices: `lib/config/subjects.ts`
- Physical book catalogue: `app/catalogue/page.tsx`
- Login and sign-up: `app/login/page.tsx`
- Profile: `app/profile/page.tsx`
- Librarian page: `app/librarian/page.tsx`
- Website styling: `app/globals.css`

The page files contain both the layout and the code that makes buttons work. If you only want to change colours, sizes or spacing, start with the CSS file.

## 3. Change the subject list

Open `lib/config/subjects.ts`. The options are split into sections:

- `LEGACY_CATEGORIES` — original categories already used by the site.
- `FOUNDATION_SUBJECTS` — first-year common subjects.
- `SECOND_YEAR_SUBJECTS` — third- and fourth-semester core subjects.
- `SPECIALISATION_SUBJECTS` — later-year and branch/elective subjects.
- `Misc` — catch-all option at the end.

Add a new subject as a quoted item followed by a comma. Keep its spelling consistent. **Supabase also checks allowed category names**, so add the same subject to the `reading_materials_category_check` constraint in Supabase before uploading with it. Don't casually rename a subject that already has uploaded resources.

## 4. Change the look of a page

Open `app/globals.css` and press **Ctrl + F** to search for a class name used on that page:

- `.topbar` — top navigation.
- `.hero` — large page introduction.
- `.resource-card` — Digital Shelf resource cards.
- `.results-line` — resource count, search and sorting row.
- `.button-primary` — main action buttons.
- `:root[data-theme="dark"]` — dark-theme styling.

Change one thing at a time. Check both light and dark themes and a narrow/mobile window. If the same CSS selector appears more than once, the later rule normally wins.

## 5. Change text or buttons

Open the page file and use **Ctrl + F** to find the exact text shown on the website. Change the text, but leave the surrounding JSX in place. For a button, check both its visible label and its `onClick` or `href`; one is the label and the other makes it work.

## 6. Check your work

Run these commands before pushing:

```bash
npm run lint
npm run build
```

Fix errors first. Commit and push your changes to GitHub `main`. Vercel starts a deployment after the push. Wait until it says **Ready**, then check the live site.

## 7. Keep these safe

- Never commit `.env.local`, passwords, API secrets or Supabase service-role keys.
- Don't delete database tables or storage buckets to fix a page.
- Don't remove authentication checks or Row Level Security policies to make an upload work.
- Don't move files inside `app` unless you also mean to change the website URL.
- If a change touches Supabase data, check database policies and test with a normal student account.
