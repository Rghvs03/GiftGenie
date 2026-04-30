# GiftGenie Developer Guide

Version: April 2026

This document is meant to be shared with the hackathon team as a Notion page.
It explains what GiftGenie already does, how the codebase is organized, what we should build next, and how to present it well.

---

## 1. What GiftGenie Is

GiftGenie is an AI-first gifting experience.

The product is not just an e-commerce site. It is a guided decision system that helps people:

- discover gift ideas faster,
- get relevant product recommendations from MongoDB,
- chat naturally with an AI concierge,
- and eventually complete a purchase journey.

The key product idea is simple:

> The user should feel like the app understands their intent and turns vague ideas into confident gift choices.

---

## 2. Current Product Vision

GiftGenie has two modes of thinking:

### Customer mode

For shoppers looking for a gift.
The experience should help them answer:

- Who is the gift for?
- What is the occasion?
- What is the budget?
- What style or emotional vibe fits best?

### Seller mode

For store/admin use.
The experience should help with:

- business advice,
- product improvement,
- pricing and conversion ideas,
- store operations.

The current codebase already supports both modes in the chatbot layer.

---

## 3. What Is Already Implemented

### Frontend experience

The app already has a polished storefront-style UI and chatbot shell.

Implemented screens/components include:

- Home and discovery experience,
- Storefront hero section,
- category browsing hub,
- trending gifts grid,
- AI picks section,
- chatbot floating action button,
- chatbot drawer,
- app loading states.

Relevant files:

- [src/app/discover/page.tsx](src/app/discover/page.tsx)
- [src/components/storefront/StorefrontHero.tsx](src/components/storefront/StorefrontHero.tsx)
- [src/components/storefront/CategoryHub.tsx](src/components/storefront/CategoryHub.tsx)
- [src/components/storefront/TrendingGrid.tsx](src/components/storefront/TrendingGrid.tsx)
- [src/components/storefront/AIPicks.tsx](src/components/storefront/AIPicks.tsx)
- [src/components/shared/ChatbotFAB.tsx](src/components/shared/ChatbotFAB.tsx)
- [src/components/chatbot/ChatbotDrawer.tsx](src/components/chatbot/ChatbotDrawer.tsx)

### Chatbot and AI layer

The chatbot already works as a guided shopping assistant.
It can:

- receive text input,
- accept image attachments as style/reference signals,
- stream responses through the Vercel AI SDK,
- call a MongoDB-backed product search tool,
- render product cards in the chat UI,
- switch between customer and seller mode.

Relevant files:

- [src/app/api/chat/route.ts](src/app/api/chat/route.ts)
- [src/lib/ai/tools.ts](src/lib/ai/tools.ts)
- [src/lib/mongo-service.ts](src/lib/mongo-service.ts)

### Data and backend layer

The project already has data modeling for:

- products,
- orders,
- shops,
- users.

It also includes auth and API routes.

Relevant files:

- [src/models/Product.ts](src/models/Product.ts)
- [src/models/Order.ts](src/models/Order.ts)
- [src/models/Shop.ts](src/models/Shop.ts)
- [src/models/User.ts](src/models/User.ts)
- [src/app/api/auth/[...nextauth]/route.ts](src/app/api/auth/[...nextauth]/route.ts)
- [src/app/api/auth/me/route.ts](src/app/api/auth/me/route.ts)
- [src/app/api/auth/register/route.ts](src/app/api/auth/register/route.ts)
- [src/app/api/health/route.ts](src/app/api/health/route.ts)

### Seed and test data

The repo has a mock catalog and a seeding script.
This is useful for demonstrating the product and testing recommendation quality.

Relevant files:

- [src/mock.ts](src/mock.ts)
- [src/scripts/seed.ts](src/scripts/seed.ts)
- [src/scripts/verify-seed.ts](src/scripts/verify-seed.ts)

---

## 4. How The Current Codebase Works

### User flow today

1. User opens the site.
2. They see the storefront-style landing/discover experience.
3. They can open the chatbot via the floating mascot button.
4. They type a gift request or upload a reference image.
5. The chat route interprets the message and decides whether to search products.
6. The MongoDB search service returns matching products.
7. The chatbot drawer renders the matching product cards inline.

### AI flow today

The AI layer is not free-chat only.
It behaves more like a decision assistant.

Current behavior:

- builds a recent conversation context,
- detects follow-up replies,
- decides whether product search should run,
- passes search tools to the model when needed,
- uses a Groq model through the AI SDK,
- falls back across models if there is a rate limit issue.

### Product search flow today

The Mongo search service is designed to be forgiving.

It now:

- normalizes recipient and occasion terms,
- scores products instead of acting like an all-or-nothing filter,
- considers relevance, rating, featured status, and budget proximity,
- returns close matches even when there is no exact match.

That is important because a gift search should not fail just because the user said a vague or high-budget range.

---

## 5. Important Architecture Notes

### App router structure

The project is built with Next.js App Router.

Main folders:

- [src/app](src/app)
- [src/components](src/components)
- [src/lib](src/lib)
- [src/models](src/models)

