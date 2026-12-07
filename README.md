# Chasescroll Dashboard

Next.js (App Router) + TypeScript + Chakra UI v3 + TanStack React Query v5 + Zustand + Formik.

## Project Structure

```text
src/
  app/                      # Thin Next.js App Router routes + branded loading.tsx files
    layout.tsx
    loading.tsx             # Root route transition loader (theme-aware, no black flash)
    dashboard/
      layout.tsx            # Wraps dashboard in DashboardLayout
      product/
        layout.tsx          # Wraps Events & Fundraising in ProductTab 2-column filter layout
        loading.tsx         # Section route transition loader
  features/                 # Feature-sliced modules (camelCase)
    <featureName>/
      api/                  # Typed Axios functions + queryKeys factory + tests
      hooks/                # State, TanStack Query hooks, handlers + tests
      components/           # Presentational UI components (<= 150 lines)
      utils.ts              # Pure helper functions + tests
      index.ts              # Feature barrel export
  components/
    custom/                 # Reusable Chakra v3 + Formik/standalone primitives (camelCase)
    dashboardLayout/        # App shell (layout, navbar, sidebar, bottomBar, productTab)
    provider/               # Root Providers (QueryClientProvider, ChakraProvider, Toaster, ModalLayout)
    shared/                 # Shared widgets (root modalLayout, creatorData, imagePicker, etc.)
    ui/                     # Chakra UI v3 provider, color-mode, toaster, tooltip
  constants/
    urls.ts                 # Single source of truth for BASE_URLS, API_ENDPOINTS, ROUTES, EXTERNAL_LINKS
    urls.test.ts
  hooks/                    # Shared app-wide hooks (useTheme, useAuth, etc.)
  lib/                      # Configured Axios client (httpService.ts) & v3/v5 compat layers
  store/                    # Global Zustand stores (useRootModalStore, etc.)
  test/                     # Vitest setup, renderWithProviders, MSW handlers & server
```

## Key Conventions

1. **Centralized URLs**: Never hardcode `http://`, `https://`, `ws://`, or `mailto:` strings in feature/UI code. Use `BASE_URLS`, `API_ENDPOINTS`, `ROUTES`, `EXTERNAL_LINKS`, `buildUrl`, and `assetUrl` from `@/constants/urls`.
2. **Root Modal / Bottom Sheet / Drawer System**: Use `useRootModalStore()` to open modals (`variant: "modal" | "drawer"`). On mobile (`base` & `sm`), modals automatically render as full-width bottom sheets with a drag handle; on desktop (`md+`), `modal` renders centered with size-based `maxW` caps and `drawer` renders as a right-side `460px` drawer.
3. **Custom Primitives**: Use `CustomInput`, `CustomSelect` (portal `zIndex={6000}`), `CustomButton`, `CustomSwitch`, `CustomCheckbox`, and `CustomFormShell` from `@/components/custom`. They work both standalone and inside Formik.
4. **Loading States**: Root and section `loading.tsx` files render a theme-aware `72px` spinner around `/images/logo.png` to prevent black flashes during route transitions.
5. **Naming**: `camelCase` filenames and folders enforced via `eslint-plugin-check-file` in standardized directories.

## Scripts

```bash
bun run dev            # Start development server on port 5070
bun run build          # Production build
bun run lint           # Run ESLint
bun run test           # Run Vitest unit & integration tests
bun run test:watch     # Run Vitest in watch mode
bun run test:coverage  # Run Vitest with V8 coverage report
```

Copy `.env.example` to `.env` and populate required environment variables before running.
