import { GoogleGenAI } from "@google/genai";
import { Game } from "../types";

// Helper to generate a unique ID
const generateId = () => Math.random().toString(36).substr(2, 9);

export class GeminiService {
  private ai: GoogleGenAI;
  private apiKey: string;

  constructor() {
    this.apiKey = process.env.API_KEY || '';
    if (!this.apiKey) {
      console.error("API_KEY is not defined in environment variables.");
    }
    this.ai = new GoogleGenAI({ apiKey: this.apiKey });
  }

  async crawlForGames(query: string, setLog: (msg: string) => void): Promise<Game[]> {
    if (!this.apiKey) {
      throw new Error("Missing API Key");
    }

    setLog(`Initializing Crawler Protocol v2.5...`);
    setLog(`Targeting search vector: "${query}"`);

    try {
      setLog(`Connecting to global neural network...`);
      
      // Updated prompt to prioritize embeddable content
      const prompt = `
        You are an autonomous web crawler specialized in finding playable free HTML5 web games that can be embedded in an iframe.
        Perform a Google Search to find 4 to 6 high-quality, free-to-play web games related to: "${query}".
        
        CRITICAL CRITERIA:
        1. Prioritize "Embed-Friendly" URLs. Look for direct game links on platforms like itch.io (e.g., html.itch.zone links), simmer.io, gotm.io, or generic HTML5 game hosting.
        2. Avoid major portals (like Miniclip homepages) that are known to strictly block iframes (X-Frame-Options: DENY).
        3. If a direct "embed" URL is found (e.g. ending in index.html or on a subdomain like 'play.'), prefer that over the landing page.
        
        Format your response as a strict pipe-separated list (CSV style but with |).
        Format:
        Title | Genre | URL | Short Description (max 15 words)

        Example Output:
        Doom Clone | Shooter | https://html.itch.zone/html/12345/index.html | A retro FPS running in browser.
        Space Invaders | Arcade | https://monitor-quest.com/play | Classic alien shooter.

        Do not include any markdown formatting like **bold** or tables. Just the raw lines.
      `;

      const response = await this.ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }],
        },
      });

      setLog(`Data stream received. Parsing packets...`);

      const text = response.text || "";
      const lines = text.split('\n');
      const games: Game[] = [];

      for (const line of lines) {
        const parts = line.split('|').map(p => p.trim());
        if (parts.length >= 4) {
          const [title, genre, url, description] = parts;
          
          // Basic validation to ensure it looks like a URL
          if (url.startsWith('http')) {
             games.push({
              id: generateId(),
              title,
              genre,
              url,
              description,
              source: new URL(url).hostname,
              isEmbeddable: true // We assume true initially, but UI will handle blockers
            });
          }
        }
      }

      setLog(`Index updated. Found ${games.length} playable entities.`);
      return games;

    } catch (error) {
      console.error("Gemini Crawl Error:", error);
      setLog(`CRITICAL FAILURE: Signal lost. ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }
}

export const geminiService = new GeminiService();