import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

export async function fetchWithAntiDetect(url: string): Promise<string> {
  const API_KEY = process.env.SCRAPER_API_KEY;
  if (!API_KEY) {
    throw new Error("SCRAPER_API_KEY is not defined in .env.local");
  }

  // We pass render=true so ScraperAPI fully executes the React/SPA Javascript before returning HTML
  const scraperApiUrl = `http://api.scraperapi.com?api_key=${API_KEY}&url=${encodeURIComponent(url)}&render=true`;
  
  console.log(`Routing request through ScraperAPI...`);
  const response = await fetch(scraperApiUrl);
  
  if (!response.ok) {
    throw new Error(`ScraperAPI failed with status: ${response.status} ${response.statusText}`);
  }
  
  return await response.text(); // Return the pure HTML
}
