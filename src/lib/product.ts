export type AudienceKey = 'men' | 'women' | 'kids';

export const AUDIENCE_OPTIONS: { key: AudienceKey; label: string; navLabel: string }[] = [
  { key: 'men', label: 'Men', navLabel: "Men's Eyewear" },
  { key: 'women', label: 'Women', navLabel: "Women's Eyewear" },
  { key: 'kids', label: 'Kids', navLabel: "Kids' Eyewear" },
];

export function isValidAudience(value: unknown): value is AudienceKey {
  return value === 'men' || value === 'women' || value === 'kids';
}

/**
 * Derive numeric stock from a Supabase product record.
 * Never defaults missing/null stock to "in stock" blindly when stock column is explicitly 0.
 */
export function getProductStock(product: any): number {
  if (!product) return 0;
  if (typeof product.stock === 'number' && Number.isFinite(product.stock)) {
    return Math.max(0, Math.floor(product.stock));
  }
  if (typeof product.stock === 'string' && product.stock.trim() !== '') {
    const parsed = parseInt(product.stock, 10);
    if (Number.isFinite(parsed)) return Math.max(0, parsed);
  }
  // Fallback only if legacy object explicitly provides boolean inStock (e.g., demo fallback object)
  if (typeof product.inStock === 'boolean') {
    return product.inStock ? 1 : 0;
  }
  return 0;
}

export function isProductInStock(product: any): boolean {
  return getProductStock(product) > 0;
}

/**
 * Extract assigned audience list ('men' | 'women' | 'kids') from a product.
 * Supports both a first-class `products.audience` array column (post-migration)
 * and a `specs.audience` fallback (pre-migration).
 * Does NOT default products to unisex.
 */
export function getProductAudiences(product: any): AudienceKey[] {
  if (!product) return [];

  if (Array.isArray(product.audience)) {
    return Array.from(new Set(product.audience.filter(isValidAudience)));
  }

  if (product.specs && typeof product.specs === 'object' && !Array.isArray(product.specs)) {
    const fromSpecs = product.specs.audience;
    if (Array.isArray(fromSpecs)) {
      return Array.from(new Set(fromSpecs.filter(isValidAudience)));
    }
  }

  return [];
}

export function getAudienceLabel(key: AudienceKey): string {
  return AUDIENCE_OPTIONS.find((opt) => opt.key === key)?.label || key;
}

/**
 * Normalize product specs for display (handles string, JSON object, or null safely).
 * Avoids Object.entries() on a plain string (which otherwise renders character-by-character).
 */
export function extractProductSpecs(specs: any): {
  type: 'entries' | 'text' | 'empty';
  entries: [string, string][];
  text: string;
} {
  if (!specs) return { type: 'empty', entries: [], text: '' };

  if (typeof specs === 'string') {
    const trimmed = specs.trim();
    if (!trimmed) return { type: 'empty', entries: [], text: '' };
    return { type: 'text', entries: [], text: trimmed };
  }

  if (typeof specs === 'object' && !Array.isArray(specs)) {
    const entries: [string, string][] = [];
    let rawDetails = '';

    for (const [key, value] of Object.entries(specs)) {
      if (key === 'audience') continue; // internal audience metadata
      if (key === '_details' && typeof value === 'string') {
        rawDetails = value.trim();
        continue;
      }
      if (value === null || value === undefined || value === '') continue;
      entries.push([key, String(value)]);
    }

    if (entries.length > 0) {
      return { type: 'entries', entries, text: rawDetails };
    }
    if (rawDetails) {
      return { type: 'text', entries: [], text: rawDetails };
    }
  }

  return { type: 'empty', entries: [], text: '' };
}

/**
 * Build a specs payload preserving any existing user specs while optionally embedding
 * audience metadata when the dedicated `products.audience` column is not yet migrated.
 */
export function buildSpecsWithAudienceFallback(rawSpecs: any, audience: AudienceKey[]): any {
  const cleanAudience = Array.from(new Set(audience.filter(isValidAudience)));

  if (rawSpecs === null || rawSpecs === undefined || rawSpecs === '') {
    return cleanAudience.length > 0 ? { audience: cleanAudience } : null;
  }

  if (typeof rawSpecs === 'string') {
    const trimmed = rawSpecs.trim();
    if (!trimmed) return cleanAudience.length > 0 ? { audience: cleanAudience } : null;
    if (cleanAudience.length === 0) return trimmed;
    return { _details: trimmed, audience: cleanAudience };
  }

  if (typeof rawSpecs === 'object' && !Array.isArray(rawSpecs)) {
    const copy = { ...rawSpecs };
    if (cleanAudience.length > 0) {
      copy.audience = cleanAudience;
    } else {
      delete copy.audience;
    }
    return Object.keys(copy).length > 0 ? copy : null;
  }

  return rawSpecs;
}

/**
 * Detect whether a Supabase/PostgREST error indicates a missing column or function
 * (used strictly for backward compatibility before a migration is applied).
 */
export function isMissingSchemaError(error: any, identifier?: string): boolean {
  if (!error) return false;
  const code = String(error.code || '');
  const msg = String(error.message || '').toLowerCase();
  const details = String(error.details || '').toLowerCase();
  const idMatch = identifier ? msg.includes(identifier.toLowerCase()) || details.includes(identifier.toLowerCase()) : true;

  return (
    (code === 'PGRST204' || code === '42703' || code === 'PGRST202' || code === '42883' ||
      msg.includes('could not find the') || msg.includes('column') && msg.includes('does not exist') ||
      msg.includes('function') && msg.includes('does not exist')) &&
    idMatch
  );
}

/**
 * Safely sanitize HTML strings for product descriptions if rich HTML is stored.
 */
export function sanitizeDescriptionHtml(html: string): string {
  if (typeof window === 'undefined' || !html) return '';
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');

  const blockedTags = ['script', 'style', 'iframe', 'object', 'embed', 'form', 'input', 'button', 'link', 'meta'];
  blockedTags.forEach((tag) => {
    doc.querySelectorAll(tag).forEach((el) => el.remove());
  });

  doc.querySelectorAll('*').forEach((el) => {
    for (const attr of Array.from(el.attributes)) {
      const name = attr.name.toLowerCase();
      const val = attr.value.trim().toLowerCase();
      if (name.startsWith('on') || ((name === 'href' || name === 'src') && val.startsWith('javascript:'))) {
        el.removeAttribute(attr.name);
      }
    }
  });

  return doc.body.innerHTML;
}

export function looksLikeHtml(text: string): boolean {
  return /<\/?(p|br|ul|ol|li|h[1-6]|strong|em|b|i|div|span)\b[^>]*>/i.test(text);
}
