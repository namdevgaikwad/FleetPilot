# FleetPilot — Smart Fleet Management & Logistics Platform

FleetPilot is a prototype dashboard for managing a transport company's vehicles, drivers, shipments, routes, maintenance and operational alerts.

## What currently works

- Dashboard with fleet and delivery summaries
- Vehicle and driver records
- Shipment creation and status updates
- Route and live-tracking screens using demonstration locations
- Maintenance and analytics screens using sample values
- Alerts and a rule-based Copilot interface
- Light/dark appearance and browser-side saving of changes

## Important project status

This ZIP contains the **frontend prototype**. Most records are demonstration/sample data stored in the application. The current project does **not** yet include a connected Python backend, production database, trained machine-learning model, live GPS feed, real route-optimization service or connected AI/LLM assistant. Screens that display these ideas should be described as prototype/demo functionality until those services are implemented and tested.

## Run the project (Windows)

1. Install **Node.js LTS**.
2. Open this folder in VS Code.
3. Open Terminal → New Terminal.
4. Run:

   ```bash
   npm install
   npm run dev
   ```

5. Open the local address printed in the terminal (usually `http://localhost:5173`).

To check whether the production version compiles:

```bash
npm run build
```

## Main folders — in simple words

| Folder/file | What it contains |
|---|---|
| `src/pages/` | The screens users open, such as Dashboard, Fleet and Shipments |
| `src/components/` | Reusable parts shared by screens, such as the sidebar, top bar and map |
| `src/data/seed.ts` | Sample Pune-region vehicles, drivers, shipments and other demo records |
| `src/store/` | Shared application data and actions, including saving demo changes in the browser |
| `src/types/` | Definitions of what a vehicle, driver, shipment and other records contain |
| `src/lib/` | Small helper functions used in different places |
| `src/assets/` | Project logos and images |
| `src/App.tsx` | Connects screen names/URLs to the screens |
| `src/main.tsx` | Starts the application |
| `src/index.css` | Global visual styles |

## Technology names in plain English

- **React:** builds the screens from reusable pieces.
- **TypeScript:** adds rules to the data and helps catch coding mistakes.
- **Vite:** runs the project locally during development and creates the build.
- **React Router:** opens the correct screen when the user visits a page address.
- **Tailwind CSS:** provides ready-made styling classes for layout, spacing and appearance.
- **Zustand:** keeps shared screen data in one place; this project also uses it to save demo data in the browser.
- **Leaflet:** displays maps.
- **Recharts:** displays charts.

These are implementation tools, not separate project features. You can explain the project to an examiner in terms of its screens, data, workflow and planned backend instead of memorising library names.

## Next development stages

1. Confirm the cleaned frontend still runs and preserve its current design.
2. Connect a Python FastAPI backend.
3. Store vehicles, drivers, shipments and maintenance records in a database.
4. Train and evaluate the delay/delivery-duration or maintenance prediction model using the available project dataset.
5. Connect route planning and the AI assistant only after their inputs, outputs and evaluation are defined.
