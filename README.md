# LSH Predictor

**LSH Predictor** är en mobilförst webapplikation för live klinisk prediktionslek. Designad för snabba, enkla deltagarinteraktioner vid presentationer eller workshoppar med kliniska fall.

- Plattform: React + TypeScript + Vite
- UI-bibliotek: MUI
- Kryptografi: Web Crypto API (AES-GCM + PBKDF2)
- URL-delning: krypterat payload i hash (`#/...`) med `lz-string`-kompression
- Deployment: GitHub Pages (repo-baserad `base: '/lsh/'`)

---

## 🧩 Användningsområde

1. Admin skapar session och fall:
   - fallnummer + automatisk `Fall 1`, `Fall 2`...
   - preop-bilder: Ja/Nej
   - utfallet (success/fail) lagras i krypterad payload
2. Admin genererar deltagar-länk eller QR-kod
3. Deltagare öppnar länk på mobil:
   - introduktionsskärm med startknapp
   - anger namn
   - fyller i gissningar med sliders (`0–100`, utgångspunkt 50)
   - gissningar sparas i `localStorage`
4. Låser upp resultat med kod
   - visas fallresultat per case
   - färgindikatorer + poäng (simple + Brier)

---

## 📦 Funktioner

### Admin-läge

- Case-hantering (lägg till / ta bort)
- Preop-bilder: Ja / Nej
- Outcome: success / fail (grön/röd toggle)
- Sessionstitel (valfri) för att skilja körningar
- Generera länk: `https://<host>/lsh/#<payload>`
- QR-kod generering
- Import/Export JSON (klar/komplett)
- Lokal autosparning (`localStorage`) av admin-data

### Deltagarläge

- Mobil-first layout med `Container maxWidth='sm'`
- Startskärm med introbild och `Starta`-knapp
- Preop + postop gissningskort:
  - `Preop bilder (gissning)` scaler 0–100
  - `Postop/perop bilder (gissning)` scaler 0–100
  - utgångspunkt 50%
  - text + icon-status (grön / gul / röd)
- Progressindikator i sticky bar: `x/y` fyllda
- Automatisk lokal lagring (så att refresh återställer svar)
- Unlock med passphrase
- Resultat (per case): guess, outcome, simple score, Brier score

### Kryptografi

- Admin passphrase -> PBKDF2 -> AES-GCM nyckel
- Data lagras som:
  - synligt: case-lista inkl preop-flagga
  - krypterat: outcome-fakta
- URL-komprimering med `lz-string` (smal URL)
- Backward-compatible fallback för äldre `atob` format

---

## 🚀 Starta lokalt

1. installera

```bash
npm install
```

2. kör dev-server

```bash
npm run dev
```

3. öppna i webbläsare

- `http://localhost:5173/` (eller port som Vite skriver ut)

---

## 🛠️ Bygg och deploy

```bash
npm run build
npm run deploy
```

`package.json` innehåller:

- `predeploy: "npm run build"`
- `deploy: "gh-pages -d dist"`

Se till att `vite.config.ts` har

```ts
export default defineConfig({
  base: "/lsh/",
  plugins: [react()],
});
```

---

## 🧪 Test

- `npm run build` ska passera
- `npm run lint` om du lägger till lint-konfiguration
- Verifiera i browser:
  - admin-läge skapar länkar
  - deltagarläge med unlock + resultat

---

## 🧾 Filstruktur

- `src/App.tsx` - applikationsstatemachine + flow
- `src/components/` - komponenter, t.ex. `AdminCaseCard`, `ParticipantCaseCard`, `IntroCard`
- `src/types.ts` - gemensamma typer
- `public/` - `intro_image.png`, favicon etc.

---

## ✅ Noteringar

- Appen är designad för mobil: stora targets, vertikal layout, strömlinjeformat UI.
- Inga stora bilder i fallinnehåll (presenteras i PPT/externt).
- Ingen server back-end krävs; fullt i-browser med kryptering och lokal lagring.
