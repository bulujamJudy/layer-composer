export const layerData = [
  {
    id: "illustration",
    name: "Illustration",
    detail: "Painted overlay",
    accent: "#c78a42",
    asset: "./assets/layer-illustration.png",
    pattern: "image",
  },
  {
    id: "doodle",
    name: "Doodle",
    detail: "Hand-drawn marks",
    accent: "#20252b",
    asset: "./assets/layer-doodle.png",
    pattern: "doodle",
  },
  {
    id: "memory",
    name: "Memory",
    detail: "Blurred glass",
    accent: "#7a8f8d",
    pattern: "memory",
  },
  {
    id: "written",
    name: "Written",
    detail: "Text fragment",
    accent: "#1f2326",
    asset: "./assets/layer-written.png",
    pattern: "written",
  },
  {
    id: "impressionism",
    name: "Impressionism",
    detail: "Mosaic color glass",
    accent: "#6e8eb4",
    pattern: "impressionism",
  },
];

export function toggleLayer(selectedIds, layerId) {
  return selectedIds.includes(layerId)
    ? selectedIds.filter((id) => id !== layerId)
    : [...selectedIds, layerId];
}

export function getSelectedLayers(layers, selectedIds) {
  const selected = new Set(selectedIds);
  return layers.filter((layer) => selected.has(layer.id));
}

export function setViewMode(mode) {
  return mode === "merged" || mode === "layer-check" ? mode : "layer-check";
}

export function getLayerTransform(viewMode, index) {
  const depth = index + 1;

  if (setViewMode(viewMode) === "merged") {
    return `translate3d(0, 0, ${depth * 8}px) scale(1)`;
  }

  return `translate3d(${depth * -7}px, ${depth * -10}px, ${depth * 22}px) scale(1.002)`;
}

export function getLayerStackPlan(existingIds, nextIds) {
  const existing = new Set(existingIds);
  return nextIds.map((id) => ({
    id,
    action: existing.has(id) ? "keep" : "insert",
  }));
}

export function getInitialSelectedIds(layers, layerParam) {
  if (layerParam === "all") {
    return layers.map((layer) => layer.id);
  }

  if (layerParam) {
    const allowed = new Set(layers.map((layer) => layer.id));
    const requested = layerParam.split(",").filter((id) => allowed.has(id));
    if (requested.length > 0) {
      return requested;
    }
  }

  return layers.slice(0, 2).map((layer) => layer.id);
}

function patternMarkup(pattern) {
  const patterns = {
    memory: `
      <svg viewBox="0 0 1080 991" aria-hidden="true">
        <defs>
          <filter id="memory-smear">
            <feGaussianBlur stdDeviation="14" />
          </filter>
        </defs>
        <path filter="url(#memory-smear)" d="M190 250 C330 170 500 178 650 286 S878 502 706 704 S360 818 240 668 S80 388 190 250 Z" />
        <path filter="url(#memory-smear)" d="M230 760 C380 688 536 682 724 756" />
      </svg>
    `,
    impressionism: `
      <svg viewBox="0 0 1080 991" aria-hidden="true">
        <rect x="0" y="0" width="1080" height="991" />
        <circle cx="205" cy="236" r="124" />
        <circle cx="442" cy="330" r="160" />
        <circle cx="762" cy="262" r="138" />
        <circle cx="860" cy="666" r="196" />
        <circle cx="302" cy="738" r="172" />
        <path d="M0 426 C220 330 420 520 616 426 S900 258 1080 382 V991 H0 Z" />
      </svg>
    `,
  };

  return patterns[pattern] ?? "";
}

function createLayerControl(layer, index, selectedIds) {
  const label = document.createElement("label");
  label.className = "layer-row";
  label.style.setProperty("--accent", layer.accent);

  const input = document.createElement("input");
  input.type = "checkbox";
  input.value = layer.id;
  input.checked = selectedIds.includes(layer.id);

  const swatch = document.createElement("span");
  swatch.className = "layer-swatch";
  swatch.textContent = String(index + 1).padStart(2, "0");

  const text = document.createElement("span");
  text.className = "layer-text";
  text.innerHTML = `<strong>${layer.name}</strong><small>${layer.detail}</small>`;

  const status = document.createElement("span");
  status.className = "layer-status";
  status.textContent = input.checked ? "On" : "Off";

  label.append(input, swatch, text, status);
  return label;
}

