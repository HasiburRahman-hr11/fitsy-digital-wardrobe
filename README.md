# ✦ Fitsy — Your Digital Wardrobe

> **Your style. Your wardrobe. Your rules.**
>
> A premium, local-first digital wardrobe and outfit-styling experience. Organise what you own, build looks, discover combinations and plan what to wear — while keeping your wardrobe data on your device.

<p align="center">
  <img src="public/favicon.svg" alt="Fitsy logo" width="76" />
</p>

<!-- Replace these placeholders with screenshots from your running application. -->
<p align="center">
  <img src="docs/screenshots/fitsy-dashboard.png" alt="Fitsy dashboard preview" width="100%" />
</p>

<p align="center">
  <em>Personal style, organised in one thoughtful space.</em>
</p>

---

## ✨ What is Fitsy?

Fitsy is a digital wardrobe and outfit planner built for people who want to make more of the clothes they already own. It brings wardrobe organisation, outfit building, local outfit recommendations and calendar planning into one responsive interface.

The project is designed around a **local-first approach**: wardrobe records and clothing images are stored in the browser with IndexedDB. There is no account setup, hosted backend, external AI service or API key required to use the core application.

## 🚀 Features

### 👕 Your wardrobe, finally organised

- Add, edit, duplicate and remove clothing items.
- Upload JPG, PNG and WebP images (up to 12 MB); images are resized in the browser.
- Organise pieces by category, subcategory, colour, brand, season and occasion.
- Add notes and mark favourite pieces.
- Search by item name, brand, category or subcategory.
- Filter and sort your collection, with grid and list views.

### 🎨 Outfit Studio

- Compose looks with six slots: headwear, outerwear, top, bottom, footwear and accessories.
- Add pieces using drag-and-drop or tap-to-add.
- Replace and remove pieces as you experiment.
- Preview a composition, flat-lay and outfit summary.
- Save outfit details such as name, description, occasion, season, style and tags.
- Export an outfit image as PNG.
- Use `Ctrl/Cmd + S` to save while working in the studio.

### ✨ Smart Outfit Generator

- Generate outfit ideas from the pieces in your own wardrobe.
- Refine suggestions by occasion, season and style.
- Use local, deterministic recommendation rules for category coverage, colour compatibility and seasonal/occasion suitability.
- No AI API or paid recommendation service is involved.

### ❤️ Saved Outfits

- Keep your favourite combinations in one place.
- Search and filter saved looks.
- Open outfit details, duplicate a look or load it back into Outfit Studio.

### 🗓️ Outfit Calendar

- Browse a monthly calendar.
- Schedule saved outfits for specific dates.
- Add notes to a planned look and remove plans when needed.

### 🪄 Style Inspiration

- Explore bundled style directions, colour palettes and outfit formulas.
- Browse ideas such as Minimal, Streetwear, Old Money, Smart Casual and Scandinavian.
- Use an inspiration style as a starting point for outfit generation.

### 🔒 Local data, backup and restore

- Store wardrobe items, image Blobs, outfits and calendar entries in IndexedDB.
- Keep profile preferences locally in the browser.
- Export a ZIP backup containing your data and images.
- Import and validate a Fitsy backup; records are merged by ID rather than clearing unrelated records.
- Load built-in demo data to explore the app without entering everything manually.

## 🧰 Built with

