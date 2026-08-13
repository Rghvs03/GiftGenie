import { SideshowScraper } from "./targets/sideshow";
import { ChewyScraper } from "./targets/chewy";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function runBulk() {
  const sideshow = new SideshowScraper();
  const chewy = new ChewyScraper();
  
  // Target Pages
  const sideshowCategoryUrl = "https://www.sideshow.com/brands/marvel";
  const chewyCategoryUrl = "https://www.chewy.com/b/toys-315";
  
  try {
    const urls = await sideshow.scrapeCategory(sideshowCategoryUrl);
    
    if (urls.length === 0) {
      console.log("No URLs found. Exiting.");
      return;
    }

    console.log(`Starting bulk scrape for ${urls.length} products...`);
    
    let successCount = 0;
    
    // Process sequentially to respect AI rate limits and proxy limits
    for (const url of urls) {
      console.log(`\n--- Processing Product ${successCount + 1}/${urls.length} ---`);
      const result = await sideshow.processProduct(url);
      if (result) {
        successCount++;
      }
      
      // Sleep for 3 seconds to avoid rate-limiting Groq API
      console.log("Sleeping for 3 seconds...");
      await sleep(3000);
    }
    
    console.log(`\nBulk scrape complete! Successfully processed ${successCount} products.`);
    
  } catch (error) {
    console.error("Bulk scrape failed:", error);
  }
}

runBulk();
