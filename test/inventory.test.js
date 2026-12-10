import { test } from "node:test";
import assert from "node:assert/strict";
import { addItem, createInventory, lowStock, removeItem, totalUnits } from "../src/inventory.js";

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

test("addItem rejects invalid quantities with a RangeError naming the field", () => {
  const inv = createInventory();
  addItem(inv, { name: "rice", quantity: 2 });
  for (const quantity of [0, -1, 1.5, NaN, Infinity, "3", undefined]) {
    assert.throws(() => addItem(inv, { name: "rice", quantity }), { name: "RangeError", message: /quantity/ });
    assert.throws(() => addItem(inv, { name: "new", quantity }), RangeError);
  }
  assert.equal(inv.size, 1);
  assert.equal(inv.get("rice").quantity, 2);
});

test("addItem rejects invalid expiry dates with a TypeError and leaves inventory unchanged", () => {
  const inv = createInventory();
  addItem(inv, { name: "milk", quantity: 1, expiresOn: "2027-01-20" });
  for (const expiresOn of ["next tuesday", "2027-1-5", "2027-02-30", "2027-13-01", "2027-01-10T00:00", 20270110, ""]) {
    assert.throws(() => addItem(inv, { name: "milk", quantity: 5, expiresOn }), TypeError);
    assert.throws(() => addItem(inv, { name: "new", quantity: 5, expiresOn }), TypeError);
  }
  assert.equal(inv.size, 1);
  assert.deepEqual(inv.get("milk"), { name: "milk", quantity: 1, category: "other", expiresOn: "2027-01-20" });
});

test("addItem accepts null and real dates, including leap days", () => {
  const inv = createInventory();
  addItem(inv, { name: "a", quantity: 1, expiresOn: null });
  addItem(inv, { name: "b", quantity: 1, expiresOn: "2028-02-29" });
  assert.equal(inv.get("b").expiresOn, "2028-02-29");
  assert.throws(() => addItem(inv, { name: "c", quantity: 1, expiresOn: "2027-02-29" }), TypeError);
});

test("removeItem rejects invalid quantities with a RangeError and leaves inventory unchanged", () => {
  const inv = createInventory();
  addItem(inv, { name: "beans", quantity: 3 });
  for (const quantity of [0, -2, 1.5, NaN, "1", undefined]) {
    assert.throws(() => removeItem(inv, "beans", quantity), { name: "RangeError", message: /quantity/ });
    assert.throws(() => removeItem(inv, "missing", quantity), RangeError);
  }
  assert.equal(inv.get("beans").quantity, 3);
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
