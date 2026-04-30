// src/lib/mongo-service.ts
import { connectDB } from "@/server/db";
import Product from "@/server/models/Product";

type VaultProduct = {
  id: string;
  name: string;
  price: number;
  description: string;
  images: string[];
  slug: string;
  tags: string[];
  reason?: string;
};

const SEARCH_CACHE_TTL_MS = 5 * 60 * 1000;
const SEARCH_CACHE_MAX_SIZE = 250;

const searchCache = new Map<
  string,
  { expiresAt: number; value: VaultProduct[] }
>();
const inFlightSearches = new Map<string, Promise<VaultProduct[]>>();

const KNOWN_OCCASIONS = new Set([
  "birthday",
  "anniversary",
  "wedding",
  "housewarming",
  "baby shower",
  "graduation",
  "valentine",
  "christmas",
  "diwali",
  "other",
]);

const KNOWN_RECIPIENTS = new Set([
  "mom",
  "mother",
  "dad",
  "father",
  "partner",
  "wife",
  "husband",
  "girlfriend",
  "boyfriend",
  "friend",
  "colleague",
  "boss",
  "child",
  "kid",
  "grandparent",
  "sibling",
  "brother",
  "sister",
  "anyone",
]);

function normalizeOccasionInput(occasion?: string) {
  if (!occasion) return "";

  const normalized = occasion.trim().toLowerCase();
  if (!normalized) return "";

  const aliasMap: Record<string, string> = {
    bday: "birthday",
    birthday: "birthday",
    anniversary: "anniversary",
    wedding: "wedding",
    marriage: "wedding",
    housewarming: "housewarming",
    house: "housewarming",
    babyshower: "baby shower",
    "baby shower": "baby shower",
    grad: "graduation",
    graduation: "graduation",
    valentine: "valentine",
    valentines: "valentine",
    xmas: "christmas",
    christmas: "christmas",
    diwali: "diwali",
  };

  return aliasMap[normalized] || normalized;
}

function normalizeRecipientInput(recipient?: string) {
  if (!recipient) return "";

  const normalized = recipient.trim().toLowerCase();
  if (!normalized) return "";

  const aliasMap: Record<string, string> = {
    mother: "Mom",
    mom: "Mom",
    father: "Dad",
    dad: "Dad",
    wife: "Partner",
    husband: "Partner",
    girlfriend: "Partner",
    boyfriend: "Partner",
    partner: "Partner",
    friend: "Friend",
    colleague: "Colleague",
    boss: "Boss",
    child: "Child",
    kid: "Child",
    kids: "Child",
    grandparent: "Grandparent",
    grandpa: "Grandparent",
    grandma: "Grandparent",
    brother: "Sibling",
    sister: "Sibling",
    sibling: "Sibling",
    anyone: "Anyone",
  };

  return aliasMap[normalized] || "";
}

