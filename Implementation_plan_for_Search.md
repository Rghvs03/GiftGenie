# Implementation Plan: Voice Search for Gift E-commerce

This document is a build-ready implementation brief for a coding agent. It is written to guide a senior-level implementation of a voice-powered product search feature for a gifting e-commerce application using browser speech-to-text, MongoDB as the source of truth, and Typesense as the search engine.[cite:56][cite:99][cite:121]

## Objective

Implement a production-minded voice search experience where a user can speak natural queries such as “I want a gift for my mother” and receive relevant product results with low latency, good ranking, graceful fallback, and clean architecture.[cite:14][cite:121]

The implementation should avoid building a custom NLP system from scratch. Instead, it should rely on curated product metadata, especially `searchKeywords`, combined with Typesense search relevance, multi-field ranking, and backend filtering.[cite:99][cite:102][cite:130]

## Role and mindset for the coding agent

Act like a senior full-stack engineer responsible for shipping a reliable, demo-ready feature under time constraints. Prioritize clarity, maintainability, observability, incremental rollout, and predictable search relevance over cleverness.[cite:102][cite:128]

The implementation must be:
- Simple enough to ship quickly
- Structured enough to scale later
- Safe against poor UX when speech recognition fails
- Easy to debug with logs and deterministic ranking inputs
- Designed so typed search and voice search share the same backend search pipeline[cite:121][cite:127]

## Non-goals

Do not implement a custom NLP parser, embeddings pipeline, vector database, recommendation ML model, or multi-step conversational agent in this feature version. Do not make search dependent on external LLM calls at query time, because that increases cost, latency, and unpredictability for a core shopping action.[cite:102][cite:128]

## Product requirements

The feature must support these user outcomes:

- A user taps a mic button and speaks a natural shopping intent.[cite:127][cite:131]
- The browser converts speech to text.
- The frontend sends the transcript to the backend.
- The backend runs a Typesense search using a curated multi-field query strategy.[cite:56][cite:99]
- The API returns relevant product cards from the existing product catalog.
- If voice recognition fails, the user can edit the transcript as normal text and retry.
- Typed search and voice search both use the same `/search` endpoint.
- Results should favor published and in-stock products.
- Search should work well for queries centered on recipient, occasion, product type, and gift intent, for example “gift for mom,” “birthday gift for dad,” or “anniversary gift for wife.”[cite:14][cite:105][cite:130]

## Recommended architecture

Use the following architecture:

```text
Frontend mic button
-> Browser speech recognition
-> Transcript text
-> Shared search API route
-> Typesense query
-> MongoDB-backed product search index
-> Ranked hits
-> Product grid UI
```

MongoDB remains the source of truth for products. Typesense stores a search index of selected product fields optimized for relevance and low-latency retrieval.[cite:67][cite:69]

## Core implementation strategy

The search system should rely on a metadata-enriched catalog instead of runtime NLP. Search quality will come from:

- Strong `searchKeywords` values on each product
- Good `name`, `tags`, `description`, `recipient`, and `occasion` data
- Querying fields in deliberate priority order
- Optional query weights for ranking control
- Filtering out unpublished and unavailable products
- Returning clean structured API responses for the UI[cite:99][cite:102][cite:121]

## Product model changes

Add one field to the MongoDB product model:

```ts
searchKeywords: [{ type: String, lowercase: true, trim: true }]
```

This field should contain curated phrases representing realistic search intent for that product, especially recipient phrases, occasion phrases, product phrases, and 2–5 combination phrases. This is the simplest high-impact schema improvement for search relevance.[cite:102][cite:130][cite:121]

### `searchKeywords` guidance

For each product, generate around 8 to 15 high-quality values, not hundreds. Good examples:

- `gift for mom`
- `gift for mother`
- `birthday gift for mom`
- `personalized mug`
- `custom mug`
- `cute gift for mom`
- `anniversary gift`
- `gift for dad`
- `gift hamper`
- `romantic gift`

These values should be generated during product creation or seeding, especially when products are AI-generated.[cite:105][cite:107][cite:128]

## Typesense collection design

Create a `products` collection in Typesense using fields derived from the MongoDB product document. Typesense supports string and string-array fields for querying, which makes it suitable for `searchKeywords`, `tags`, `recipient`, and `occasion`.[cite:56][cite:121]

### Suggested collection schema

