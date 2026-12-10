// Pantry Tracker: a tiny inventory library for a community food bank.
// Items are kept in a plain Map keyed by name.

/**
 * @typedef {Object} Item
 * @property {string} name
 * @property {number} quantity
 * @property {string} category
 * @property {string|null} expiresOn  ISO date (YYYY-MM-DD) or null for non-perishables
 */

// Names that differ only by case or surrounding spaces share one key.
function keyFor(name) {
  return name.trim().toLowerCase();
}

export function createInventory() {
  return new Map();
}

/**
 * Adds stock. If the item already exists, its quantity goes up and the
 * earliest expiry date is kept.
 * @param {Map<string, Item>} inventory
 * @param {{name: string, quantity: number, category?: string, expiresOn?: string|null}} item
 */
export function addItem(inventory, { name, quantity, category = "other", expiresOn = null }) {
  name = name.trim();
  const existing = inventory.get(keyFor(name));
  if (existing) {
    existing.quantity += quantity;
    if (expiresOn && (!existing.expiresOn || expiresOn < existing.expiresOn)) {
      existing.expiresOn = expiresOn;
    }
    return existing;
  }
  const created = { name, quantity, category, expiresOn };
  inventory.set(keyFor(name), created);
  return created;
}

/** Looks an item up by name, ignoring case and surrounding spaces. */
export function getItem(inventory, name) {
  return inventory.get(keyFor(name));
}

/**
 * Takes stock out (for example when a family picks up a parcel).
 * Returns how many were actually removed.
 */
export function removeItem(inventory, name, quantity) {
  const key = keyFor(name);
  const existing = inventory.get(key);
  if (!existing) return 0;
  const removed = Math.min(existing.quantity, quantity);
  existing.quantity -= removed;
  if (existing.quantity === 0) inventory.delete(key);
  return removed;
}

/** Items at or below the threshold, lowest first. */
export function lowStock(inventory, threshold = 5) {
  return [...inventory.values()]
    .filter((item) => item.quantity <= threshold)
    .sort((a, b) => a.quantity - b.quantity);
}

/** Total units across all items. */
export function totalUnits(inventory) {
  let total = 0;
  for (const item of inventory.values()) total += item.quantity;
  return total;
}
