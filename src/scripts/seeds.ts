import mongoose from 'mongoose';
import { loadEnvConfig } from '@next/env';

// Load environment variables before importing lib/db
loadEnvConfig(process.cwd());

import { connectDB } from '../lib/db';
import Product from '../models/Product';
import Shop from '../models/Shop';
import { generateSearchKeywords } from '../lib/searchKeywords';
import { mock } from './mocks';

const sampleProducts = [
  // Birthday
  { name: 'Personalized LED Name Lamp', price: 899, category: 'Birthday', featured: true, has3DModel: true, modelUrl: '/models/placeholder.glb' },
  { name: 'Custom Birthday Photo Frame', price: 649, category: 'Birthday' },
  { name: 'Spa Gift Hamper', price: 1299, category: 'Birthday' },
  { name: 'Bluetooth Mini Speaker', price: 1499, category: 'Birthday' },
  { name: 'Scented Candle Set', price: 599, category: 'Birthday' },
  // Anniversary
  { name: 'Couple Name Cushion Set', price: 799, category: 'Anniversary', featured: true, has3DModel: true, modelUrl: '/models/placeholder.glb' },
  { name: 'Crystal Photo Frame', price: 1199, category: 'Anniversary' },
  { name: 'Wine & Cheese Hamper', price: 2499, category: 'Anniversary' },
  { name: 'Personalized Watch Box', price: 1599, category: 'Anniversary' },
  { name: 'Silver Plated Photo Album', price: 999, category: 'Anniversary' },
  // Home Decor
  { name: 'Macrame Wall Hanging', price: 849, category: 'Home Decor', featured: true, has3DModel: true, modelUrl: '/models/placeholder.glb' },
  { name: 'Terracotta Planter Set', price: 699, category: 'Home Decor' },
  { name: 'Handwoven Cushion Cover Set', price: 899, category: 'Home Decor' },
  { name: 'Brass Diya Stand', price: 749, category: 'Home Decor' },
  { name: 'Bamboo Desk Organizer', price: 549, category: 'Home Decor' },
  // Personalized
  { name: 'Custom Illustrated Portrait', price: 1499, category: 'Personalized', featured: true, has3DModel: true, modelUrl: '/models/placeholder.glb' },
  { name: 'Name Engraved Pen Set', price: 799, category: 'Personalized' },
  { name: 'Personalized Recipe Book', price: 999, category: 'Personalized' },
  { name: 'Custom Star Map Print', price: 1299, category: 'Personalized' },
  { name: 'Embroidered Name Handkerchief Set', price: 449, category: 'Personalized' },
  // Festive
  { name: 'Diwali Dry Fruits Hamper', price: 1899, category: 'Festive', featured: true, has3DModel: true, modelUrl: '/models/placeholder.glb' },
  { name: 'Rakhi Gift Set', price: 699, category: 'Festive' },
  { name: 'Christmas Cookie Hamper', price: 1199, category: 'Festive' },
  { name: 'Holi Colors Gift Box', price: 549, category: 'Festive' },
  { name: 'New Year Champagne & Chocolates', price: 2199, category: 'Festive' },
  // Kids & Toys
  { name: 'Wooden Building Blocks Set', price: 849, category: 'Kids & Toys' },
  { name: 'Personalized Storybook', price: 1199, category: 'Kids & Toys' },
  { name: 'Art & Craft Kit', price: 699, category: 'Kids & Toys' },
  { name: 'Mini Greenhouse Kit', price: 999, category: 'Kids & Toys' },
  { name: 'Soft Plush Animal Set', price: 1499, category: 'Kids & Toys' },
];

const categoryOccasionMap: Record<string, string[]> = {
  Birthday: ['Birthday'],
  Anniversary: ['Anniversary', 'Valentine'],
  'Home Decor': ['Housewarming'],
  Personalized: ['Birthday', 'Anniversary'],
  Festive: ['Diwali', 'Christmas'],
  'Kids & Toys': ['Birthday'],
  'Thank You': ['Other'],
  Graduation: ['Graduation'],
  Other: ['Other'],
};

const categoryRecipientMap: Record<string, string[]> = {
  Birthday: ['Friend', 'Sibling'],
  Anniversary: ['Partner'],
  'Home Decor': ['Anyone'],
  Personalized: ['Mom', 'Friend'],
  Festive: ['Family', 'Friend'],
  'Kids & Toys': ['Child'],
  'Thank You': ['Colleague', 'Boss'],
  Graduation: ['Friend'],
  Other: ['Anyone'],
};

function sanitizeRecipients(values: string[]): ('Mom' | 'Dad' | 'Partner' | 'Friend' | 'Colleague' | 'Child' | 'Grandparent' | 'Sibling' | 'Boss' | 'Anyone')[] {
  const allowed = new Set(['Mom', 'Dad', 'Partner', 'Friend', 'Colleague', 'Child', 'Grandparent', 'Sibling', 'Boss', 'Anyone']);
  return values.filter((value): value is ('Mom' | 'Dad' | 'Partner' | 'Friend' | 'Colleague' | 'Child' | 'Grandparent' | 'Sibling' | 'Boss' | 'Anyone') => allowed.has(value));
}

async function seedShop() {
  const existingShop = await Shop.findOne();
  if (!existingShop) {
    await Shop.create({
      name: 'GiftGenie Store',
      contactEmail: 'store@giftgenie.com',
      catalogPublished: true,
      ownerId: null,
      slug: 'giftgenie-store'
    });
    console.log('Shop seeded: GiftGenie Store');
  } else {
    console.log('Shop already exists');
  }
}

async function runSeed() {
  try {
    console.log('Connecting to DB...');
    await connectDB();
    console.log('Connected.');

    await seedShop();

    console.log('Clearing existing seeded products...');
    await Product.deleteMany({ source: 'seeded' });

    console.log('Seeding products...');
    const productsToInsert = mock.map((p) => {
      const tags = p.name.toLowerCase().split(' ').filter(Boolean);
      const occasion = categoryOccasionMap[p.category] ?? ['Other'];
      const recipient = sanitizeRecipients(categoryRecipientMap[p.category] ?? ['Anyone']);

      return {
        ...p,
        slug: p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''),
        description: `A beautiful ${p.name} perfect for gifting.`,
        images: [`https://placehold.co/600x400/CC2200/FFFFFF?text=${encodeURIComponent(p.name)}`],
        stock: Math.floor(Math.random() * 50) + 10,
        published: true,
        source: 'seeded',
        tags,
        occasion,
        recipient,
        searchKeywords: generateSearchKeywords({
          name: p.name,
          category: p.category,
          tags,
          occasion,
          recipient,
        }),
        rating: Number((Math.random() * 2 + 3).toFixed(1)), // 3.0 to 5.0
        reviewCount: Math.floor(Math.random() * 100),
      };
    });

    await Product.insertMany(productsToInsert);
    console.log(`Seeded ${productsToInsert.length} products successfully.`);

    console.log('Done!');
  } catch (err) {
    console.error('Seed error:', err);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from DB.');
  }
}

runSeed();
