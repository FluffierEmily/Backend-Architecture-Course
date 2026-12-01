/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_FIREBASE_API_KEY?: string;
  readonly VITE_FIREBASE_AUTH_DOMAIN?: string;
  readonly VITE_FIREBASE_PROJECT_ID?: string;
  readonly VITE_FIREBASE_STORAGE_BUCKET?: string;
  readonly VITE_FIREBASE_MESSAGING_SENDER_ID?: string;
  readonly VITE_FIREBASE_APP_ID?: string;
  readonly VITE_FIREBASE_MEASUREMENT_ID?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare module 'virtual:abbreviation-index' {
  export type TermIndexCategory =
    | 'architecture'
    | 'data'
    | 'networking'
    | 'security'
    | 'reliability'
    | 'ops'
    | 'technology'
    | 'general';

  export interface TermIndexEntry {
    id: string;
    term: string;
    fullName: string;
    shortTooltip: string;
    category: TermIndexCategory;
    hasDrawer: boolean;
  }

  export const TERM_INDEX_BY_ID: Record<string, TermIndexEntry>;
  export const TERM_INDEX_BY_TOKEN: Record<string, TermIndexEntry>;
  export const ABBREVIATION_REGEX: RegExp;
}

declare module 'virtual:highlighted-code' {
  import type { CSSProperties } from 'react';

  export type CompactCodeToken = string | [string, number];
  export type CompactCodeLine = CompactCodeToken[];

  export interface PrehighlightedComparison {
    problem: CompactCodeLine[];
    refactored: CompactCodeLine[];
  }

  export const HIGHLIGHT_PLAIN_COLOR: string;
  export const HIGHLIGHT_PALETTE: CSSProperties[];
  export const HIGHLIGHTED_CODE_BY_ID: Record<string, PrehighlightedComparison>;
}
