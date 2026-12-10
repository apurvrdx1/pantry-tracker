import { test } from "node:test";
import assert from "node:assert/strict";
import { addItem, createInventory, getItem, lowStock, removeItem, totalUnits } from "../src/inventory.js";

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

test("names differing by case or spaces are one item with the first spelling", () => {
  const inv = createInventory();
  addItem(inv, { name: "Rice", quantity: 2 });
  addItem(inv, { name: "rice ", quantity: 3 });
  addItem(inv, { name: "RICE", quantity: 4 });
  assert.equal(inv.size, 1);
  assert.equal(getItem(inv, " rIce").name, "Rice");
  assert.equal(getItem(inv, "rice").quantity, 9);
});

test("removeItem works with any spelling", () => {
  const inv = createInventory();
  addItem(inv, { name: "Rice", quantity: 5 });
  assert.equal(removeItem(inv, " RICE ", 2), 2);
  assert.equal(getItem(inv, "Rice").quantity, 3);
  assert.equal(removeItem(inv, "rice", 3), 3);
  assert.equal(inv.size, 0);
});

test("lowStock lists items at or below the threshold, lowest first", () => {
  const inv = createInventory();
  addItem(inv, { name: "pasta", quantity: 20 });
  addItem(inv, { name: "oil", quantity: 2 });
  addItem(inv, { name: "flour", quantity: 5 });
  assert.deepEqual(lowStock(inv).map((i) => i.name), ["oil", "flour"]);
});

test("totalUnits adds everything up", () => {
  const inv = createInventory();
  addItem(inv, { name: "a", quantity: 2 });
  addItem(inv, { name: "b", quantity: 3 });
  assert.equal(totalUnits(inv), 5);
});
