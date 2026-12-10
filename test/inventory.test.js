import { test } from "node:test";
import assert from "node:assert/strict";
import { addItem, createInventory, expiringSoon, lowStock, removeItem, totalUnits } from "../src/inventory.js";

test("addItem creates a new item", () => {
  const inv = createInventory();
  addItem(inv, { name: "rice", quantity: 10, category: "grains" });
  assert.deepEqual(inv.get("rice"), { name: "rice", quantity: 10, category: "grains", expiresOn: null });
});

test("addItem merges quantities and keeps the earliest expiry", () => {
  const inv = createInventory();
  addItem(inv, { name: "milk", quantity: 4, expiresOn: "2027-01-20" });
  addItem(inv, { name: "milk", quantity: 2, expiresOn: "2027-01-10" });
  assert.equal(inv.get("milk").quantity, 6);
  assert.equal(inv.get("milk").expiresOn, "2027-01-10");
});

test("removeItem never goes below zero and drops empty items", () => {
  const inv = createInventory();
  addItem(inv, { name: "beans", quantity: 3 });
  assert.equal(removeItem(inv, "beans", 5), 3);
  assert.equal(inv.has("beans"), false);
  assert.equal(removeItem(inv, "nothing", 1), 0);
});

test("lowStock lists items at or below the threshold, lowest first", () => {
  const inv = createInventory();
  addItem(inv, { name: "pasta", quantity: 20 });
  addItem(inv, { name: "oil", quantity: 2 });
  addItem(inv, { name: "flour", quantity: 5 });
  assert.deepEqual(lowStock(inv).map((i) => i.name), ["oil", "flour"]);
});

test("expiringSoon includes both edges of the window, skips others, soonest first", () => {
  const inv = createInventory();
  addItem(inv, { name: "yogurt", quantity: 1, expiresOn: "2027-01-17" });
  addItem(inv, { name: "bread", quantity: 1, expiresOn: "2027-01-10" });
  addItem(inv, { name: "milk", quantity: 1, expiresOn: "2027-01-12" });
  addItem(inv, { name: "old", quantity: 1, expiresOn: "2027-01-09" });
  addItem(inv, { name: "late", quantity: 1, expiresOn: "2027-01-18" });
  addItem(inv, { name: "rice", quantity: 1 });
  const today = new Date(2027, 0, 10);
  assert.deepEqual(expiringSoon(inv, 7, today).map((i) => i.name), ["bread", "milk", "yogurt"]);
});

test("expiringSoon handles windows that cross a month end", () => {
  const inv = createInventory();
  addItem(inv, { name: "eggs", quantity: 1, expiresOn: "2027-02-02" });
  assert.deepEqual(expiringSoon(inv, 3, new Date(2027, 0, 30)).map((i) => i.name), ["eggs"]);
  assert.deepEqual(expiringSoon(inv, 2, new Date(2027, 0, 30)), []);
});

test("totalUnits adds everything up", () => {
  const inv = createInventory();
  addItem(inv, { name: "a", quantity: 2 });
  addItem(inv, { name: "b", quantity: 3 });
  assert.equal(totalUnits(inv), 5);
});
