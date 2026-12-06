# EV Charging Planner — Frontend

React + TypeScript + Vite, styled with Tailwind CSS and daisyUI. Compare energy mixes, find charging windows, and manage reservations.

Demo Credentials:
email: demo@example.com   password: Test12345!

https://evchargingplannerfe.onrender.com/

## Run locally

Requires Node.js/npm and the backend running at `http://localhost:5227`.

```sh
npm install
npm run dev
```

Open `http://localhost:5173`. Local API requests use Vite's `/api` proxy.

## Design and extras

- Vertical slices: each feature owns its UI/view, hook, API client, and exports; reusable code lives in `shared`, navigation in `navigation`.
- Custom hooks manage state;
- Cally reservation calendar, cancellation confirmation.
- responsive views, DaisyUI for tailwindCSS components, good looking theme


## Checks and deployment

```sh
npm test
npm run build
```

Vitest + React Testing Library cover feature behavior with mocked HTTP.


