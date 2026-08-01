# WidgetCraft Frontend (React + Tailwind)

Built on top of your existing landing page structure — same conventions
(`core/`, `router/`, `shared/components/`), extended with auth and the
dashboard/editor.

## Setup

```bash
npm install
cp .env.example .env
# .env: VITE_API_BASE_URL should point at your running backend (default http://localhost:8000)
npm run dev
```

Make sure the backend is running first (`uvicorn app.main:app --reload`) and
its `FRONTEND_ORIGIN` in `.env` matches this app's dev URL (default
`http://localhost:5173`), or requests will fail on CORS.

## What was added

```
src/
  api/
    axiosClient.js       → axios instance, attaches JWT, redirects to /login on 401
    widgets.js            → all widget-related API calls in one place
  context/
    AuthContext.jsx        → login/register/logout, persists session in localStorage
  auth/components/
    LoginForm.jsx, RegisterForm.jsx
  dashboard/
    components/
      Sidebar.jsx, DashboardTopbar.jsx, WidgetCard.jsx, CreateWidgetModal.jsx
    layout/
      DashboardLayout.jsx  → sidebar + topbar shell for all /dashboard/* routes
    editor/
      ContentPanel.jsx     → search & connect a Google Business, shows pulled reviews
      StylePanel.jsx        → layout/color/radius controls
      EditorPreview.jsx      → live preview of the widget as it will render
      EmbedCodeBox.jsx        → copyable <script> snippet once published
  components/
    LoginPage.jsx, RegisterPage.jsx
    WidgetsPage.jsx         → dashboard home (image 1 equivalent)
    WidgetEditorPage.jsx    → editor page (image 3 equivalent)
    AccountPage.jsx
  router/
    ProtectedRoute.jsx      → redirects to /login if not authenticated
    AppRouter.jsx (updated) → adds /login, /register, and protected /dashboard/*
```

Nothing in your original landing page (`shared/components/*`, `core/*`) was
changed except `App.jsx` (wrapped in `AuthProvider`) and `AppRouter.jsx`
(new routes added).

## Flow

1. `/register` or `/login` → stores JWT in `localStorage`, redirects to `/dashboard`
2. `/dashboard` → lists widgets from `GET /api/widgets`, "Create Widget" opens a modal
3. Creating a widget takes you straight to `/dashboard/widgets/:id/edit`
4. **Content tab** → search a business by name → connect it → reviews get pulled and cached
5. **Style tab** → adjust layout/colors, auto-saved
6. **Publish** button → flips widget to `published`, reveals the embed `<script>` snippet to paste into any site

## Verified

- `npm run build` completes clean (no errors)
- Both this app (via `vite preview`) and the FastAPI backend were run together
  in this environment and all routes (`/`, `/login`, `/dashboard`) resolved correctly

## Known limitations / next steps

- Style changes save on every keystroke/drag — fine for now, but debounce
  `handleStyleChange` in `WidgetEditorPage.jsx` if you want fewer network calls
- No delete-widget UI yet (backend endpoint exists: `DELETE /api/widgets/:id`)
- No "switch business" confirmation before overwriting an existing connected source
