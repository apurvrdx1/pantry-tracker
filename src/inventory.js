// Pantry Tracker: a tiny inventory library for a community food bank.
// Items are kept in a plain Map keyed by name.

/**
 * @typedef {Object} Item
 * @property {string} name
 * @property {number} quantity
 * @property {string} category
 * @property {string|null} expiresOn  ISO date (YYYY-MM-DD) or null for non-perishables
 */

export function createInventory() {
  return new Map();
}

function assertQuantity(quantity) {
  if (!Number.isInteger(quantity) || quantity <= 0) {
    throw new RangeError(`quantity must be a positive integer, got ${String(quantity)}`);
  }
}

function assertExpiresOn(expiresOn) {
  if (expiresOn === null) return;
  const match = typeof expiresOn === "string" && /^(\d{4})-(\d{2})-(\d{2})$/.exec(expiresOn);
  if (match) {
    const [year, month, day] = match.slice(1).map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    if (date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day) {
      return;
    }
  }
  throw new TypeError(`expiresOn must be null or a valid YYYY-MM-DD date, got ${String(expiresOn)}`);
}

/**
 * Adds stock. If the item already exists, its quantity goes up and the
 * earliest expiry date is kept.
 * Throws RangeError for a non-positive-integer quantity and TypeError for an
 * invalid expiresOn; the inventory is left unchanged.
 * @param {Map<string, Item>} inventory
 * @param {{name: string, quantity: number, category?: string, expiresOn?: string|null}} item
 */
export function addItem(inventory, { name, quantity, category = "other", expiresOn = null }) {
  assertQuantity(quantity);
  assertExpiresOn(expiresOn);
  const existing = inventory.get(name);
  if (existing) {
    existing.quantity += quantity;
    if (expiresOn && (!existing.expiresOn || expiresOn < existing.expiresOn)) {
      existing.expiresOn = expiresOn;
    }
    return existing;
  }
  const created = { name, quantity, category, expiresOn };
  inventory.set(name, created);
  return created;
}

/**
 * Takes stock out (for example when a family picks up a parcel).
 * Returns how many were actually removed.
 * Throws RangeError for a non-positive-integer quantity.
 */
export function removeItem(inventory, name, quantity) {
  assertQuantity(quantity);
  const existing = inventory.get(name);
  if (!existing) return 0;
  const removed = Math.min(existing.quantity, quantity);
  existing.quantity -= removed;
  if (existing.quantity === 0) inventory.delete(name);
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
