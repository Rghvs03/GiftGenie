import fs from 'fs';
import path from 'path';

/**
 * MEGA CATALOG GENERATOR - GIFTGENIE
 * Designed for Hackathon/Production Grade diversity.
 */

const CATEGORIES = ['Birthday', 'Anniversary', 'Home Decor', 'Personalized', 'Festive', 'Kids & Toys', 'Thank You', 'Graduation', 'Other'];
const OCCASIONS = ['Birthday', 'Anniversary', 'Wedding', 'Housewarming', 'Baby Shower', 'Graduation', 'Valentine', 'Christmas', 'Diwali', 'Other'];
const RECIPIENTS = ['Mom', 'Dad', 'Partner', 'Friend', 'Colleague', 'Child', 'Grandparent', 'Sibling', 'Boss', 'Anyone'];

const ITEM_TEMPLATES = [
  {
    category: 'Festive',
    items: [
      { name: 'Pure Brass Puja Thali Set', baseDesc: 'Exquisite handcrafted brass thali with intricate Laksmi-Ganesha engravings. Perfect for Diwali, Griha Pravesh, and traditional ceremonies.', tags: ['brass', 'puja', 'traditional', 'spiritual', 'luxury', 'gold', 'handcrafted'] },
      { name: 'Premium Kaju Katli Gift Box', baseDesc: 'Authentic desi ghee Kaju Katli with real silver vark. Melt-in-mouth texture, low sugar, festive packaging.', tags: ['mithai', 'sweets', 'edible', 'food', 'diwali', 'haldiram style', 'fresh'] },
      { name: 'Terracotta Hand-Painted Diyas', baseDesc: 'Set of 12 vibrant, eco-friendly clay diyas. Hand-painted by local artisans with waterproof acrylic colors.', tags: ['diya', 'light', 'lamp', 'eco-friendly', 'artisanal', 'decor'] },
      { name: 'Silver-Plated Shagun Coin', baseDesc: '999 silver-plated coin with embossed Lakshmi-Ganesha. Comes in a premium velvet box for auspicious gifting.', tags: ['silver', 'coin', 'shagun', 'luck', 'precious', 'gold'] },
    ],
    imgQueries: ['brass-puja', 'indian-sweets', 'diwali-diyas', 'silver-coins']
  },
  {
    category: 'Personalized',
    items: [
      { name: 'Custom Name Leather Wallet', baseDesc: 'Genuine top-grain leather wallet with laser-engraved name. Sleek design with RFID protection.', tags: ['leather', 'wallet', 'accessory', 'men', 'style', 'custom'] },
      { name: 'Initial Gold-Plated Pendant', baseDesc: 'Minimalist 18k gold-plated alphabet pendant. Anti-tarnish, hypoallergenic, and perfect for daily wear.', tags: ['jewelry', 'necklace', 'gold', 'woman', 'fashion', 'minimalist'] },
      { name: 'Photo-Printed Magic Mug', baseDesc: 'Heat-sensitive ceramic mug that reveals your favorite memory when hot liquid is poured. Fun and sentimental.', tags: ['mug', 'coffee', 'magic', 'photo', 'memory', 'fun'] },
      { name: 'Engraved Wooden Desktop Organizer', baseDesc: 'Sustainable bamboo organizer with your name or quote. Includes phone stand and stationery slots.', tags: ['wood', 'office', 'desk', 'eco', 'sustainable', 'professional'] },
    ],
    imgQueries: ['leather-wallet', 'gold-necklace', 'photo-mug', 'desk-organizer']
  },
  {
    category: 'Home Decor',
    items: [
      { name: 'Aromatic Soy Wax Scented Candle', baseDesc: 'Premium soy wax candle in Sandalwood and Rose fragrance. 40-hour burn time, minimalist glass jar.', tags: ['candle', 'scent', 'fragrance', 'home', 'spa', 'relax', 'aesthetic'] },
      { name: 'Macrame Wall Hanging Art', baseDesc: 'Boho-chic hand-knotted cotton macrame wall hanging. Adds texture and warmth to any living room or bedroom.', tags: ['boho', 'wall art', 'cotton', 'handmade', 'decor', 'aesthetic'] },
      { name: 'Self-Watering Ceramic Planter', baseDesc: 'Modern geometric ceramic pot with built-in reservoir. Keeps indoor plants hydrated for up to 10 days.', tags: ['plant', 'garden', 'indoor', 'ceramic', 'modern', 'minimalist'] },
      { name: 'Embroidered Velvet Cushion Cover', baseDesc: 'Set of 2 royal blue velvet covers with gold zari work. Soft, luxurious, and elevates your sofa game.', tags: ['cushion', 'velvet', 'luxury', 'sofa', 'textile', 'blue'] },
    ],
    imgQueries: ['scented-candle', 'macrame', 'planter', 'velvet-cushion']
  },
  {
    category: 'Kids & Toys',
    items: [
      { name: 'Educational Wooden Alphabet Puzzle', baseDesc: 'Eco-friendly wooden puzzle for early learning. Non-toxic paint, smooth edges, helps with motor skills.', tags: ['toys', 'kids', 'educational', 'wood', 'learning', 'safe'] },
      { name: 'Giant Plush Teddy Bear', baseDesc: 'Super soft, 3-foot tall huggable teddy bear. Premium hypoallergenic stuffing, perfect for birthdays.', tags: ['plush', 'teddy', 'soft toy', 'kids', 'cute', 'cuddle'] },
      { name: 'DIY Science Experiment Kit', baseDesc: 'Fun kit with 20+ chemistry and physics experiments. Includes safe ingredients and illustrated manual.', tags: ['science', 'kit', 'stem', 'educational', 'game', 'smart'] },
      { name: 'Musical Baby Activity Mat', baseDesc: 'Bright, cushioned floor mat with hanging toys and foot-press piano keys. Stimulates sensory development.', tags: ['baby', 'mat', 'music', 'play', 'sensory', 'infant'] },
    ],
    imgQueries: ['kids-toys', 'teddy-bear', 'science-kit', 'baby-play']
  },
  {
    category: 'Birthday',
    items: [
      { name: 'Birthday Surprise Box with Balloons', baseDesc: 'Pre-assembled party in a box! Includes confetti, balloons, a banner, and a small chocolate box.', tags: ['party', 'surprise', 'celebration', 'box', 'fun'] },
      { name: 'Classic Chronograph Men Watch', baseDesc: 'Timeless stainless steel watch with blue dial. Water-resistant, Japanese movement, looks very premium.', tags: ['watch', 'accessory', 'men', 'time', 'luxury', 'blue'] },
      { name: 'Silk Infinity Scarf', baseDesc: 'Elegant 100% mulberry silk scarf with floral prints. Lightweight, soft, and adds a touch of class.', tags: ['silk', 'scarf', 'woman', 'fashion', 'floral', 'premium'] },
      { name: 'Bluetooth Noise-Cancelling Headphones', baseDesc: 'Wireless over-ear headphones with 40-hour battery. Crystal clear sound and comfortable for long use.', tags: ['tech', 'music', 'headphones', 'audio', 'wireless', 'gadget'] },
    ],
    imgQueries: ['party-box', 'men-watch', 'silk-scarf', 'headphones']
  }
];

