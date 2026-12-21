# FleetPilot — Beginner Project Guide

## 1. What problem does it address?
A fleet operator needs one place to monitor vehicles, drivers, shipments, routes, maintenance and delivery performance. FleetPilot presents these areas in a single dashboard.

## 2. How to describe the current version honestly
The current ZIP is a working frontend prototype with sample records and browser-side state. Some interactions update the demonstration data. The map uses predefined locations and simulated movement. The Copilot is not yet a connected LLM service. The maintenance and analytics values shown by the interface must not be presented as output from a deployed/trained model unless a model has actually been connected and evaluated.

## 3. How information moves through the current frontend
1. Sample records are defined in `src/data/seed.ts`.
2. The shared data manager in `src/store/useFleetStore.ts` makes those records available to screens and provides actions to add/update/delete or simulate records.
3. Screen files in `src/pages/` read and display the records.
4. Shared interface parts in `src/components/` are reused across screens.
5. Browser storage remembers supported changes on the same browser/device.

## 4. What the technical terms mean
- Frontend: the part of the application users see and interact with.
- Backend: the server-side program that validates requests, applies business rules and returns data.
- Database: permanent structured storage for operational records.
- API: a defined way for the frontend and backend to exchange information.
- Machine-learning model: a program trained on historical examples to make predictions; it must be evaluated before claiming useful accuracy.
- LLM/AI assistant: a language model connected to project data and allowed tools; a static/demo response is not the same thing.

## 5. Current vs planned

| Area | Current ZIP | Planned work |
|---|---|---|
| Dashboard and management screens | Present | Connect to backend data |
| Vehicles, drivers and shipments | Sample data + frontend interactions | Persistent database and API |
| Map/tracking | Demonstration locations/simulation | Real tracking source, if available |
| Maintenance | Sample/demo risk information | Validated predictive model |
| Route planning | Demonstration interface/logic | Tested route-optimization service |
| Copilot | Demo/rule-based interface | Connected AI assistant with controlled data access |
| Authentication | Login/register screens exist | Secure server-side authentication |

## 6. Key files to understand first
Start with `src/data/seed.ts`, then `src/types/index.ts`, `src/store/useFleetStore.ts`, one page such as `src/pages/Dashboard.tsx`, and finally `src/App.tsx`. This follows the path from sample data → data structure → shared data/actions → screen → navigation.

## 7. Working rule
Make one small change at a time. Run the project and check the affected screen after each change. Do not delete a file just because its name looks unused; first check whether another file imports it.
