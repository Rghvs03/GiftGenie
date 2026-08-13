import mongoose from "mongoose";
import { loadEnvConfig } from "@next/env";
import path from "path";

// Load environment variables immediately
loadEnvConfig(process.cwd());

const INDIAN_PRODUCTS = [
  { name: "Hand-Painted Clay Diya Set (Pack of 4)", price: 149, category: "Festive", occasion: ["Diwali", "Housewarming"], recipient: ["Anyone"], tags: ["diya", "clay", "handmade"], img: "photo-1574175643037-471249764508" },
  { name: "Traditional Block Print Cotton Scarf", price: 399, category: "Other", occasion: ["Birthday", "Anniversary"], recipient: ["Mom", "Partner"], tags: ["scarf", "cotton", "block print"], img: "photo-1590001158193-798d10907779" },
  { name: "Scented Rose Petal Potpourri Jar", price: 249, category: "Home Decor", occasion: ["Valentine", "Birthday"], recipient: ["Friend", "Partner"], tags: ["potpourri", "rose", "fragrance"], img: "photo-1602852854712-ff306ba2829c" },
  { name: "Brass Ganesha Pocket Idol", price: 299, category: "Festive", occasion: ["Housewarming", "Diwali"], recipient: ["Anyone", "Grandparent"], tags: ["ganesha", "brass", "idol"], img: "photo-1610992015762-34468f04ed81" },
  { name: "Handmade Neem Wood Comb", price: 199, category: "Other", occasion: ["Birthday"], recipient: ["Anyone"], tags: ["neem", "wood", "comb", "haircare"], img: "photo-1605721911519-3dfeb3be25e7" },
  { name: "Artisanal Masala Chai Sample Box", price: 275, category: "Other", occasion: ["Other", "Birthday"], recipient: ["Friend", "Grandparent"], tags: ["chai", "masala", "tea"], img: "photo-1544733422-251e539ca4b3" },
  { name: "Decorative Mirror Work Wall Hanging", price: 449, category: "Home Decor", occasion: ["Housewarming", "Diwali"], recipient: ["Anyone"], tags: ["mirror", "wall hanging", "decor"], img: "photo-1590001158193-798d10907779" },
  { name: "Zari Work Velvet Pouch", price: 349, category: "Festive", occasion: ["Wedding", "Birthday"], recipient: ["Partner", "Sibling"], tags: ["velvet", "pouch", "zari"], img: "photo-1605721911519-3dfeb3be25e7" },
  { name: "Classic Terracotta Kulhad Set (Pack of 2)", price: 180, category: "Home Decor", occasion: ["Other", "Housewarming"], recipient: ["Friend"], tags: ["terracotta", "kulhad", "tea"], img: "photo-1544733422-251e539ca4b3" },
  { name: "Hand-Woven Jute Desk Organizer", price: 499, category: "Home Decor", occasion: ["Graduation", "Birthday"], recipient: ["Colleague", "Friend"], tags: ["jute", "organizer", "eco-friendly"], img: "photo-1605721911519-3dfeb3be25e7" },
  { name: "Traditional Meenakari Trinket Box", price: 399, category: "Personalized", occasion: ["Anniversary", "Birthday"], recipient: ["Partner", "Mom"], tags: ["meenakari", "box", "jewelry"], img: "photo-1610992015762-34468f04ed81" },
  { name: "Hand-Poured Soy Candle with Marigold Petals", price: 425, category: "Home Decor", occasion: ["Diwali", "Birthday"], recipient: ["Anyone"], tags: ["candle", "soy", "marigold"], img: "photo-1602852854712-ff306ba2829c" },
  { name: "Wooden Elephant Figurine (Hand-Carved)", price: 349, category: "Home Decor", occasion: ["Housewarming", "Diwali"], recipient: ["Anyone"], tags: ["elephant", "wood", "carving"], img: "photo-1581009146145-b5ef03a74e7f" },
  { name: "Organic Turmeric & Saffron Soap Bar", price: 125, category: "Other", occasion: ["Birthday"], recipient: ["Anyone"], tags: ["organic", "soap", "turmeric"], img: "photo-1605721911519-3dfeb3be25e7" },
  { name: "Copper Water Bottle (Pure Hammered Copper)", price: 499, category: "Other", occasion: ["Birthday", "Anniversary"], recipient: ["Dad", "Anyone"], tags: ["copper", "bottle", "health"], img: "photo-1610992015762-34468f04ed81" },
  { name: "Traditional Warli Art Coaster Set", price: 299, category: "Home Decor", occasion: ["Housewarming", "Other"], recipient: ["Friend", "Anyone"], tags: ["warli", "art", "coasters"], img: "photo-1590001158193-798d10907779" },
  { name: "Silk Thread Bangles (Set of 4)", price: 249, category: "Festive", occasion: ["Wedding", "Diwali"], recipient: ["Partner", "Sibling"], tags: ["silk", "bangles", "handmade"], img: "photo-1590001158193-798d10907779" },
  { name: "Aromatic Sandalwood Incense Sticks (Premium)", price: 150, category: "Festive", occasion: ["Diwali", "Other"], recipient: ["Grandparent", "Anyone"], tags: ["sandalwood", "incense", "fragrance"], img: "photo-1602852854712-ff306ba2829c" },
  { name: "Embroidered Cotton Tote Bag", price: 375, category: "Other", occasion: ["Birthday", "Other"], recipient: ["Friend", "Sibling"], tags: ["tote", "cotton", "embroidery"], img: "photo-1590001158193-798d10907779" },
  { name: "Peacock Design Brass Bell", price: 450, category: "Home Decor", occasion: ["Housewarming", "Diwali"], recipient: ["Anyone"], tags: ["brass", "bell", "peacock"], img: "photo-1610992015762-34468f04ed81" },
  { name: "Hand-Painted Paper Mache Box", price: 320, category: "Home Decor", occasion: ["Birthday", "Other"], recipient: ["Friend", "Anyone"], tags: ["paper mache", "box", "kashmir"], img: "photo-1605721911519-3dfeb3be25e7" },
  { name: "Traditional Madhubani Painting Bookmark", price: 99, category: "Other", occasion: ["Graduation", "Birthday"], recipient: ["Anyone", "Colleague"], tags: ["madhubani", "bookmark", "art"], img: "photo-1590001158193-798d10907779" },
  { name: "Clay Incense Cone Holder (Ganesha)", price: 175, category: "Festive", occasion: ["Diwali", "Other"], recipient: ["Anyone"], tags: ["clay", "incense", "ganesha"], img: "photo-1574175643037-471249764508" },
  { name: "Hand-Blown Glass Tea Light Holders (Set of 2)", price: 299, category: "Home Decor", occasion: ["Housewarming", "Diwali"], recipient: ["Friend", "Partner"], tags: ["glass", "tea light", "decor"], img: "photo-1602852854712-ff306ba2829c" },
  { name: "Traditional Bandhani Print Handkerchiefs (Pack of 3)", price: 199, category: "Other", occasion: ["Birthday"], recipient: ["Dad", "Anyone"], tags: ["bandhani", "handkerchief", "cotton"], img: "photo-1590001158193-798d10907779" },
  { name: "Eco-Friendly Bamboo Toothbrush Case", price: 120, category: "Other", occasion: ["Other"], recipient: ["Anyone"], tags: ["bamboo", "case", "eco-friendly"], img: "photo-1605721911519-3dfeb3be25e7" },
  { name: "Saffron Infused Honey Jar (Small)", price: 350, category: "Other", occasion: ["Other", "Birthday"], recipient: ["Grandparent", "Anyone"], tags: ["honey", "saffron", "organic"], img: "photo-1544733422-251e539ca4b3" },
  { name: "Miniature Brass Spice Box (Masala Dabba)", price: 499, category: "Home Decor", occasion: ["Housewarming", "Other"], recipient: ["Mom", "Anyone"], tags: ["brass", "spice box", "miniature"], img: "photo-1610992015762-34468f04ed81" },
  { name: "Traditional Phulkari Embroidery Patch", price: 150, category: "Other", occasion: ["Other"], recipient: ["Anyone"], tags: ["phulkari", "embroidery", "patch"], img: "photo-1590001158193-798d10907779" },
  { name: "Hand-Crafted Jute Table Runner", price: 425, category: "Home Decor", occasion: ["Housewarming", "Diwali"], recipient: ["Anyone"], tags: ["jute", "table runner", "decor"], img: "photo-1590001158193-798d10907779" },
  { name: "Traditional Blue Pottery Tile Magnet", price: 199, category: "Home Decor", occasion: ["Other"], recipient: ["Anyone"], tags: ["blue pottery", "magnet", "jaipur"], img: "photo-1590001158193-798d10907779" },
  { name: "Organic Coconut Milk & Honey Soap", price: 135, category: "Other", occasion: ["Birthday"], recipient: ["Anyone"], tags: ["coconut", "honey", "soap"], img: "photo-1605721911519-3dfeb3be25e7" },
  { name: "Hand-Painted Wooden Spinning Top (Lattu)", price: 149, category: "Kids & Toys", occasion: ["Birthday", "Other"], recipient: ["Child"], tags: ["wooden", "toy", "lattu"], img: "photo-1581009146145-b5ef03a74e7f" },
  { name: "Traditional Gota Patti Hair Accessories", price: 225, category: "Festive", occasion: ["Wedding", "Diwali"], recipient: ["Partner", "Sibling"], tags: ["gota patti", "hair", "accessories"], img: "photo-1590001158193-798d10907779" },
  { name: "Aromatic Cardamom & Cinnamon Tea Blend", price: 299, category: "Other", occasion: ["Other", "Birthday"], recipient: ["Anyone"], tags: ["tea", "cardamom", "cinnamon"], img: "photo-1544733422-251e539ca4b3" },
  { name: "Hand-Carved Soapstone Tealight Holder", price: 380, category: "Home Decor", occasion: ["Housewarming", "Other"], recipient: ["Anyone"], tags: ["soapstone", "tealight", "carving"], img: "photo-1581009146145-b5ef03a74e7f" },
  { name: "Traditional Dhokra Art Metal Keychain", price: 249, category: "Personalized", occasion: ["Birthday", "Other"], recipient: ["Anyone"], tags: ["dhokra", "metal", "keychain"], img: "photo-1610992015762-34468f04ed81" },
  { name: "Handmade Paper Diary (Elephant Print)", price: 350, category: "Other", occasion: ["Birthday", "Graduation"], recipient: ["Friend", "Anyone"], tags: ["handmade paper", "diary", "elephant"], img: "photo-1581009146145-b5ef03a74e7f" },
  { name: "Traditional Silver Plated Puja Plate (Mini)", price: 499, category: "Festive", occasion: ["Diwali", "Housewarming"], recipient: ["Grandparent", "Anyone"], tags: ["silver plated", "puja", "plate"], img: "photo-1610992015762-34468f04ed81" },
  { name: "Organic Henna Powder Pack (Premium)", price: 180, category: "Festive", occasion: ["Wedding", "Diwali"], recipient: ["Anyone"], tags: ["henna", "organic", "mehendi"], img: "photo-1605721911519-3dfeb3be25e7" },
  { name: "Hand-Woven Cotton Placemats (Set of 2)", price: 325, category: "Home Decor", occasion: ["Housewarming", "Other"], recipient: ["Anyone"], tags: ["cotton", "placemats", "hand-woven"], img: "photo-1590001158193-798d10907779" },
  { name: "Traditional Terracotta Wall Mask", price: 450, category: "Home Decor", occasion: ["Housewarming", "Other"], recipient: ["Anyone"], tags: ["terracotta", "mask", "wall decor"], img: "photo-1574175643037-471249764508" },
  { name: "Aromatic Vetiver Root Bundle", price: 120, category: "Other", occasion: ["Other"], recipient: ["Anyone"], tags: ["vetiver", "root", "fragrance"], img: "photo-1602852854712-ff306ba2829c" },
  { name: "Hand-Painted Marble Coaster (Single)", price: 275, category: "Home Decor", occasion: ["Other"], recipient: ["Anyone"], tags: ["marble", "coaster", "hand-painted"], img: "photo-1590001158193-798d10907779" },
  { name: "Traditional Silk Cushion Cover (Small)", price: 399, category: "Home Decor", occasion: ["Housewarming", "Diwali"], recipient: ["Anyone"], tags: ["silk", "cushion cover", "decor"], img: "photo-1590001158193-798d10907779" },
  { name: "Organic Neem & Tulsi Face Wash", price: 250, category: "Other", occasion: ["Birthday"], recipient: ["Anyone"], tags: ["neem", "tulsi", "facewash"], img: "photo-1605721911519-3dfeb3be25e7" },
  { name: "Hand-Crafted Brass Incense Burner", price: 420, category: "Festive", occasion: ["Diwali", "Other"], recipient: ["Anyone"], tags: ["brass", "incense burner", "decor"], img: "photo-1610992015762-34468f04ed81" },
  { name: "Traditional Block Print Cotton Pouch", price: 199, category: "Other", occasion: ["Birthday", "Other"], recipient: ["Friend", "Anyone"], tags: ["block print", "pouch", "cotton"], img: "photo-1590001158193-798d10907779" },
  { name: "Hand-Painted Wooden Bird Figurine", price: 280, category: "Home Decor", occasion: ["Housewarming", "Other"], recipient: ["Anyone"], tags: ["wooden", "bird", "hand-painted"], img: "photo-1581009146145-b5ef03a74e7f" },
  { name: "Traditional Copper Tongue Scraper", price: 99, category: "Other", occasion: ["Other"], recipient: ["Anyone"], tags: ["copper", "tongue scraper", "health"], img: "photo-1610992015762-34468f04ed81" }
];

