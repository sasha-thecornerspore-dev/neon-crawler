export interface Game {
  id: string;
  title: string;
  description: string;
  genre: string;
  url: string;
  thumbnailUrl?: string;
  source: string;
  isEmbeddable: boolean;
}

export enum AppState {
  IDLE = 'IDLE',
  CRAWLING = 'CRAWLING',
  BROWSING = 'BROWSING',
  PLAYING = 'PLAYING',
  HISTORY = 'HISTORY',
  ERROR = 'ERROR'
}

export interface CrawlerLogEntry {
  id: string;
  message: string;
  timestamp: string;
  type: 'info' | 'success' | 'warning' | 'error';
}

export interface SearchFilters {
  genre?: string;
  query: string;
}