### UI layer

The UI is component-based and mostly split by purpose:

- layout,
- home,
- storefront,
- chatbot,
- shared,
- skeleton.

### AI and data separation

The AI chat route is kept separate from MongoDB logic.
This is good because it lets us improve the recommendation engine without rewriting the UI.

### Product data quality matters

The recommendation quality is only as good as product tagging.

If products are not labeled well with:

- occasion,
- recipient,
- tags,
- price,
- category,

then the AI can only guess.

---

## 6. Current Strengths

The codebase already has a strong foundation.

### Good things already in place

- A premium storefront UI direction.
- A custom chatbot drawer instead of a generic widget.
- MongoDB-backed retrieval instead of hallucinated products.
- Auth scaffolding and role-based mode handling.
- Seed data for testing and demos.
- A clear product-oriented vision.

### Why this matters

This means the project is already beyond “demo UI only.”
It has the structure needed to become a real shopping assistant.

---

## 7. Next Features To Build

You asked for the upcoming feature roadmap. This is the clean version.

### Feature 1: AI Quiz after “Get Started with AI”

Goal:

- ask 4 to 5 quick questions,
- collect gift intent cleanly,
- turn quiz answers into a strong recommendation profile,
- show 5 to 10 best products.

Recommended quiz questions:

- Who is this gift for?
- What is the occasion?
- What is your budget?
- What style or vibe do you want?
- Any specific category or restriction?

Why this is important:

- reduces back-and-forth chat,
- improves product matching,
- feels like a guided shopping flow,
- makes the AI seem smarter.

Suggested implementation path:

1. Create a quiz modal or full-page flow.
2. Store answers in component state.
3. Convert answers into a normalized recommendation request.
4. Use the existing Mongo search layer to rank products.
5. Render a results page with cards, reasons, and CTA buttons.

### Feature 2: Voice Search

Goal:

- let users speak naturally,
- convert speech to text,
- feed that into the same recommendation pipeline.

Suggested scope:

- microphone button in chat and search areas,
- speech-to-text transcription,
- optional voice response later.

Important note:

- do not build a separate voice logic system,
- use voice only as another input method for the existing recommendation engine.

### Feature 3: Cart, Razorpay Payment, and Order Flow

Goal:

- users can add products to cart,
- checkout through Razorpay,
- store order records in MongoDB,
- show payment success/failure states.

Suggested scope:

- cart drawer or cart page,
- quantity controls,
- subtotal, shipping, discount,
- Razorpay order creation,
- payment verification webhook or callback,
- order model integration,
- confirmation page.

### Feature 4: Mock Order Tracking

Goal:

- once an order is placed, let users see tracking status,
- simulate order state progression for hackathon demo.

Suggested stages:

- pending,
- confirmed,
- processing,
- shipped,
- out for delivery,
- delivered.

Suggested UI:

- timeline view,
- status badge,
- estimated delivery date,
- tracking updates.

---

## 8. Features We Are Probably Missing

These are not mandatory for the first build, but they are worth considering.

### High-value missing features

- Wishlist / saved gifts.
- Recently viewed products.
- Compare products.
- Coupon and discount engine.
- Shareable gift list.
- Guest checkout.
- Delivery date estimator.
- Product reviews and ratings UI.
- Return/refund information.
- Notifications for order progress.

### AI-related missing features

- Recommendation history.
- Preference memory per user.
- Better quiz-to-search normalization.
- “Why this was recommended” explanations.
- Follow-up ranking based on rejected products.

### Commerce-related missing features

- Inventory warning system.
- Payment retry flow.
- Saved addresses.
- Shipping method selection.
- Email/SMS order confirmations.

### Trust and polish features

- Empty states that guide the user.
- Strong loading skeletons.
- Better mobile accessibility.
- Keyboard navigation.
- Analytics for clicks and conversion.

---

## 9. Recommended Build Order

If the team wants the smartest path, build in this order:

### Phase 1

- AI quiz flow,
- recommendation results page,
- tighter product ranking logic.

### Phase 2

- voice search,
- better filters,
- recommendation explanations.

### Phase 3

- cart,
- Razorpay payment,
- order creation.

### Phase 4

- mock tracking,
- order history,
- account page polish.

### Phase 5

- wishlist,
- compare,
- coupons,
- analytics,
- admin insights.

This order is good because it follows the product funnel:

discover → recommend → decide → pay → track.

---

## 10. How The AI Quiz Should Work

This is the core of the new idea.

### Goal

The quiz should feel like a high-quality gift consultant asking smart questions, not like a boring form.

### Best UX pattern

- one question at a time,
- large answer buttons,
- progress indicator,
- optional skip or back button,
- final results page with top picks.

### Good quiz output

After the quiz, return:

- 5 to 10 products,
- match reasons,
- price range tags,
- a short explanation of why each product fits.

### How to map answers into search

Use answers to generate structured parameters like:

- recipient,
- occasion,
- budget,
- category,
- style,
- sentiment,
- constraints.

Then feed those into Mongo ranking.

---

## 11. How Voice Search Should Work