function createSlide(layer, index) {
  const slide = document.createElement("article");
  slide.className = `glass-slide ${layer.id} ${layer.pattern}`;
  slide.dataset.layerId = layer.id;
  updateSlideDepth(slide, layer, index);
  slide.addEventListener(
    "animationend",
    () => {
      slide.classList.add("is-settled");
    },
    { once: true },
  );
  window.setTimeout(() => slide.classList.add("is-settled"), 520 + index * 80);
  const artMarkup = layer.asset
    ? `<img class="layer-image" src="${layer.asset}" alt="" />`
    : patternMarkup(layer.pattern);

  slide.innerHTML = `
    <div class="glass-edge"></div>
    <div class="glass-glare"></div>
    <div class="placeholder-art">${artMarkup}</div>
  `;
  return slide;
}

function updateSlideDepth(slide, layer, index) {
  slide.style.setProperty("--accent", layer.accent);
  slide.style.setProperty("--depth", index);
  slide.style.setProperty("--merged-transform", getLayerTransform("merged", index));
}

function updateSlideStack(slides, selectedLayers) {
  const existingSlides = new Map(
    Array.from(slides.querySelectorAll(".glass-slide")).map((slide) => [
      slide.dataset.layerId,
      slide,
    ]),
  );
  const selectedIds = selectedLayers.map((layer) => layer.id);
  const selectedIdSet = new Set(selectedIds);
  const plan = getLayerStackPlan(Array.from(existingSlides.keys()), selectedIds);

  existingSlides.forEach((slide, id) => {
    if (!selectedIdSet.has(id)) {
      slide.remove();
    }
  });

  plan.forEach(({ id, action }, index) => {
    const layer = selectedLayers[index];
    const nextSibling = slides.children[index] ?? null;
    const slide =
      action === "keep" ? existingSlides.get(id) : createSlide(layer, index);

    if (action === "keep") {
      slide.classList.add("is-settled");
      updateSlideDepth(slide, layer, index);
    }

    if (slide !== nextSibling) {
      slides.insertBefore(slide, nextSibling);
    }
  });
}

function render(state) {
  const selectedLayers = getSelectedLayers(layerData, state.selectedIds);
  const controls = document.querySelector("#layer-controls");
  const slides = document.querySelector("#slides");
  const count = document.querySelector("#selected-count");
  const scene = document.querySelector("#scene");

  controls.replaceChildren(
    ...layerData.map((layer, index) => createLayerControl(layer, index, state.selectedIds)),
  );
  updateSlideStack(slides, selectedLayers);
  count.textContent = `${selectedLayers.length} selected`;
  scene.dataset.viewMode = state.viewMode;

  controls.querySelectorAll("input").forEach((input) => {
    input.addEventListener("change", () => {
      state.selectedIds = toggleLayer(state.selectedIds, input.value);
      render(state);
    });
  });
}

function boot() {
  const params = new URLSearchParams(window.location.search);
  const state = {
    selectedIds: getInitialSelectedIds(layerData, params.get("layers")),
    viewMode: setViewMode(params.get("mode")),
  };
  render(state);

  document.querySelectorAll(".mode-button").forEach((button) => {
    const isInitialActive = button.dataset.mode === state.viewMode;
    button.classList.toggle("is-active", isInitialActive);
    button.setAttribute("aria-pressed", String(isInitialActive));

    button.addEventListener("click", () => {
      state.viewMode = setViewMode(button.dataset.mode);
      document.querySelectorAll(".mode-button").forEach((modeButton) => {
        const isActive = modeButton.dataset.mode === state.viewMode;
        modeButton.classList.toggle("is-active", isActive);
        modeButton.setAttribute("aria-pressed", String(isActive));
      });
      render(state);
    });
  });

  document.querySelector("#select-all").addEventListener("click", () => {
    state.selectedIds = layerData.map((layer) => layer.id);
    render(state);
  });

  document.querySelector("#clear-all").addEventListener("click", () => {
    state.selectedIds = [];
    render(state);
  });
}

if (typeof document !== "undefined") {
  boot();
}
