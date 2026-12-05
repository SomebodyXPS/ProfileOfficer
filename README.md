# ProfileOfficer

**Live App:** [profileofficer.xps-global.site](https://profileofficer.xps-global.site/)

I built ProfileOfficer because almost every "free" online resume builder lets you spend 30 minutes typing everything out, only to hit you with a paywall or a mandatory sign-up screen the second you click Download.

ProfileOfficer is a local-first Resume & CV builder that runs completely in your browser. Everything saves automatically to your device using IndexedDB—no accounts, no watermarks, no subscriptions, and no server tracking.

## What You Can Do

- **Side-by-side live editor:** Tweak your contact info, summary, experience, education, skills, projects, and custom sections while watching the paper preview update live.
- **Switchable templates & styling:** Swap layouts, spacing, and typography settings anytime without retyping a single word.
- **Offline & private by default:** Your resumes autosave directly inside your browser's IndexedDB database, so your personal data never leaves your computer.
- **JSON backup & restore:** Export any resume as a `.json` file to keep a local backup or transfer it to another device, and import it back whenever you want.
- **Clean PDF export:** Uses print-ready styling so you can save straight to PDF from your browser's print dialog (`Ctrl+P` / `Cmd+P`) with clean margins.

## Built With

- React + TypeScript
- Vite
- Tailwind CSS
- IndexedDB (browser storage)

## Inside the Repo

```text
src/
├── components/   # Navbar, live ResumeSheet preview, templates & settings modals
├── db/           # IndexedDB setup and local document persistence
├── hooks/        # Debounced autosave hook
├── lib/          # Default starter data, schema checks, JSON import/export
├── pages/        # Home, Documents manager, and main Editor
└── types/        # TypeScript definitions for resume fields
```

---

*Built with too much tea and zero subscription traps. Go get that job!*