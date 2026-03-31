# LSH Prediction Game

Mobilanpassad webbapp för ett prediktionsspel kring kliniska fall. Admin skapar en session, deltagare gör sannolikhetsgissningar (0-100%), och utfall låses upp med kod.

## Länkar

- Skarp app (GitHub Pages): https://gforge.github.io/lsh/
- GitHub-repo: https://github.com/gforge/lsh

## Teknik

- React + TypeScript + Vite
- MUI (Material UI)
- Kryptering i webbläsaren med Web Crypto API (PBKDF2 + AES-GCM)
- URL-payload i hash med `lz-string`-komprimering

## Flöde

1. Adminläge (`?admin` i URL) används för att:

- sätta sessionstitel och låskod
- lägga till/ta bort fall
- ange om preop respektive perop/postop-bilder finns
- ange utfall (`Success`/`Fail`)
- generera deltagarlänk + QR-kod
- importera/exportera case-JSON

2. Deltagarläge (`#<payload>` i URL) används för att:

- fylla i preop/postop-gissningar per fall
- se progress (`x/y ifyllda`)
- låsa upp resultat med låskod
- se enkel score + Brier score per gissning

## Lagring

- Admininställningar sparas i `localStorage` under `lsh-admin-state`.
- Deltagarsvar sparas per payload-hash under `lsh-participant-state-<hash>`.
- Startskärmen sparas i `localStorage` under `lsh-has-started`.

## Säkerhet

- Endast utfall krypteras i payloaden.
- Nyckel härleds från låskod med PBKDF2 (`SHA-256`, 200000 iterationer).
- Kryptering/dekryptering sker lokalt i webbläsaren.

## Kom igång

```bash
npm install
npm run dev
```

Öppna sedan lokal URL från Vite (normalt `http://localhost:5173/lsh/`).

## Bygg och deploy

```bash
npm run build
npm run lint
npm run deploy
```

`vite.config.ts` använder `base: '/lsh/'` för GitHub Pages.

## Projektstruktur

- `src/App.tsx` - huvudflöde för admin/deltagare, kryptering, payload och rendering
- `src/components/AdminCaseCard.tsx` - redigering av case i adminläge
- `src/components/ParticipantCaseCard.tsx` - gissnings-UI i deltagarläge
- `src/components/IntroCard.tsx` - intro/startkort
- `src/components/Inputs.tsx` - slider + statusikon
- `src/types.ts` - delade typer