```json
{
  "name": "products",
  "fields": [
    { "name": "id", "type": "string" },
    { "name": "name", "type": "string" },
    { "name": "slug", "type": "string" },
    { "name": "description", "type": "string" },
    { "name": "category", "type": "string", "facet": true },
    { "name": "tags", "type": "string[]", "facet": true, "optional": true },
    { "name": "occasion", "type": "string[]", "facet": true, "optional": true },
    { "name": "recipient", "type": "string[]", "facet": true, "optional": true },
    { "name": "searchKeywords", "type": "string[]", "optional": true },
    { "name": "price", "type": "float" },
    { "name": "stock", "type": "int32" },
    { "name": "published", "type": "bool" },
    { "name": "featured", "type": "bool", "optional": true },
    { "name": "rating", "type": "float", "optional": true },
    { "name": "reviewCount", "type": "int32", "optional": true },
    { "name": "images", "type": "string[]", "optional": true },
    { "name": "createdAt", "type": "int64", "optional": true }
  ],
  "default_sorting_field": "rating"
}
```

The agent may adjust field optionality to match real seed data, but the search-facing fields above should be preserved.[cite:56][cite:101]

## Indexing and sync strategy

MongoDB is the canonical data store. Typesense is a derived search index. There are two acceptable sync approaches:

### Preferred for initial shipping

Implement application-level sync from the Node backend:
- On product create, update, publish, or delete, also upsert or delete the corresponding Typesense document.
- This gives explicit control and easier debugging.
- It avoids adding another moving part during initial delivery.

### Acceptable alternative

Use the official `typesense-mongodb` sync utility if the infrastructure setup supports it and the team wants automated syncing from MongoDB into Typesense.[cite:67]

For a fast hackathon-friendly build, application-level sync is usually easier to reason about and test than introducing a separate sync process.[cite:67]

## Backend implementation requirements

Create a shared search service, not ad hoc query logic inside the route handler. The feature should have a dedicated service layer such as:

```text
src/
  services/
    search/
      buildTypesenseQuery.ts
      searchProducts.ts
      mapTypesenseHit.ts
      syncProductToTypesense.ts
      removeProductFromTypesense.ts
```

This keeps search rules centralized and makes future tuning easier.[cite:99][cite:124]

## Search API contract

Create a single backend endpoint, for example:

```text
POST /api/search/products
```

### Request body

```json
{
  "query": "I want a gift for my mother",
  "limit": 12,
  "page": 1,
  "filters": {
    "category": [],
    "occasion": [],
    "recipient": [],
    "priceMin": null,
    "priceMax": null,
    "featured": null
  },
  "source": "voice"
}
```

### Response body

```json
{
  "success": true,
  "query": "I want a gift for my mother",
  "normalizedQuery": "gift for mother",
  "source": "voice",
  "total": 24,
  "page": 1,
  "limit": 12,
  "products": [
    {
      "id": "...",
      "name": "...",
      "slug": "...",
      "price": 799,
      "images": ["..."],
      "rating": 4.6,
      "reviewCount": 128,
      "category": "Personalized",
      "recipient": ["Mom"],
      "occasion": ["Birthday"]
    }
  ]
}
```

The route should not leak Typesense internals to the frontend. It should return product data in the same shape the UI already understands.[cite:56][cite:67]

## Query building rules

Build a reusable query builder that transforms a frontend search request into a Typesense query object.

### Required query behavior

- Query fields should be ordered by importance.
- `searchKeywords` should be searched before `name`, followed by `tags`, `recipient`, `occasion`, and then `description`.[cite:99][cite:121]
- Use `query_by_weights` to emphasize `searchKeywords` and `name`.
- Apply `published:=true` and `stock:>0` filters by default.
- If UI filters are provided, append them to `filter_by`.
- Use pagination and limit.
- Keep typo tolerance enabled unless there is a clear reason to disable it.
- Prefer deterministic ranking rather than fancy heuristics.

### Suggested Typesense query

```ts
{
  q: normalizedQuery,
  query_by: "searchKeywords,name,tags,recipient,occasion,description",
  query_by_weights: "12,8,6,5,5,2",
  filter_by: "published:=true && stock:>0",
  sort_by: "_text_match:desc,rating:desc,reviewCount:desc",
  per_page: limit,
  page,
  prioritize_exact_match: true
}
```

The agent may tune the weights after testing with realistic sample queries.[cite:99][cite:121]

