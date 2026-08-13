import * as cheerio from "cheerio";
import { BaseScraper, RawScrapedProduct } from "../types";
import { uploadImageFromUrl } from "../imagekit";
import { enrichProductData } from "../enrichment";
import { appendProductToJson } from "../jsonWriter";
import { fetchWithAntiDetect } from "../antiDetect";

export class ChewyScraper implements BaseScraper {
  async scrape(url: string): Promise<RawScrapedProduct> {
    console.log(`Scraping Chewy URL with Anti-Detect API: ${url}`);
    const html = await fetchWithAntiDetect(url);
    const $ = cheerio.load(html);
    
    const name = $("meta[property='og:title']").attr("content") || $('h1').first().text().trim() || "Unknown Pet Product";
    
    let price = 0;
    const priceText = $('.kib-product-price, [data-testid="price"]').first().text().replace(/[^0-9.]/g, '');
    if (priceText) {
      const parsedUsd = parseFloat(priceText) || 0;
      price = parsedUsd * 83; // Convert USD to INR
    }
    
    let description = $("meta[property='og:description']").attr("content") || $("meta[name='description']").attr("content") || "No description provided.";
    
    const images: string[] = [];
    const mainImage = $("meta[property='og:image']").attr("content");
    if (mainImage) images.push(mainImage);

    $('img.kib-image').each((_, el) => {
      let src = $(el).attr('src') || $(el).attr('data-src');
      if (src && !images.includes(src)) {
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
      brand: "Chewy / HUFT",
      category: "Pets"
    };
  }

  async processProduct(url: string) {
    try {
      const rawProduct = await this.scrape(url);
      const uploadedImages = [];
      let i = 1;
      const slug = rawProduct.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
      
      if (rawProduct.name.includes("Unknown")) {
          throw new Error("Failed to scrape valid product data.");
      }

      for (const imgUrl of rawProduct.images.slice(0, 3)) {
        console.log(`Uploading image ${i} to ImageKit...`);
        const uploadedUrl = await uploadImageFromUrl(imgUrl, `${slug}-${i}`);
        uploadedImages.push(uploadedUrl);
        i++;
      }
      
      console.log(`Enriching data for "${rawProduct.name}" using Groq...`);
      const enrichedData = await enrichProductData(rawProduct);
      
      const finalProduct = {
        name: rawProduct.name,
        slug: slug,
        description: rawProduct.description,
        brand: rawProduct.brand,
        category: rawProduct.category,
        attributes: enrichedData.attributes,
        variants: [
          {
            sku: `CW-${slug.substring(0, 10).toUpperCase()}-1`,
            price: rawProduct.price,
            stock: 150,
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
      
      appendProductToJson(finalProduct);
      console.log(`Successfully processed "${rawProduct.name}"!`);
      return finalProduct;
    } catch (err) {
      console.error(`Failed to process ${url}:`, err);
      return null;
    }
  }

  async scrapeCategory(categoryUrl: string): Promise<string[]> {
    console.log(`Extracting product links from Chewy Category: ${categoryUrl}`);
    const html = await fetchWithAntiDetect(categoryUrl);
    const $ = cheerio.load(html);
    
    const productLinks: string[] = [];
    $('a[href*="/dp/"]').each((_, el) => {
      let href = $(el).attr('href');
      if (href) {
        if (href.startsWith('/')) {
          href = 'https://www.chewy.com' + href;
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
