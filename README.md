# Unit Converter

Convert length, weight, temperature, volume, area, speed, time and data instantly — type a number and see the answer right away.

**Live demo:** https://reinegriffis261201.github.io/unit-converter/ (after publishing on 2026-12-06)

## Features

- 8 categories: Length, Weight, Temperature, Volume, Area, Speed, Time, Data
- 50+ units, including metric and imperial (km/miles, kg/pounds, °C/°F, litres/gallons)
- Live conversion as you type, with a swap button and quick amounts (1 / 10 / 100 / 1,000)
- Shows the full equation (e.g. `1 km = 0.621371 mi`) and the reverse rate (`1 mi = 1.609344 km`)
- 8 one-tap common conversions (1 km → miles, 70 kg → pounds, 25 °C → °F, …)
- Recent conversions history (last 5, saved in your browser only) — tap one to reload it
- Copy result button
- Temperature uses the real formulas (0 °C = 32 °F); exact factors (1 in = 2.54 cm, 1 lb = 0.45359237 kg)

## How to use

1. Pick a category (Length, Weight, Temperature, …).
2. Type an amount, choose From and To units.
3. The result appears instantly — copy it with one tap if you need it.

## Tech

- Pure static site: `index.html`, `styles.css`, `app.js` — no build step, no API key, no server.
- All calculations run locally in the browser; nothing is uploaded, saved, or sent anywhere.
- No account needed.

## Project

This is project **6/30** in Li's daily GitHub project series (one small static web project per day, 2026-12-02 → 2026-12-30, then all 30 deployed to a free VPS on 2026-12-31).
