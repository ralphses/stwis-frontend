import { Product } from '@/types';

type ProductConditionSource = {
  condition?: unknown;
  grade?: unknown;
  state?: unknown;
};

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
