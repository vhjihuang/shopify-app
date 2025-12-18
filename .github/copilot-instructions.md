# Copilot Instructions for awesome-app (Shopify Remix Template)

## Project Overview
- This is a Shopify app built with the Remix framework, using TypeScript and Polaris for UI.
- The app integrates with Shopify Admin API via GraphQL, authenticating requests using a custom `authenticate` utility.
- Main business logic and routes are under `app/routes/`, with API logic in `app/shopify.server.ts` and Prisma for database access in `prisma/`.
- UI components are primarily from `@shopify/polaris` and `@shopify/polaris-icons`.

## Key Patterns & Conventions
- **Loader/Action Pattern:** Each route exports a `loader` (and optionally `action`) for data fetching/mutations, using Remix conventions.
- **GraphQL Queries:** Queries to Shopify Admin API are defined as template strings in loaders, e.g. `PRODUCTS_QUERY` in `app/routes/app._index.tsx`.
- **Error Handling:** Use Remix's `json()` for responses. Always return `{ products: [], error: "..." }` on failure for product-related loaders.
- **UI Rendering:** Use `<Page title="...">` for page titles (do not use `TitleBar`—Polaris does not export it). Use `<ResourceList>` for Shopify resource lists.
- **Polaris Import:** Import Polaris components via named imports from `@shopify/polaris`. Do not attempt to import `TitleBar`.
- **Testing:** No explicit test setup found; follow Remix and Shopify app best practices if adding tests.

## Developer Workflows
- **Install dependencies:** `yarn install` or `npm install`
- **Start dev server:** `yarn dev` or `npm run dev`
- **Database:** Prisma schema in `prisma/schema.prisma`, migrations in `prisma/migrations/`. Use `npx prisma migrate dev` to manage DB.
- **Shopify CLI:** Use Shopify CLI for app registration and tunnel setup if needed.

## Integration Points
- **Shopify API:** All Shopify API calls go through the authenticated `admin` client from `authenticate.admin(request)`.
- **Prisma:** For persistent data, use the Prisma client and schema in `prisma/`.
- **Webhooks:** Webhook handlers are in `app/routes/webhooks.*.tsx`.

## Examples
- See `app/routes/app._index.tsx` for a typical loader, GraphQL query, and Polaris UI usage.
- See `prisma/schema.prisma` for DB structure.

## Special Notes
- Do not use or reference `TitleBar` from Polaris—it does not exist in the current version.
- Always use the `title` prop on `<Page>` for page headings.
- Follow Remix's loader/action/data conventions for all routes.

---

If you are unsure about a pattern, check the latest Shopify Remix app docs or reference the code in `app/routes/` and `prisma/`.
