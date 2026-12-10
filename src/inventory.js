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

/**
 * Adds stock. If the item already exists, its quantity goes up and the
 * earliest expiry date is kept.
 * @param {Map<string, Item>} inventory
 * @param {{name: string, quantity: number, category?: string, expiresOn?: string|null}} item
 */
export function addItem(inventory, { name, quantity, category = "other", expiresOn = null }) {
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
 */
export function removeItem(inventory, name, quantity) {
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

function toISODate(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

/**
 * Items expiring from today up to today + days (both inclusive), soonest first.
 * Items without an expiry date, or already expired, are left out.
 * @param {Map<string, Item>} inventory
 * @param {number} days
 * @param {Date} [today]  injectable for tests
 */
export function expiringSoon(inventory, days, today = new Date()) {
  const end = new Date(today.getFullYear(), today.getMonth(), today.getDate() + days);
  const from = toISODate(today);
  const to = toISODate(end);
  return [...inventory.values()]
    .filter((item) => item.expiresOn && item.expiresOn >= from && item.expiresOn <= to)
    .sort((a, b) => a.expiresOn.localeCompare(b.expiresOn));
}

/** Total units across all items. */
export function totalUnits(inventory) {
  let total = 0;
  for (const item of inventory.values()) total += item.quantity;
  return total;
}