| Technology | Role |
|---|---|
| [Next.js 16](https://nextjs.org/) | App Router and application framework |
| [React 19](https://react.dev/) | Component-based UI |
| [TypeScript](https://www.typescriptlang.org/) | Typed application models and logic |
| [Tailwind CSS 4](https://tailwindcss.com/) | Styling foundation |
| [Framer Motion](https://www.framer.com/motion/) | UI transitions and interaction animation |
| [Zustand](https://zustand-demo.pmnd.rs/) | Lightweight client state |
| [Dexie](https://dexie.org/) | IndexedDB data layer |
| [JSZip](https://stuk.github.io/jszip/) | ZIP backup and restore |
| [Lucide React](https://lucide.dev/) | Interface icons |
| [Vitest](https://vitest.dev/) | Unit testing |
| [Playwright](https://playwright.dev/) | Browser testing setup |

## ⚡ Get started

### Requirements

- Node.js **20.9+** (Node.js 22 recommended)
- npm **10+**

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/fitsy.git
cd fitsy
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🧪 Explore with demo data

Want to see Fitsy in action right away?

1. Start the app using the steps above.
2. Open **Settings**.
3. Select **Load demo data** and confirm.
4. Explore the sample wardrobe, saved outfits and upcoming calendar plans.

The demo pack includes:

- **24** sample clothing records.
- **8** ready-made outfits.
- **6** upcoming calendar entries.
- Locally generated SVG sample artwork stored as image Blobs.

Demo records use stable `demo-*` IDs. Loading the sample pack again refreshes those demo records rather than creating duplicates. Existing non-demo records and profile preferences are left untouched. The artwork is illustrative placeholder art, not product photography.

## 🧑‍💻 Useful commands

| Command | Description |
|---|---|
| `npm run dev` | Start the local development server |
| `npm run build` | Create a production build |
| `npm run start` | Run the production server |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript checks |
| `npm test` | Run Vitest unit tests |
| `npm run test:watch` | Run Vitest in watch mode |
| `npm run e2e` | Run Playwright browser tests |

If Playwright's Chromium browser is not installed yet, run:

```bash
npx playwright install chromium
```

## 🏗️ Project structure

```text
fitsy/
├── public/
│   └── favicon.svg
├── src/
│   ├── app/
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   └── fitsy-app.tsx
│   ├── lib/
│   │   ├── backup.ts
│   │   ├── db.ts
│   │   ├── demo-data.ts
│   │   └── recommendations.ts
│   ├── store/
│   │   └── use-app-store.ts
│   └── types/
│       └── index.ts
├── tests/
├── e2e/
├── package.json
└── README.md
```

### A quick architecture tour

- **`src/app/`** — Next.js App Router entry point, metadata and global styles.
- **`src/components/fitsy-app.tsx`** — Main client application and its page experiences.
- **`src/lib/db.ts`** — Dexie database schema and settings persistence.
- **`src/lib/recommendations.ts`** — Local outfit recommendation and colour-compatibility logic.
- **`src/lib/backup.ts`** — ZIP backup export and import.
- **`src/lib/demo-data.ts`** — Repeatable sample wardrobe, outfits and calendar data.
- **`src/store/`** — Zustand application state.
- **`src/types/`** — Shared TypeScript domain models.
- **`tests/` and `e2e/`** — Unit and browser-test setup.

## 🛡️ Privacy & data notes

Fitsy is designed to work without a user account or remote application backend. The wardrobe data and image Blobs are saved in the browser's IndexedDB database (`fitsy-local-wardrobe`). The application does not need an external image host, AI provider, analytics service or API key for its core features.

Because the data lives in browser storage, clearing site data or using certain browser-cleanup tools can remove your wardrobe. **Use Settings → Export ZIP regularly** and keep the backup somewhere secure. A backup contains personal wardrobe information and images, so treat it as private data.

## 📌 Current scope & limitations

- Outfit suggestions are rule-based and deterministic, not AI-generated personal styling advice.
- There is no automatic AI background removal or dedicated manual crop editor.
- Uploaded images are resized in the browser; transparent PNG uploads are supported.
- Drag-and-drop is available in the Outfit Studio picker, with tap-to-add as a touch-friendly alternative.
- The demo artwork is generated locally for testing and should not be mistaken for real garment photography.

## 🗺️ Roadmap ideas

Potential directions for future iterations:

- More advanced wardrobe insights and wear-frequency tracking.
- Additional outfit rules and user-defined styling constraints.
- More export formats and printable wardrobe reports.
- Optional installable PWA experience.
- Expanded accessibility and end-to-end test coverage.

## 🤝 Contributing

Ideas, bug reports and improvements are welcome. For a change, consider opening an issue first to describe the problem or proposal, then submit a focused pull request with a clear explanation and relevant test coverage.

## 📄 License

No open-source license has been assigned yet. Until a license is added to this repository, all rights are reserved by the project owner. Dependencies remain subject to their respective licenses.

---

<p align="center">
  <strong>Fitsy</strong> · Make more of what you already own.
</p>
