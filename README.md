# Grootin Release Manager

A responsive release submission UI built with React, TypeScript, Vite, and React Router. The current frontend saves draft and submit release data in browser `localStorage`.

## Run locally

```bash
cd Frontend
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173/new-release`). To check the frontend build, run `npm run build` from `Frontend`.

The `Backend` directory currently contains only an Express dependency scaffold; there is no server implementation or runnable backend yet.

## Time and next steps

My rough estimate is about 5–7 hours across implementation and UI refinement.

With more time, I would build the Express API and MongoDB persistence, add authentication and authorization, store uploaded cover art/audio outside the browser, and add automated tests for form validation and responsive navigation.

## AI tools

I used ChatGPT to help implement and refine the React/TypeScript UI, responsive CSS, and project documentation. I completed the project setup, finalized the ui, reviewed and tested the generated code and ran the frontend build.
