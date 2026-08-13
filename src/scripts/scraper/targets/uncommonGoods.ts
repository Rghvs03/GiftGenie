import * as cheerio from "cheerio";
import { BaseScraper, RawScrapedProduct } from "../types";
import { uploadImageFromUrl } from "../imagekit";
import { enrichProductData } from "../enrichment";
import { appendProductToJson } from "../jsonWriter";
import { fetchWithAntiDetect } from "../antiDetect";

export class UncommonGoodsScraper implements BaseScraper {
  async scrape(url: string): Promise<RawScrapedProduct> {
    console.log(`Scraping Uncommon Goods URL with Anti-Detect API: ${url}`);
    
    // Get the fully rendered HTML securely via ScraperAPI
    const html = await fetchWithAntiDetect(url);
    const $ = cheerio.load(html);
    
    // Selectors specific to Uncommon Goods
    // (We use generic fallbacks to ensure we get something if structure slightly changes)
    const name = $('h1').first().text().trim() || $("meta[property='og:title']").attr("content") || "Unknown Product";
    const priceText = $('.price, [data-testid="price"]').first().text().replace(/[^0-9.]/g, '') || "0";
    const price = parseFloat(priceText) || 0;
    
    let description = $('.description, #description, .product-story').text().trim();
    if (!description) {
      description = $("meta[name='description']").attr("content") || "No description provided.";
    }
    
    // Extract images
    const images: string[] = [];
    const mainImage = $("meta[property='og:image']").attr("content");
    if (mainImage) images.push(mainImage);

    $('img').each((_, el) => {
      let src = $(el).attr('src') || $(el).attr('data-src');
      if (src && src.includes('product') && !images.includes(src)) {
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
      brand: "Uncommon Goods",
      category: "Gifts"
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
            sku: `UG-${slug.substring(0, 10).toUpperCase()}-1`,
            price: rawProduct.price,
            stock: 100, // mock stock
            images: uploadedImages.length > 0 ? uploadedImages : rawProduct.images
          }
        ],
        giftingProfile: enrichedData.giftingProfile,
        aiJustification: enrichedData.aiJustification,
        published: true,
        featured: false,
        rating: 4.5 + Math.random() * 0.5,
        reviewCount: Math.floor(Math.random() * 200) + 10,
        source: 'scraped'
      };
      
      // 4. Ingestion
      appendProductToJson(finalProduct);
      console.log(`Successfully processed "${rawProduct.name}"!`);
      
    } catch (err) {
      console.error(`Failed to process ${url}:`, err);
    }
  }
}

// Simple CLI runner
async function run() {
  const scraper = new UncommonGoodsScraper();
  // We can pass a specific product URL, or a list
  const sampleUrl = "https://www.uncommongoods.com/product/custom-star-map-night-light"; 
  const targetUrl = process.argv[2] || sampleUrl;
  
  await scraper.processProduct(targetUrl);
}

if (require.main === module) {
  run();
}
