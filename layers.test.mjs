import test from "node:test";
import assert from "node:assert/strict";
import {
  getLayerStackPlan,
  getLayerTransform,
  getInitialSelectedIds,
  getSelectedLayers,
  layerData,
  setViewMode,
  toggleLayer,
} from "./app.js";

const layers = [
  { id: "a", name: "A" },
  { id: "b", name: "B" },
  { id: "c", name: "C" },
];

test("toggleLayer adds and removes layer ids without disturbing order", () => {
  const selected = ["b"];

  assert.deepEqual(toggleLayer(selected, "a"), ["b", "a"]);
  assert.deepEqual(toggleLayer(selected, "b"), []);
});

test("getSelectedLayers returns layers in canonical stack order", () => {
  assert.deepEqual(getSelectedLayers(layers, ["c", "a"]).map((layer) => layer.id), [
    "a",
    "c",
  ]);
});

test("setViewMode accepts only supported preview modes", () => {
  assert.equal(setViewMode("layer-check"), "layer-check");
  assert.equal(setViewMode("merged"), "merged");
  assert.equal(setViewMode("unknown"), "layer-check");
});

test("getLayerTransform centers every merged layer while preserving depth", () => {
  assert.equal(getLayerTransform("merged", 0), "translate3d(0, 0, 8px) scale(1)");
  assert.equal(getLayerTransform("merged", 4), "translate3d(0, 0, 40px) scale(1)");
});

test("getLayerStackPlan keeps existing selected layers and inserts only new ones", () => {
  assert.deepEqual(getLayerStackPlan(["ink", "gold"], ["ink", "gold", "botanical"]), [
    { id: "ink", action: "keep" },
    { id: "gold", action: "keep" },
    { id: "botanical", action: "insert" },
  ]);
});

test("layerData uses the requested layer names and supplied image-backed layers", () => {
  assert.deepEqual(layerData.map((layer) => layer.name), [
    "Illustration",
    "Doodle",
    "Memory",
    "Written",
    "Impressionism",
  ]);
  assert.equal(layerData[0].asset, "./assets/layer-illustration.png");
  assert.equal(layerData[1].asset, "./assets/layer-doodle.png");
  assert.equal(layerData[3].asset, "./assets/layer-written.png");
});

test("getInitialSelectedIds can select all layers for preview links", () => {
  assert.deepEqual(getInitialSelectedIds(layers, "all"), ["a", "b", "c"]);
  assert.deepEqual(getInitialSelectedIds(layers, "b,c"), ["b", "c"]);
  assert.deepEqual(getInitialSelectedIds(layers, null), ["a", "b"]);
});