function escapeRegex(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function tokenize(text: string) {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .map((term) => term.trim())
    .filter((term) => term.length >= 3);
}

function unique<T>(values: T[]) {
  return Array.from(new Set(values));
}

function buildSearchTerms(params: {
  description?: string;
  occasion?: string;
  recipient?: string;
  tags?: string[];
}) {
  const descriptionTerms = tokenize(params.description || "");

  const tagTerms = (params.tags || [])
    .map((tag) => tag.trim().toLowerCase())
    .filter(Boolean);

  const normalizedOccasion = normalizeOccasionInput(params.occasion);
  const normalizedRecipient = normalizeRecipientInput(params.recipient);
  const merged = new Set<string>([
    ...descriptionTerms,
    ...tagTerms,
    ...(normalizedOccasion ? [normalizedOccasion] : []),
    ...(normalizedRecipient ? [normalizedRecipient.toLowerCase()] : []),
  ]);

  return Array.from(merged).slice(0, 12);
}

function buildQueryKeywords(params: {
  description?: string;
  occasion?: string;
  recipient?: string;
  tags?: string[];
}) {
  const keywords = tokenize(params.description || "");
  const occasion = normalizeOccasionInput(params.occasion);
  const recipient = normalizeRecipientInput(params.recipient);

  if (occasion) {
    keywords.push(...tokenize(occasion));
  }

  if (recipient) {
    keywords.push(...tokenize(recipient));
  }

  if (params.tags?.length) {
    for (const tag of params.tags) {
      keywords.push(...tokenize(tag));
    }
  }

  return unique(keywords).slice(0, 16);
}

function scorePriceMatch(price: number, priceRange?: [number, number]): number {
  if (!priceRange) {
    return 0;
  }

  const [minPrice, maxPrice] = priceRange;
  const lower = Math.min(minPrice, maxPrice);
  const upper = Math.max(minPrice, maxPrice);
  const target = (lower + upper) / 2;
  const span = Math.max(upper - lower, target, 1);

  const distance =
    price < lower
      ? lower - price
      : price > upper
        ? price - upper
        : Math.abs(price - target) * 0.25;
  const rawScore = 1 - Math.min(distance / (span * 2), 1);

  return Math.max(rawScore, 0);
}

function scoreTextMatch(
  product: any,
  keywords: string[],
  normalizedOccasion: string,
  normalizedRecipient: string,
) {
  const textBlob = [
    product.name,
    product.description,
    product.category,
    ...(product.tags || []),
    ...(product.occasion || []),
    ...(product.recipient || []),
  ]
    .join(" ")
    .toLowerCase();

  let score = 0;
  const matchedReasons: string[] = [];

  for (const keyword of keywords) {
    if (textBlob.includes(keyword)) {
      score += keyword.length >= 6 ? 2 : 1;
      matchedReasons.push(keyword);
    }
  }

  if (
    normalizedOccasion &&
    textBlob.includes(normalizedOccasion.toLowerCase())
  ) {
    score += 3;
    matchedReasons.push(normalizedOccasion);
  }

  if (normalizedRecipient) {
    const recipientText = normalizedRecipient.toLowerCase();
    if (textBlob.includes(recipientText)) {
      score += 3;
      matchedReasons.push(normalizedRecipient);
    }
    if ((product.recipient || []).includes("Anyone")) {
      score += 0.5;
    }
  }

  if (product.featured) {
    score += 0.75;
  }

  if (typeof product.rating === "number") {
    score += product.rating / 5;
  }

  return {
    score,
    reason: matchedReasons.slice(0, 3).join(", "),
  };
}

function buildSearchCacheKey(params: {
  description?: string;
  priceRange?: [number, number];
  occasion?: string;
  tags?: string[];
}) {
  return JSON.stringify({
    description: params.description?.trim().toLowerCase() || "",
    priceRange: params.priceRange || null,
    occasion: params.occasion?.trim().toLowerCase() || "",
    tags: (params.tags || []).map((t) => t.toLowerCase()).sort(),
  });
}

function getCachedSearch(key: string): VaultProduct[] | null {
  const entry = searchCache.get(key);
  if (!entry) {
    return null;
  }

  if (Date.now() > entry.expiresAt) {
    searchCache.delete(key);
    return null;
  }

  return entry.value;
}

function setCachedSearch(key: string, value: VaultProduct[]) {
  if (searchCache.size >= SEARCH_CACHE_MAX_SIZE) {
    const firstKey = searchCache.keys().next().value;
    if (firstKey) {
      searchCache.delete(firstKey);
    }
  }

  searchCache.set(key, {
    value,
    expiresAt: Date.now() + SEARCH_CACHE_TTL_MS,
  });
}

/**
 * Placeholder MongoDB Service interface to handle product vault querying seamlessly
 * aligned with Master Prompt architecture.
 */
export async function searchVaultProducts(params: {
  description?: string;
  priceRange?: [number, number];
  occasion?: string;
  recipient?: string;
  tags?: string[];
}) {
  const cacheKey = buildSearchCacheKey(params);
  const cached = getCachedSearch(cacheKey);
  if (cached) {
    return cached;
  }

  const inFlight = inFlightSearches.get(cacheKey);
  if (inFlight) {
    return inFlight;
  }

  const searchPromise = (async () => {
    await connectDB();

    const normalizedOccasion = normalizeOccasionInput(params.occasion);
    const normalizedRecipient = normalizeRecipientInput(params.recipient);
    const normalizedTags = (params.tags || [])
      .map((tag) => tag.trim().toLowerCase())
      .filter(Boolean);
    const description = params.description?.trim() || "";
    const keywords = buildQueryKeywords({
      description,
      occasion: normalizedOccasion,
      recipient: normalizedRecipient,
      tags: normalizedTags,
    });
    const baseQuery: Record<string, any> = {
      published: true,
      stock: { $gt: 0 },
    };

    const strictQuery: Record<string, any> = { ...baseQuery };

    if (normalizedOccasion && KNOWN_OCCASIONS.has(normalizedOccasion)) {
      strictQuery.$or = [
        { occasion: { $in: [normalizedOccasion] } },
        {
          category: {
            $regex: `^${escapeRegex(normalizedOccasion)}$`,
            $options: "i",
          },
        },
        { tags: { $in: [normalizedOccasion] } },
      ];
    }

    if (
      normalizedRecipient &&
      KNOWN_RECIPIENTS.has(normalizedRecipient.toLowerCase())
    ) {
      strictQuery.recipient = {
        $in: [normalizedRecipient, "Anyone"],
      };
    }

    if (normalizedTags.length) {
      strictQuery.tags = { $in: normalizedTags };
    }

    if (params.priceRange && params.priceRange.length === 2) {
      strictQuery.price = {
        $gte: params.priceRange[0],
        $lte: params.priceRange[1],
      };
    }

    if (description) {
      strictQuery.$text = { $search: description };
    }

    const strictProducts = await Product.find(strictQuery)
      .sort(
        description
          ? { score: { $meta: "textScore" }, featured: -1, rating: -1 }
          : { featured: -1, rating: -1, createdAt: -1 },
      )
      .limit(12)
      .select(
        "_id name price description images slug tags category occasion recipient featured rating createdAt",
      )
      .lean();

    const broadQuery: Record<string, any> = {
      published: true,
      stock: { $gt: 0 },
    };

    if (params.priceRange && params.priceRange.length === 2) {
      broadQuery.price = {
        $gte: params.priceRange[0],
        $lte: params.priceRange[1],
      };
    }

    const broadProducts =
      strictProducts.length > 0
        ? strictProducts
        : await Product.find(broadQuery)
            .sort({ featured: -1, rating: -1, createdAt: -1 })
            .limit(120)
            .select(
              "_id name price description images slug tags category occasion recipient featured rating createdAt",
            )
            .lean();

    const ranked = broadProducts
      .map((product: any) => {
        const textScore = scoreTextMatch(
          product,
          keywords,
          normalizedOccasion,
          normalizedRecipient,
        );
        const priceScore = scorePriceMatch(product.price, params.priceRange);
        const titleBonus = description
          ? new RegExp(
              `\\b${escapeRegex(description.toLowerCase())}\\b`,
              "i",
            ).test(`${product.name} ${product.description}`.toLowerCase())
            ? 2
            : 0
          : 0;

        const totalScore = textScore.score * 3 + priceScore * 2 + titleBonus;

        return {
          ...product,
          __score: totalScore,
          __reason:
            textScore.reason ||
            (priceScore > 0.5 ? "Budget-aligned" : "Closest catalog match"),
        };
      })
      .sort((left: any, right: any) => {
        if (right.__score !== left.__score) return right.__score - left.__score;
        if ((right.featured ? 1 : 0) !== (left.featured ? 1 : 0)) {
          return (right.featured ? 1 : 0) - (left.featured ? 1 : 0);
        }
        if ((right.rating || 0) !== (left.rating || 0)) {
          return (right.rating || 0) - (left.rating || 0);
        }
        return (
          new Date(right.createdAt || 0).getTime() -
          new Date(left.createdAt || 0).getTime()
        );
      })
      .slice(0, 6);

    const mappedProducts: VaultProduct[] = ranked.map((p: any) => ({
      id: String(p._id),
      name: p.name,
      price: p.price,
      description: p.description,
      images: p.images || [],
      slug: p.slug,
      tags: p.tags || [],
      reason: p.__reason,
    }));

    setCachedSearch(cacheKey, mappedProducts);
    return mappedProducts;
  })();

  inFlightSearches.set(cacheKey, searchPromise);

  try {
    return await searchPromise;
  } finally {
    inFlightSearches.delete(cacheKey);
  }
}

/**
 * Fetches products for the storefront with pagination support.
 */
export async function getPaginatedProducts(params: {
  page?: number;
  limit?: number;
  category?: string;
  sortBy?: 'featured' | 'newest' | 'price-low' | 'price-high' | 'rating';
}) {
  await connectDB();

  const page = params.page || 1;
  const limit = params.limit || 9;
  const skip = (page - 1) * limit;

  const query: Record<string, any> = {
    published: true,
    stock: { $gt: 0 },
  };

  if (params.category && params.category !== 'All') {
    query.category = params.category;
  }

  let sort: Record<string, any> = { featured: -1, rating: -1, createdAt: -1 };
  
  if (params.sortBy === 'newest') sort = { createdAt: -1 };
  if (params.sortBy === 'price-low') sort = { price: 1 };
  if (params.sortBy === 'price-high') sort = { price: -1 };
  if (params.sortBy === 'rating') sort = { rating: -1 };

  const [products, total] = await Promise.all([
    Product.find(query)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    Product.countDocuments(query),
  ]);

  const mappedProducts = products.map((p: any) => ({
    id: String(p._id),
    name: p.name,
    price: p.price,
    originalPrice: p.originalPrice,
    discountPercent: p.discountPercent,
    description: p.description,
    images: p.images || [],
    slug: p.slug,
    tags: p.tags || [],
    rating: p.rating,
    reviewCount: p.reviewCount,
    featured: p.featured,
  }));

  return {
    products: mappedProducts,
    total,
    hasMore: skip + products.length < total,
  };
}

/**
 * Fetches a single product by its unique slug.
 */
export async function getProductBySlug(slug: string) {
  await connectDB();
  
  const product = await Product.findOne({ slug, published: true }).lean();
  
  if (!product) return null;

  return {
    id: String(product._id),
    name: product.name,
    price: product.price,
    originalPrice: product.originalPrice,
    discountPercent: product.discountPercent,
    description: product.description,
    images: product.images || [],
    slug: product.slug,
    tags: product.tags || [],
    category: product.category,
    rating: product.rating,
    reviewCount: product.reviewCount,
    featured: product.featured,
  };
}

/**
 * Fetches related products based on category, excluding the current product.
 */
export async function getRelatedProducts(category: string, currentProductId: string, limit: number = 4) {
  await connectDB();

  const products = await Product.find({
    category,
    _id: { $ne: currentProductId },
    published: true,
    stock: { $gt: 0 }
  })
    .sort({ featured: -1, rating: -1 })
    .limit(limit)
    .lean();

  return products.map((p: any) => ({
    id: String(p._id),
    name: p.name,
    price: p.price,
    originalPrice: p.originalPrice,
    discountPercent: p.discountPercent,
    description: p.description,
    images: p.images || [],
    slug: p.slug,
    tags: p.tags || [],
    rating: p.rating,
    reviewCount: p.reviewCount,
    featured: p.featured,
  }));
}
