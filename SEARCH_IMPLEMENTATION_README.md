# Search Implementation Notes

This project now includes a shared typed + voice search foundation designed for maintainability and future chatbot voice reuse.

## Added building blocks

- Product metadata enrichment with `searchKeywords`
- Typesense client config and collection/backfill scripts
- Search service layer (`normalizeQuery`, query builder, Typesense + Mongo fallback)
- Shared API endpoint: `POST /api/search/products`
- Reusable voice hooks (`useVoiceInput`, `useVoiceSearch`)
- Discover search panel with loading/error/empty/fallback states

## Required environment variables

Add these to `.env.local`:

- `TYPESENSE_HOST`
- `TYPESENSE_PORT` (default `8108`)
- `TYPESENSE_PROTOCOL` (`http` or `https`)
- `TYPESENSE_API_KEY`
- `TYPESENSE_PRODUCTS_COLLECTION` (default `products`)

## Run scripts

```bash
npm run typesense:create-collection
npm run typesense:backfill
npm run search:verify-normalization
```

## Search endpoint contract

`POST /api/search/products`

Example body:

```json
{
  "query": "gift for mom",
  "source": "voice",
  "page": 1,
  "limit": 12,
  "filters": {
    "category": [],
    "occasion": [],
    "recipient": [],
    "priceMin": null,
    "priceMax": null,
    "featured": null
  }
}
```

## Voice reuse for chatbot

Use `useVoiceInput` for transcript-only capture in chatbot flows. It already handles:

- support detection
- permission and speech errors
- listening/processing/error state
- final + interim transcript events

Use `useVoiceSearch` for search-specific behavior on top of that shared foundation.