// Unsplash collection of high-quality gift images
const UNSPLASH_IDS = [
  'photo-1549465220-1a8b9238cd48', 'photo-1513885535751-8b9238cd48', 'photo-1512909006721-3d6018887183',
  'photo-1544650039-228747443111', 'photo-1511285560929-80b456fea0bc', 'photo-1509281373149-e957c6296406',
  'photo-1513201099705-a9746e1e201f', 'photo-1512418490979-92798cec1380', 'photo-1517260911058-0fcfd733702f',
  'photo-1523275335684-37898b6baf30', 'photo-1572635196237-14b3f281503f', 'photo-1505740420928-5e560c06d30e',
  'photo-1542291026-7eec264c27ff', 'photo-1560343090-f0409e92791a', 'photo-1525966222134-fcfa99b8ae77',
  'photo-1584917865442-de89df76afd3', 'photo-1532323544230-7191fd51bc1b', 'photo-1491633582673-4dd558358d1b'
];

function generateSlug(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') + '-' + Math.floor(Math.random() * 1000);
}

function getRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateCatalog() {
  const products = [];
  const TOTAL_GOAL = 500;

  for (let i = 0; i < TOTAL_GOAL; i++) {
    const templateGroup = getRandom(ITEM_TEMPLATES);
    const item = getRandom(templateGroup.items);
    
    const price = Math.floor(Math.random() * 4000) + 299;
    const originalPrice = Math.random() > 0.3 ? price + Math.floor(Math.random() * 1000) + 200 : undefined;
    const discountPercent = originalPrice ? Math.round(((originalPrice - price) / originalPrice) * 100) : undefined;
    
    // Multi-recipient and occasion for diversity
    const numOccasions = Math.floor(Math.random() * 3) + 1;
    const itemOccasions = Array.from({ length: numOccasions }, () => getRandom(OCCASIONS));
    
    const numRecipients = Math.floor(Math.random() * 3) + 1;
    const itemRecipients = Array.from({ length: numRecipients }, () => getRandom(RECIPIENTS));

    const name = `${item.name}${i % 10 === 0 ? ' (Premium Edition)' : ''}`;
    
    // Diverse Image Seeding
    const imgId = getRandom(UNSPLASH_IDS);
    const imageUrl = `https://images.unsplash.com/${imgId}?auto=format&fit=crop&q=80&w=800`;

    products.push({
      name,
      slug: generateSlug(name),
      description: item.baseDesc + " This " + item.name.toLowerCase() + " is curated for the highest quality and makes for a heart-winning surprise that reflects deep care and thoughtfulness.",
      price,
      originalPrice,
      discountPercent,
      category: templateGroup.category,
      images: [imageUrl, imageUrl.replace('800', '801')],
      stock: Math.floor(Math.random() * 100) + 5,
      published: true,
      tags: [...item.tags, templateGroup.category.toLowerCase(), ...itemRecipients.map(r => r.toLowerCase()), ...itemOccasions.map(o => o.toLowerCase()), 'india', 'gift', 'premium'],
      occasion: Array.from(new Set(itemOccasions)),
      recipient: Array.from(new Set(itemRecipients)),
      has3DModel: i % 20 === 0,
      source: 'seeded',
      featured: i % 15 === 0,
      rating: Number((Math.random() * 1.5 + 3.5).toFixed(1)),
      reviewCount: Math.floor(Math.random() * 400) + 12,
      createdAt: new Date(Date.now() - Math.floor(Math.random() * 10000000000)).toISOString(),
      updatedAt: new Date().toISOString()
    });
  }

  const fileContent = `export const MOCK_PRODUCTS = ${JSON.stringify(products, null, 2)};`;
  fs.writeFileSync(path.join(process.cwd(), 'src', 'mock.ts'), fileContent);
  console.log(`Generated ${products.length} products into src/mock.ts`);
}

generateCatalog();