The voice feature should be an input layer, not a separate product.

### Ideal behavior

User speaks:

> “I want a birthday gift for my mom under 2000, something elegant and useful.”

System should:

1. transcribe speech,
2. parse the intent,
3. run the same search pipeline,
4. show ranked products.

### Keep it simple first

For the hackathon, only implement:

- mic button,
- speech to text,
- use the existing search flow.

Do not overbuild voice reply or real-time conversation until the base flow is stable.

---

## 12. Cart, Payment, and Tracking Architecture

### Cart

The cart should store:

- product,
- quantity,
- price,
- image,
- subtotal.

### Razorpay payment

Use Razorpay to:

- create order,
- collect payment,
- verify payment result.

### Order tracking

Use the order model to track:

- status,
- timeline events,
- shipping address,
- payment status.

### Why this matters

This turns the app from “recommendation demo” into a real commerce story.

---

## 13. Data Model Notes

### Product model

The product schema already supports the fields we need for intelligent gifting:

- name,
- description,
- price,
- tags,
- occasion,
- recipient,
- featured,
- rating,
- stock.

This is excellent for AI ranking.

### Order model

The order schema already contains:

- customer details,
- items,
- totals,
- status,
- shipping address,
- Razorpay payment fields,
- timeline.

That means the commerce flow has a real place to live.

### Recommendation data rule

Always keep product metadata clean.

If possible:

- lowercase tags,
- consistent occasion labels,
- consistent recipient labels,
- keep stock and featured flags updated.

---

## 14. How To Present This In A Hackathon PPT

This section is important.

You do not want a boring feature list.
You want a story.

### Suggested PPT flow

#### Slide 1: Title

- GiftGenie
- AI-powered gift discovery
- one-line value proposition

#### Slide 2: Problem

Explain:

- people waste time choosing gifts,
- gift shopping is emotional and uncertain,
- generic search results are not enough.

#### Slide 3: Solution

Explain:

- GiftGenie is an AI shopping companion,
- it asks smart questions,
- it finds real products,
- it helps users decide faster.

#### Slide 4: Demo Flow

Show the actual journey:

1. open site,
2. click Get Started with AI,
3. answer quiz,
4. receive recommendations,
5. add to cart,
6. pay,
7. track order.

#### Slide 5: Why Our AI Is Special

Talk about:

- structured product retrieval,
- MongoDB-backed recommendations,
- quiz-based preference capture,
- fallback results when exact matches are missing.

#### Slide 6: Architecture

Show a simple diagram:

UI → Quiz / Chat → AI Layer → MongoDB Search → Product Cards → Cart → Razorpay → Orders

#### Slide 7: Key Features

List:

- AI quiz,
- chatbot,
- voice search,
- cart,
- payment,
- order tracking.

#### Slide 8: Tech Stack

Mention:

- Next.js,
- React,
- TypeScript,
- MongoDB,
- Mongoose,
- Groq,
- Vercel AI SDK,
- Razorpay,
- Framer Motion.

#### Slide 9: Future Roadmap

Mention what is next:

- personalization memory,
- wishlist,
- compare products,
- order notifications,
- analytics.

#### Slide 10: Closing

End with a strong line:

> GiftGenie turns gift confusion into confident action.

### PPT design tips

- Use 1 idea per slide.
- Keep text short.
- Show screenshots, not paragraphs.
- Use the actual app UI as the hero.
- Add flow diagrams and one architecture slide.
- Make the product story emotional, not technical-only.
- Use consistent colors and fonts.
- Put the strongest visual on the opening and closing slides.

### Best demo script

The person presenting should say something like:

> “Instead of forcing users to browse endless products, GiftGenie asks a few smart questions and uses AI to find the best gifts from our MongoDB catalog. If exact matches are missing, it still returns the closest useful options, so the journey never breaks.”

That line explains the product value very well.

---

## 15. Development Principles For The Team

When building anything new, follow these rules:

### 1. Keep it intelligent

Every feature should reduce user confusion.

### 2. Keep it grounded in data

Do not hallucinate products or pretend recommendations are real if they are not backed by the catalog.

### 3. Keep it fast

AI that feels slow will feel broken.

### 4. Keep it resilient

If exact matches fail, show close matches.

### 5. Keep it beautiful

Hackathon judges notice product quality and visual polish quickly.

---

## 16. Practical Notes For Future Development

- Reuse the existing product model instead of creating parallel recommendation data.
- Keep the chatbot and quiz connected to the same recommendation engine.
- Make sure product tagging stays consistent in the seed data.
- Add analytics later so we know which recommendations convert.
- Treat the search engine as a scoring system, not a yes/no filter.

---

## 17. Short Summary

GiftGenie already has a strong AI shopping foundation:

- storefront UI,
- chatbot assistant,
- MongoDB product retrieval,
- auth scaffolding,
- order model,
- seeding pipeline.

The best next build is:

1. AI quiz,
2. voice search,
3. cart + Razorpay payment,
4. mock tracking,
5. polish features.

If we execute that well, GiftGenie will feel like a real AI gifting concierge instead of a demo.