async function seedIndianGifts() {
  try {
    const { connectDB } = await import("../server/db");
    const Product = (await import("../server/models/Product")).default;
    const { generateSearchKeywords } = await import("../features/search/services/searchKeywords");

    console.log("Connecting to DB...");
    await connectDB();
    console.log("Connected.");

    const productsToInsert = INDIAN_PRODUCTS.map((p) => {
      const slug = p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
      const imageUrl = `https://images.unsplash.com/${p.img}?auto=format&fit=crop&q=80&w=800`;

      return {
        name: p.name,
        slug,
        description: `Experience the richness of Indian craftsmanship with this ${p.name.toLowerCase()}. A perfect blend of tradition and elegance, ideal for gifting.`,
        price: p.price,
        originalPrice: Math.round(p.price * 1.2),
        category: p.category,
        images: [imageUrl],
        stock: 50,
        published: true,
        tags: p.tags,
        occasion: p.occasion,
        recipient: p.recipient,
        searchKeywords: generateSearchKeywords({
          name: p.name,
          category: p.category as any,
          tags: p.tags,
          occasion: p.occasion as any,
          recipient: p.recipient as any,
        }),
        source: "seeded",
        featured: Math.random() > 0.7,
        rating: 4 + Math.random(),
        reviewCount: Math.floor(Math.random() * 500) + 50,
        has3DModel: false,
      };
    });

    console.log(`Inserting ${productsToInsert.length} products...`);
    await Product.insertMany(productsToInsert);
    console.log("Successfully seeded 50 Indian-style products!");

  } catch (error) {
    console.error("Error seeding Indian products:", error);
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected from DB.");
  }
}

seedIndianGifts();
