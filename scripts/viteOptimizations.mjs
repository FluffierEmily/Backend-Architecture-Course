import path from 'node:path';
import { build } from 'esbuild';
import { Prism, normalizeTokens, themes } from 'prism-react-renderer';

const VIRTUAL_ABBREV_ID = 'virtual:abbreviation-index';
const RESOLVED_ABBREV_ID = '\0virtual:abbreviation-index';

const VIRTUAL_CODE_ID = 'virtual:highlighted-code';
const RESOLVED_CODE_ID = '\0virtual:highlighted-code';

/**
 * Bundle a TypeScript data module in memory with esbuild and import it as an ESM module.
 * Works identically in Vite dev, Vite build, Vite SSR, and Vitest threads without temp files.
 */
async function loadTsModule(absPath) {
  const result = await build({
    entryPoints: [absPath],
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'node',
    target: 'node20',
  });
  const code = result.outputFiles[0].text;
  const dataUrl = `data:text/javascript;base64,${Buffer.from(code, 'utf8').toString('base64')}`;
  return import(dataUrl);
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildThemeStyleLookup(theme) {
  const byType = new Map();
  for (const rule of theme.styles) {
    if (rule.languages && !rule.languages.includes('typescript') && !rule.languages.includes('ts')) {
      continue;
    }
    for (const type of rule.types) {
      const existing = byType.get(type);
      byType.set(type, existing ? { ...existing, ...rule.style } : { ...rule.style });
    }
  }
  return byType;
}

function highlightCodeToCompactLines(code, theme, styleByType, palette, paletteMap) {
  const trimmed = code.trimEnd();
  const rawTokens = Prism.tokenize(trimmed, Prism.languages.typescript);
  const normalized = normalizeTokens(rawTokens);

  return normalized.map((line) => {
    const compactLine = [];
    for (const token of line) {
      if (token.empty) continue;
      let merged = null;
      for (const type of token.types) {
        const s = styleByType.get(type);
        if (s) {
          merged = merged ? { ...merged, ...s } : { ...s };
        }
      }

      const styleObj = {};
      if (merged?.color && merged.color !== theme.plain.color) {
        styleObj.color = merged.color;
      }
      if (merged?.fontStyle && merged.fontStyle !== 'normal') {
        styleObj.fontStyle = merged.fontStyle;
      }
      if (merged?.opacity !== undefined && merged.opacity !== 1) {
        styleObj.opacity = merged.opacity;
      }

      const keys = Object.keys(styleObj);
      if (keys.length === 0) {
        if (compactLine.length > 0 && typeof compactLine[compactLine.length - 1] === 'string') {
          compactLine[compactLine.length - 1] += token.content;
        } else {
          compactLine.push(token.content);
        }
      } else {
        const key = JSON.stringify(styleObj);
        let idx = paletteMap.get(key);
        if (idx === undefined) {
          idx = palette.length;
          palette.push(styleObj);
          paletteMap.set(key, idx);
        }
        const prev = compactLine[compactLine.length - 1];
        if (Array.isArray(prev) && prev[1] === idx) {
          prev[0] += token.content;
        } else {
          compactLine.push([token.content, idx]);
        }
      }
    }
    return compactLine;
  });
}

export function courseDataOptimizationsPlugin(rootDir = process.cwd()) {
  const abbrevPath = path.resolve(rootDir, 'src/data/abbreviations.ts');
  const techPath = path.resolve(rootDir, 'src/data/technologies.ts');
  const archDir = path.resolve(rootDir, 'src/data/architectures');
  const archIndexPath = path.resolve(archDir, 'index.ts');

  let abbrevModuleCode = null;
  let codeModuleCode = null;

  async function buildAbbrevModule() {
    if (abbrevModuleCode) return abbrevModuleCode;
    const mod = await loadTsModule(abbrevPath);
    const entries = mod.ABBREVIATIONS;

    const compactEntries = [];
    const tokenToId = {};
    const allTokens = [];

    for (const entry of entries) {
      compactEntries.push({
        id: entry.id,
        term: entry.term,
        fullName: entry.fullName,
        shortTooltip: entry.shortTooltip,
        category: entry.category,
        hasDrawer: Boolean(entry.drawer),
      });
      const tokens = [entry.term, ...(entry.aliases ?? [])];
      for (const token of tokens) {
        tokenToId[token] = entry.id;
        allTokens.push(token);
      }
    }

    const sortedTokens = [...new Set(allTokens)].sort((a, b) => b.length - a.length);
    const regexSource = `(?<![A-Za-z0-9_])(${sortedTokens.map(escapeRegExp).join('|')})(?![A-Za-z0-9_])`;

    abbrevModuleCode = [
      `const ENTRIES = ${JSON.stringify(compactEntries)};`,
      `const TOKEN_TO_ID = ${JSON.stringify(tokenToId)};`,
      `export const TERM_INDEX_BY_ID = Object.create(null);`,
      `for (const entry of ENTRIES) { TERM_INDEX_BY_ID[entry.id] = entry; }`,
      `export const TERM_INDEX_BY_TOKEN = Object.create(null);`,
      `for (const [token, id] of Object.entries(TOKEN_TO_ID)) { TERM_INDEX_BY_TOKEN[token] = TERM_INDEX_BY_ID[id]; }`,
      `export const ABBREVIATION_REGEX = new RegExp(${JSON.stringify(regexSource)}, 'g');`,
    ].join('\n');

    return abbrevModuleCode;
  }

  async function buildHighlightedCodeModule() {
    if (codeModuleCode) return codeModuleCode;
    const mod = await loadTsModule(archIndexPath);
    const theme = themes.nightOwl;
    const styleByType = buildThemeStyleLookup(theme);
    const palette = [];
    const paletteMap = new Map();
    const byId = {};

    for (const arch of mod.ARCHITECTURE_MODULES) {
      for (const comp of arch.codeComparisons) {
        byId[comp.id] = {
          problem: highlightCodeToCompactLines(
            comp.problemCode,
            theme,
            styleByType,
            palette,
            paletteMap
          ),
          refactored: highlightCodeToCompactLines(
            comp.refactoredCode,
            theme,
            styleByType,
            palette,
            paletteMap
          ),
        };
      }
    }

    codeModuleCode = [
      `export const HIGHLIGHT_PLAIN_COLOR = ${JSON.stringify(theme.plain.color ?? '#d6deeb')};`,
      `export const HIGHLIGHT_PALETTE = ${JSON.stringify(palette)};`,
      `export const HIGHLIGHTED_CODE_BY_ID = ${JSON.stringify(byId)};`,
    ].join('\n');

    return codeModuleCode;
  }

  return {
    name: 'course-data-optimizations',
    resolveId(id) {
      if (id === VIRTUAL_ABBREV_ID) return RESOLVED_ABBREV_ID;
      if (id === VIRTUAL_CODE_ID) return RESOLVED_CODE_ID;
      return null;
    },
    async load(id) {
      if (id === RESOLVED_ABBREV_ID) {
        return buildAbbrevModule();
      }
      if (id === RESOLVED_CODE_ID) {
        return buildHighlightedCodeModule();
      }
      return null;
    },
    handleHotUpdate({ file, modules, server }) {
      const normalized = path.resolve(file);
      const invalidated = [];
      if (normalized === abbrevPath || normalized === techPath) {
        abbrevModuleCode = null;
        const m = server.moduleGraph.getModuleById(RESOLVED_ABBREV_ID);
        if (m) invalidated.push(m);
      }
      if (normalized.startsWith(archDir + path.sep)) {
        codeModuleCode = null;
        const m = server.moduleGraph.getModuleById(RESOLVED_CODE_ID);
        if (m) invalidated.push(m);
      }
      if (invalidated.length > 0) {
        for (const m of invalidated) server.moduleGraph.invalidateModule(m);
        return [...modules, ...invalidated];
      }
      return undefined;
    },
  };
}