## Query normalization rules

Implement lightweight normalization before sending queries to Typesense. Do not build a full NLP parser. Only perform safe cleanup:

- Trim whitespace
- Convert to lowercase
- Remove excessive filler words when useful, for example “I want”, “show me”, “please”, “can you”
- Normalize repeated spaces
- Preserve core intent words such as recipient, occasion, price, and product type

A simple normalizer can turn “I want a gift for my mother” into “gift for my mother” before search. This improves precision without adding heavy logic.[cite:127][cite:131]

## Frontend requirements

Build the frontend so that typed search and voice search share the same UX foundation.

### UI components

Create or adapt these components:

- Search bar input
- Mic button
- Transcript status text
- Loading state
- Error/fallback message
- Product grid
- Empty state
- Retry/edit transcript interaction

### Voice interaction flow

1. User taps mic icon.
2. Browser requests mic permission if needed.
3. Speech recognition starts.
4. UI visibly indicates “Listening…”.
5. Transcript appears live or after final recognition.
6. On final transcript, trigger the same search pipeline as typed search.
7. Show results.
8. If recognition fails, show a clear message and let the user edit text manually.

This should feel polished but still degrade gracefully on unsupported browsers or permission denial.[cite:127][cite:131]

## Speech recognition implementation

Use the browser speech recognition API if the product is web-only and the target browsers support it. Implement capability detection first and hide or disable the mic button if speech recognition is unavailable.

The voice layer must only handle audio-to-text. It must not own search logic. Once the transcript is produced, pass it into the exact same `searchProducts(query)` flow used by typed search.

### Frontend engineering rules

- Do not duplicate business logic between voice and text search.
- Do not call Typesense directly from the client if the backend already owns search behavior.
- Debounce typed input if using instant search.
- Do not auto-search repeatedly while speech is still unstable unless the interim UX is intentionally designed.
- Treat the final transcript as the canonical query.

## Product creation and AI generation workflow

When new products are created manually or generated through AI, `searchKeywords` must be generated at creation time.

### Required generation rule

For every product, generate:
- 2–3 product-type phrases
- 2–4 recipient phrases if relevant
- 2–4 occasion phrases if relevant
- 2–4 intent combinations
- 1–3 descriptive attribute phrases

### Example

For a personalized mug intended for mothers and birthdays:

```json
[
  "gift for mom",
  "gift for mother",
  "mom gift",
  "birthday gift",
  "birthday gift for mom",
  "personalized mug",
  "custom mug",
  "personalized gift",
  "cute gift for mom"
]
```

Do not overstuff keywords. Avoid irrelevant phrases, misleading phrases, and contradictions like both `budget gift` and `luxury gift` on the same product unless the pricing genuinely supports both.[cite:102][cite:105][cite:130]

## Implementation phases

## Phase 1: Foundation

- Add `searchKeywords` to the Mongoose product schema.
- Create helper logic to generate `searchKeywords` from product metadata.
- Ensure product creation and update flows populate this field.
- Add environment variables for Typesense host, port, protocol, and admin/search keys.
- Install and configure the official Typesense Node client.

### Deliverables

- Updated MongoDB schema
- Search keyword generator utility
- Typesense config module
- Environment variable documentation

## Phase 2: Typesense indexing

- Create the `products` collection.
- Write a mapper from MongoDB product documents to Typesense documents.
- Implement `syncProductToTypesense(product)` and `removeProductFromTypesense(productId)`.
- Backfill existing MongoDB products into Typesense with a one-time script.
- Verify indexing only includes intended products or respects the `published` flag.

### Deliverables

- Collection creation script
- Product-to-index mapping function
- Backfill script
- Sync hooks or controller integration

## Phase 3: Search service

- Implement query normalizer.
- Implement Typesense query builder.
- Implement `searchProducts()` service.
- Add API endpoint `POST /api/search/products`.
- Return mapped API-safe product DTOs.
- Add server logs for incoming query, normalized query, result count, and latency.

### Deliverables

- Search service layer
- Route/controller
- DTO mapper
- Logging

## Phase 4: Frontend voice UX

- Add search input and mic button.
- Implement speech recognition wrapper hook, for example `useVoiceSearch()`.
- On final transcript, call the same search function used by typed search.
- Show listening, processing, and error states.
- Support manual editing of the transcript.
- Add empty state copy such as “Try ‘gift for mom’ or ‘birthday gift for dad’.”

