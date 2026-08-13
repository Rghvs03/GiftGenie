export interface RawScrapedProduct {
  name: string;
  url: string;
  description: string;
  price: number;
  originalPrice?: number;
  images: string[];
  brand: string;
  category: string;
}

export interface BaseScraper {
  scrape(url: string): Promise<RawScrapedProduct>;
}
