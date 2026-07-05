# IGEL Conversion App

A browser-based conversion tool for transforming scraped exports, configuration files, and reporting data between common formats.

## Features

- **JSON ↔ CSV** — flatten nested JSON into tabular CSV and rebuild JSON from CSV rows
- **JSON formatting** — pretty-print or minify JSON payloads
- **XML → JSON** — parse XML exports (including UMS-style configuration) into JSON
- **IGEL key=value → JSON** — convert IGEL-style `key=value` configuration lines into structured JSON
- **File upload & download** — paste content or upload a file, then copy or download the result

## Getting started

```bash
cd "Conversion App/igel-conversion-app"
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

## Build

```bash
npm run build
npm run preview
```

## Project structure

```
src/
  converters/
    engine.ts      # Conversion logic
    index.ts       # Converter registry
    types.ts       # Shared types
  App.tsx          # Main UI
```

## Roadmap

- [ ] Connect to the IGEL scraper output pipeline
- [ ] Add batch file conversion
- [ ] Add IGEL profile-specific converters
- [ ] Persist recent conversions in local storage

## Related apps

This app lives alongside the **Scraper App** in the `apps` monorepo and is designed to process data produced by IGEL scraping workflows.
