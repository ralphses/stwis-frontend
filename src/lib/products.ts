import { Product } from '@/types';

type CategoryLookup = { id?: number | string; name?: string; reference?: string };

const CATEGORY_ID_FALLBACKS: Record<string, string> = {
  '1': 'Phones',
  '2': 'Laptops',
  '3': 'Desktops',
  '4': 'Accessories',
};

/** Resolve category names, references, and legacy numeric IDs to one shop label. */
export function resolveCategoryName(value: unknown, categories: CategoryLookup[] = []): string {
  const raw = String(value ?? '').trim();
  if (!raw || raw.toLowerCase() === 'all') return '';
  if (raw.toLowerCase() === 'deals') return 'Deals';

  const matched = categories.find((category) =>
    String(category.id ?? '') === raw ||
    String(category.reference ?? '').toLowerCase() === raw.toLowerCase() ||
    String(category.name ?? '').toLowerCase() === raw.toLowerCase()
  );
  const candidate = matched?.name || CATEGORY_ID_FALLBACKS[raw] || raw;
  const lower = candidate.toLowerCase();
  if (lower.includes('phone') || lower.includes('mobile')) return 'Phones';
  if (lower.includes('laptop') || lower.includes('computer') || lower.includes('notebook')) return 'Laptops';
  if (lower.includes('desktop') || lower.includes('workstation') || lower === 'pc') return 'Desktops';
  if (lower.includes('accessor') || lower.includes('audio') || lower.includes('headphone')) return 'Accessories';
  return candidate;
}

type ProductConditionSource = {
  condition?: unknown;
  grade?: unknown;
  state?: unknown;
};

export interface ProductSpecificationEntry {
  label: string;
  value: string;
}

export function getSpecificationEntries(value: Product['specifications']): ProductSpecificationEntry[] {
  if (!value) return [];
  if (typeof value === 'object') {
    return Object.entries(value)
      .filter(([, entry]) => entry !== null && entry !== undefined && String(entry).trim() !== '')
      .map(([label, entry]) => ({ label, value: String(entry) }));
  }

  const text = value.trim();
  if (!text) return [];
  try {
    const parsed = JSON.parse(text);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return getSpecificationEntries(parsed as Record<string, string>);
    }
  } catch {
    // Legacy products store their complete specification summary as plain text.
  }
  return [{ label: 'Specifications', value: text }];
}

export function getSpecificationsFormValue(value: Product['specifications']): string {
  if (!value) return '';
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return getSpecificationsFormValue(parsed as Record<string, string>);
      }
    } catch {
      return value;
    }
    return value;
  }
  return Object.entries(value).map(([label, entry]) => `${label}: ${String(entry)}`).join('\n');
}

const FAKER_CATEGORY_MAP: Record<string, string> = {
  'daniela pacocha': 'Phones',
  'maria anderson': 'Laptops',
  'cale glover': 'Desktops',
  'xzavier christiansen': 'Accessories',
  'oleta douglas': 'Phones',
};

/**
 * Resolve the condition/grade shown for a product without assuming that all
 * inventory is used or sourced from the UK.
 */
export function getConditionLabel(
  product?: ProductConditionSource | null,
): string {
  const source = product as ProductConditionSource | undefined;
  const value = source?.condition ?? source?.grade ?? source?.state;

  if (typeof value === 'string' && value.trim()) {
    return value.trim();
  }

  return 'Quality Product';
}

/**
 * Robust helper to retrieve or infer the display category of a product.
 * Handles:
 * 1. String categories (e.g. "Phones")
 * 2. Category objects (e.g. { id: 1, name: "Phones" })
 * 3. Seed/Faker categories from Laravel test data
 * 4. Inferring from product title, reference, or specifications if category is missing/null
 */
export function getCategoryName(product?: Partial<Product> | null): string {
  if (!product) return 'Phones';

  // 1. Direct string category
  if (typeof (product as Record<string, unknown>).category === 'string') {
    const raw = ((product as Record<string, unknown>).category as string).trim();
    if (raw) {
      const lower = raw.toLowerCase();
      if (FAKER_CATEGORY_MAP[lower]) {
        return FAKER_CATEGORY_MAP[lower];
      }
      return raw.charAt(0).toUpperCase() + raw.slice(1);
    }
  }

  // 2. Category object
  if (product.category && typeof product.category === 'object' && product.category.name) {
    const name = product.category.name.trim();
    const lower = name.toLowerCase();
    if (FAKER_CATEGORY_MAP[lower]) {
      return FAKER_CATEGORY_MAP[lower];
    }
    return name.charAt(0).toUpperCase() + name.slice(1);
  }

  // 3. Fallback inference based on title, reference, and specifications
  const text = `${product.title || ''} ${product.reference || ''} ${typeof product.specifications === 'string' ? product.specifications : ''}`.toLowerCase();

  if (/iphone|galaxy|pixel|phone|samsung|redmi|tecno|infinix|oppo|vivo|nokia|huawei|mobile/i.test(text)) {
    return 'Phones';
  }
  if (/macbook|laptop|notebook|thinkpad|xps|latitude|zenbook|elitebook|probook|chromebook/i.test(text)) {
    return 'Laptops';
  }
  if (/desktop|imac|pc|tower|workstation|elitedesk|optiplex|all-in-one|prodesk|mac studio|thinkcentre/i.test(text)) {
    return 'Desktops';
  }
  if (/airpod|headphone|earbud|headset|charger|cable|adapter|case|screen protector|watch|accessory|mouse|keyboard|dock/i.test(text)) {
    return 'Accessories';
  }

  // 4. By category_id
  if (product.category_id === 1) return 'Phones';
  if (product.category_id === 2) return 'Laptops';
  if (product.category_id === 3) return 'Desktops';
  if (product.category_id === 4) return 'Accessories';

  return 'Phones';
}
