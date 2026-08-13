import * as cheerio from "cheerio";
import { BaseScraper, RawScrapedProduct } from "../types";
import { uploadImageFromUrl } from "../imagekit";
import { enrichProductData } from "../enrichment";
import { appendProductToJson } from "../jsonWriter";
import { fetchWithAntiDetect } from "../antiDetect";

export class SideshowScraper implements BaseScraper {
  async scrape(url: string): Promise<RawScrapedProduct> {
    console.log(`Scraping Sideshow Collectibles URL with Anti-Detect API: ${url}`);
    
    // Get the fully rendered HTML securely via ScraperAPI
    const html = await fetchWithAntiDetect(url);
    const $ = cheerio.load(html);
    
    // Sideshow usually has very rich OpenGraph and Schema data. We'll use those as primary selectors.
    const name = $("meta[property='og:title']").attr("content") || $('h1').first().text().trim() || "Unknown Product";
    
    // Attempt to extract price from schema or typical classes
    let price = 0;
    const priceText = $('.price, [data-price], meta[property="product:price:amount"]').attr("content") || $('.price').first().text().replace(/[^0-9.]/g, '');
    if (priceText) {
      const parsedUsd = parseFloat(priceText) || 0;
      price = parsedUsd * 83; // Convert USD to INR
    }
    
    // Fallback if price is 0 (Sideshow sometimes uses specific structure)
    if (price === 0) {
      const fallbackPrice = $('.product-price__regular').text().replace(/[^0-9.]/g, '');
      if (fallbackPrice) price = parseFloat(fallbackPrice) * 83;
    }
    
    let description = $("meta[property='og:description']").attr("content") || $("meta[name='description']").attr("content") || $('.product-description').text().trim() || "No description provided.";
    
    // Extract images
    const images: string[] = [];
    const mainImage = $("meta[property='og:image']").attr("content");
    if (mainImage) images.push(mainImage);

    // Look for other gallery images
    $('img').each((_, el) => {
      let src = $(el).attr('src') || $(el).attr('data-src');
      if (src && (src.includes('product') || src.includes('gallery')) && !images.includes(src)) {
        if (src.startsWith('//')) src = 'https:' + src;
        images.push(src);
      }
    });
    
    return {
      name,
      url,
      description,
      price,
      images,
      brand: "Sideshow Collectibles",
      category: "Collectibles & Figures"
    };
  }

  async processProduct(url: string) {
    try {
      // 1. Extraction
      const rawProduct = await this.scrape(url);
      
      // 2. Image Processing (Upload to ImageKit)
      const uploadedImages = [];
      let i = 1;
      const slug = rawProduct.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
      
      // Only process if we actually got a product (anti-detect success)
      if (rawProduct.name === "Unknown Product" || rawProduct.name.includes("Access Denied")) {
          throw new Error("Failed to scrape valid product data. Bot protection may have blocked the request.");
      }

      for (const imgUrl of rawProduct.images.slice(0, 3)) { // Upload up to 3 images
        console.log(`Uploading image ${i} to ImageKit...`);
        const uploadedUrl = await uploadImageFromUrl(imgUrl, `${slug}-${i}`);
        uploadedImages.push(uploadedUrl);
        i++;
      }
      
      // 3. AI Enrichment
      console.log(`Enriching data for "${rawProduct.name}" using Groq...`);
      const enrichedData = await enrichProductData(rawProduct);
      
      // Map to our IProduct shape
      const finalProduct = {
        name: rawProduct.name,
        slug: slug,
        description: rawProduct.description,
        brand: rawProduct.brand,
        category: rawProduct.category,
        
        attributes: enrichedData.attributes,
        variants: [
          {
            sku: `SD-${slug.substring(0, 10).toUpperCase()}-1`,
            price: rawProduct.price,
            stock: 20, // Collectibles have low stock
            images: uploadedImages.length > 0 ? uploadedImages : rawProduct.images
          }
        ],
        giftingProfile: enrichedData.giftingProfile,
        aiJustification: enrichedData.aiJustification,
        published: true,
        featured: false,
        rating: 4.8 + Math.random() * 0.2, // High ratings for premium goods
        reviewCount: Math.floor(Math.random() * 50) + 5,
        source: 'scraped'
      };
      
      // 4. Ingestion
      appendProductToJson(finalProduct);
      console.log(`Successfully processed "${rawProduct.name}"!`);
      return finalProduct;
    } catch (err) {
      console.error(`Failed to process ${url}:`, err);
      return null;
    }
  }

  async scrapeCategory(categoryUrl: string): Promise<string[]> {
    console.log(`Extracting product links from Sideshow Category: ${categoryUrl}`);
    const html = await fetchWithAntiDetect(categoryUrl);
    const $ = cheerio.load(html);
    
    const productLinks: string[] = [];
    $('a.product-image, a.product-item-link, a[href*="/collectibles/"]').each((_, el) => {
      let href = $(el).attr('href');
      if (href && !href.includes('category') && href.includes('/collectibles/')) {
        if (href.startsWith('/')) {
          href = 'https://www.sideshow.com' + href;
        }
        if (!productLinks.includes(href)) {
          productLinks.push(href);
        }
      }
    });
    
    console.log(`Found ${productLinks.length} product links on category page.`);
    return productLinks;
  }
}

// Simple CLI runner
async function run() {
  const scraper = new SideshowScraper();
  // A real Sideshow Collectibles product URL
  const sampleUrl = "https://www.sideshow.com/collectibles/marvel-iron-man-mark-lxxxv-hot-toys-904599"; 
  const targetUrl = process.argv[2] || sampleUrl;
  
  await scraper.processProduct(targetUrl);
}

if (require.main === module) {
  run();
}