### Deliverables

- Voice-enabled search component
- Shared search hook or client function
- Loading and fallback states

## Phase 5: Quality tuning

- Test with 20–30 realistic queries.
- Adjust `searchKeywords` generation and `query_by_weights` based on failures.
- Add monitoring logs for no-result searches.
- Improve poor-performing products by enriching metadata.
- Tune ranking conservatively.

### Deliverables

- Search test matrix
- Ranking adjustment notes
- Improved metadata rules

## Example file structure

```text
src/
  models/
    product.model.ts
  lib/
    typesense.ts
  services/
    search/
      normalizeQuery.ts
      buildTypesenseQuery.ts
      searchProducts.ts
      syncProductToTypesense.ts
      removeProductFromTypesense.ts
      mapProductToTypesenseDoc.ts
  routes/
    search.routes.ts
  controllers/
    search.controller.ts
  scripts/
    create-typesense-products-collection.ts
    backfill-products-to-typesense.ts
  hooks/
    useVoiceSearch.ts
  components/
    search/
      SearchBar.tsx
      VoiceMicButton.tsx
      SearchResultsGrid.tsx
```

The coding agent may adapt folder names to the codebase, but it must preserve separation of concerns.

## Logging and observability

Add logs that make search behavior debuggable in development and staging:

- Raw query
- Normalized query
- Search source (`voice` or `typed`)
- Applied filters
- Result count
- Search latency
- Top 3 product ids returned

Do not log sensitive user data beyond what is necessary for debugging. Good search systems improve fastest when failed queries are observable.[cite:102][cite:132]

## Failure handling

The feature must fail gracefully in these scenarios:

| Scenario | Required behavior |
|---|---|
| Browser does not support speech recognition | Hide or disable the mic UI and keep typed search fully usable |
| Mic permission denied | Show message and keep typed search available |
| Empty transcript | Do not fire search; prompt user to try again |
| No Typesense results | Show empty state and optionally fallback suggestions |
| Typesense temporarily unavailable | Return backend error with user-safe message and optionally fallback to basic MongoDB text search |
| Poor transcript | Let user edit the recognized text and resubmit |

Graceful degradation matters because voice input is inherently less predictable than typed input.[cite:127][cite:131]

## Testing checklist

The coding agent must manually test at least these queries against real seeded data:

- gift for mom
- gift for mother
- birthday gift for mom
- gift for dad
- gift for father
- anniversary gift for wife
- gift hamper for diwali
- housewarming gift
- personalized gift for friend
- budget gift for colleague

It should also test negative and edge cases:

- empty transcript
- unrelated nonsense query
- typo-heavy query
- unsupported browser
- unpublished products
- out-of-stock products

Search quality should be judged by practical relevance, not only by technical success.[cite:102][cite:105]

## Senior-engineering expectations

The coding agent should behave as a senior developer by following these standards:

- Avoid duplicate logic between typed and voice search.
- Build reusable service functions instead of embedding business logic in components.
- Keep search ranking rules explicit and easy to tune.
- Use strict typing for product DTOs and search response payloads.
- Add clear comments only where intent is non-obvious.
- Prefer deterministic systems over hidden magic.
- Make every part testable independently: keyword generation, indexing, query building, backend search, and frontend voice flow.
- Keep the first shipped version simple, then iterate on ranking and metadata quality.

## Acceptance criteria

The feature is complete when all of the following are true:

- A user can speak a search query and receive relevant product results.[cite:127][cite:131]
- Voice and typed search both use the same backend endpoint.
- Products are searchable in Typesense using `searchKeywords`, `name`, `tags`, `recipient`, `occasion`, and `description`.[cite:56][cite:121]
- Only published and in-stock products are returned by default.
- The UI handles unsupported voice browsers and speech errors gracefully.
- Search indexing is automated during product create/update/delete flows or via a documented sync process.[cite:67]
- Existing products can be backfilled into Typesense with a script.
- Search ranking is tuned using realistic gifting queries.[cite:99][cite:102]

## Final instruction to the coding agent

Implement this feature in a senior-level way: preserve existing product architecture, add only the minimum schema change necessary, centralize search logic, make voice input a thin transcript layer, and make search quality come from clean metadata plus Typesense relevance. Optimize for accurate results, maintainable code, and a polished demo-ready user experience.[cite:56][cite:99][cite:121]
