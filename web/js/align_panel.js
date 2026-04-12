import { app } from "../../scripts/app.js";
import { ACTION_IDS, ALIGN_ACTIONS } from "./align_actions.js";

const EXTENSION_NAME = "komlevv.align";
const TOOLBAR_ID = "komlevv-align-toolbar";
const TOOLBAR_WRAPPER_ID = "komlevv-align-toolbar-wrapper";
const CSS_ID = "komlevv-align-panel-css";
const CSS_URL = new URL("./align_panel.css", import.meta.url).href;

const ACTIONBAR_CONTAINER_SELECTOR = ".actionbar-container";
const LEGACY_TOPBAR_CONTAINER_SELECTOR = '[data-testid="legacy-topbar-container"]';
const LITEGRAPH_CANVAS_SELECTOR = ".litegraph.litegraph-canvas";

const TOOLBAR_WRAPPER_CLASS = "flex items-center shrink-0";
const TOOLBAR_CLASS = "komlevv-align-toolbar flex items-center gap-2";
const BUTTON_CLASS =
  "komlevv-align-button relative inline-flex items-center justify-center cursor-pointer touch-manipulation whitespace-nowrap appearance-none border-none rounded-md text-secondary-foreground bg-secondary-background hover:bg-secondary-background-hover transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring size-8";

const LGRAPH_GROUP_TYPE_NAME = "LGraphGroup";
const REROUTE_TYPE_NAME = "Reroute";
const BOOTSTRAP_RETRY_LIMIT = 60;
const MIN_DISTRIBUTION_ITEM_COUNT = 3;

const DIAGNOSTIC_CODES = Object.freeze({
  MOUNT_LEGACY_CONTAINER_MISSING: "MOUNT_LEGACY_CONTAINER_MISSING",
  MOUNT_ACTIONBAR_CONTAINER_MISSING: "MOUNT_ACTIONBAR_CONTAINER_MISSING",
  MOUNT_REINSERT_FAILED: "MOUNT_REINSERT_FAILED",
  CANVAS_CONTEXT_UNAVAILABLE: "CANVAS_CONTEXT_UNAVAILABLE",
  SELECTION_MODEL_UNSUPPORTED: "SELECTION_MODEL_UNSUPPORTED",
  GEOMETRY_UNAVAILABLE: "GEOMETRY_UNAVAILABLE",
  MOVEMENT_API_UNAVAILABLE: "MOVEMENT_API_UNAVAILABLE",
  CANVAS_REFRESH_API_UNAVAILABLE: "CANVAS_REFRESH_API_UNAVAILABLE",
});

const ACTION_HANDLERS = {
  [ACTION_IDS.HORIZONTAL_ALIGN_LEFT]: alignLeft,
  [ACTION_IDS.HORIZONTAL_ALIGN_CENTER]: alignHorizontalCenter,
  [ACTION_IDS.HORIZONTAL_ALIGN_RIGHT]: alignRight,
  [ACTION_IDS.VERTICAL_ALIGN_TOP]: alignTop,
  [ACTION_IDS.VERTICAL_ALIGN_CENTER]: alignVerticalCenter,
  [ACTION_IDS.VERTICAL_ALIGN_BOTTOM]: alignBottom,
  [ACTION_IDS.HORIZONTAL_DISTRIBUTE_CENTER]: distributeHorizontalCenters,
  [ACTION_IDS.VERTICAL_DISTRIBUTE_CENTER]: distributeVerticalCenters,
};

const reportedDiagnostics = new Set();

const state = {
  toolbarEl: null,
  toolbarWrapperEl: null,
  observer: null,
  observerTarget: null,
  mountScheduled: false,
  bootstrapRetries: 0,
};

function reportDiagnostic(code, details, level = "error") {
  if (reportedDiagnostics.has(code)) {
    return;
  }

  reportedDiagnostics.add(code);

  const logger = level === "warn" ? console.warn : console.error;
  logger(
    `[${EXTENSION_NAME}][${code}] Upstream frontend assumptions may have changed.`,
    details,
  );
}

function describeObjectShape(value) {
  if (!value || typeof value !== "object") {
    return {
      type: typeof value,
    };
  }

  return {
    constructorName: value.constructor?.name ?? null,
    keys: Object.keys(value).slice(0, 25),
  };
}

function shouldReportMissingMountTarget() {
  return (
    state.bootstrapRetries >= BOOTSTRAP_RETRY_LIMIT ||
    Boolean(state.toolbarEl) ||
    Boolean(state.toolbarWrapperEl)
  );
}

function ensureStylesheet() {
  if (document.getElementById(CSS_ID)) {
    return;
  }

  const link = document.createElement("link");
  link.id = CSS_ID;
  link.rel = "stylesheet";
  link.href = CSS_URL;
  document.head.appendChild(link);
}

function getLegacyTopbarContainer() {
  const container = document.querySelector(LEGACY_TOPBAR_CONTAINER_SELECTOR);
  return container instanceof HTMLElement ? container : null;
}

function getObservationTarget() {
  const legacyContainer = getLegacyTopbarContainer();
  if (!legacyContainer) {
    return null;
  }

  const actionbarContainer = legacyContainer.closest(ACTIONBAR_CONTAINER_SELECTOR);
  if (!actionbarContainer) {
    reportDiagnostic(
      DIAGNOSTIC_CODES.MOUNT_ACTIONBAR_CONTAINER_MISSING,
      {
        legacyTopbarContainerSelector: LEGACY_TOPBAR_CONTAINER_SELECTOR,
        actionbarContainerSelector: ACTIONBAR_CONTAINER_SELECTOR,
      },
      "warn",
    );
  }

  return actionbarContainer ?? legacyContainer.parentElement ?? legacyContainer;
}

function disconnectObserver() {
  if (state.observer) {
    state.observer.disconnect();
    state.observer = null;
  }
  state.observerTarget = null;
}

function ensureObserver() {
  const target = getObservationTarget();
  if (!target) {
    disconnectObserver();
    return;
  }

  if (state.observer && state.observerTarget === target) {
    return;
  }

  disconnectObserver();

  const observer = new MutationObserver(() => {
    const legacyContainer = getLegacyTopbarContainer();
    const toolbar = state.toolbarEl;
    const toolbarWrapper = state.toolbarWrapperEl;

    if (!legacyContainer || !toolbarWrapper?.isConnected || !toolbar?.isConnected) {
      scheduleMount();
      return;
    }

    if (
      toolbarWrapper.parentElement !== legacyContainer ||
      toolbar.parentElement !== toolbarWrapper
    ) {
      scheduleMount();
    }
  });

  observer.observe(target, {
    childList: true,
    subtree: true,
  });

  state.observer = observer;
  state.observerTarget = target;
}

function createButton(action) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = BUTTON_CLASS;
  button.dataset.actionId = action.id;
  button.setAttribute("aria-label", action.label);
  button.title = action.label;
  button.innerHTML = action.icon;

  button.addEventListener("click", (event) => {
    event.preventDefault();
    executeAction(action.id);
  });

  return button;
}

function ensureToolbar() {
  if (state.toolbarEl?.isConnected) {
    return state.toolbarEl;
  }

  const toolbar = document.createElement("div");
  toolbar.id = TOOLBAR_ID;
  toolbar.className = TOOLBAR_CLASS;

  for (const action of ALIGN_ACTIONS) {
    toolbar.appendChild(createButton(action));
  }

  state.toolbarEl = toolbar;
  return toolbar;
}

function ensureToolbarWrapper() {
  if (state.toolbarWrapperEl?.isConnected) {
    return state.toolbarWrapperEl;
  }

  const toolbarWrapper = document.createElement("div");
  toolbarWrapper.id = TOOLBAR_WRAPPER_ID;
  toolbarWrapper.className = TOOLBAR_WRAPPER_CLASS;

  state.toolbarWrapperEl = toolbarWrapper;
  return toolbarWrapper;
}

function mountToolbar() {
  const legacyContainer = getLegacyTopbarContainer();
  if (!legacyContainer) {
    if (shouldReportMissingMountTarget()) {
      reportDiagnostic(DIAGNOSTIC_CODES.MOUNT_LEGACY_CONTAINER_MISSING, {
        legacyTopbarContainerSelector: LEGACY_TOPBAR_CONTAINER_SELECTOR,
        actionbarContainerSelector: ACTIONBAR_CONTAINER_SELECTOR,
        bootstrapRetryLimit: BOOTSTRAP_RETRY_LIMIT,
      });
    }

    ensureObserver();
    return false;
  }

  const toolbar = ensureToolbar();
  const toolbarWrapper = ensureToolbarWrapper();

  if (toolbar.parentElement !== toolbarWrapper) {
    toolbarWrapper.appendChild(toolbar);
  }

  if (toolbarWrapper.parentElement !== legacyContainer) {
    legacyContainer.insertBefore(toolbarWrapper, legacyContainer.firstChild);
  }

  if (
    toolbar.parentElement !== toolbarWrapper ||
    toolbarWrapper.parentElement !== legacyContainer
  ) {
    reportDiagnostic(DIAGNOSTIC_CODES.MOUNT_REINSERT_FAILED, {
      legacyTopbarContainerSelector: LEGACY_TOPBAR_CONTAINER_SELECTOR,
      toolbarId: TOOLBAR_ID,
      toolbarWrapperId: TOOLBAR_WRAPPER_ID,
      toolbarParentId: toolbar.parentElement?.id ?? null,
      toolbarWrapperParentTestId:
        toolbarWrapper.parentElement?.getAttribute("data-testid") ?? null,
    });
    ensureObserver();
    return false;
  }

  state.bootstrapRetries = 0;
  ensureObserver();
  return true;
}

function getCanvasContext() {
  const activeCanvas = window.LiteGraph?.LGraphCanvas?.active_canvas;
  if (activeCanvas?.graph) {
    return activeCanvas;
  }

  if (app?.canvas?.graph) {
    return app.canvas;
  }

  const canvasEl = document.querySelector(LITEGRAPH_CANVAS_SELECTOR);
  if (canvasEl?.lgraphcanvas?.graph) {
    return canvasEl.lgraphcanvas;
  }

  reportDiagnostic(DIAGNOSTIC_CODES.CANVAS_CONTEXT_UNAVAILABLE, {
    canvasSelector: LITEGRAPH_CANVAS_SELECTOR,
    hasActiveCanvas: Boolean(window.LiteGraph?.LGraphCanvas?.active_canvas),
    hasAppCanvas: Boolean(app?.canvas),
  });

  return null;
}

function isPinned(item) {
  return Boolean(item?.flags?.pinned || item?.pinned);
}

function isGroup(item) {
  return (
    item &&
    (item.constructor?.name === LGRAPH_GROUP_TYPE_NAME ||
      item._children instanceof Set)
  );
}

function isReroute(item) {
  return item && item.constructor?.name === REROUTE_TYPE_NAME;
}

function getChildren(item) {
  if (item?.children instanceof Set) {
    return Array.from(item.children);
  }
  if (item?._children instanceof Set) {
    return Array.from(item._children);
  }
  return [];
}

function getSelectedItems(canvas) {
  if (!canvas) {
    return [];
  }

  const hasModernSelectionModel = canvas.selectedItems instanceof Set;
  const hasLegacyNodesSelectionModel = Object.prototype.hasOwnProperty.call(
    canvas,
    "selected_nodes",
  );
  const hasLegacyGroupSelectionModel = Object.prototype.hasOwnProperty.call(
    canvas,
    "selected_group",
  );

  if (
    !hasModernSelectionModel &&
    !hasLegacyNodesSelectionModel &&
    !hasLegacyGroupSelectionModel
  ) {
    reportDiagnostic(DIAGNOSTIC_CODES.SELECTION_MODEL_UNSUPPORTED, {
      canvas: describeObjectShape(canvas),
      supportedModels: ["selectedItems", "selected_nodes", "selected_group"],
    });
  }

  let items = [];

  if (hasModernSelectionModel && canvas.selectedItems.size > 0) {
    items = Array.from(canvas.selectedItems);
  } else {
    const legacyNodes =
      canvas.selected_nodes && typeof canvas.selected_nodes === "object"
        ? Object.values(canvas.selected_nodes)
        : [];
    items = legacyNodes;
    if (canvas.selected_group) {
      items.push(canvas.selected_group);
    }
  }

  const selectedGroups = items.filter(isGroup);
  if (selectedGroups.length === 0) {
    return items;
  }

  const descendants = new Set();
  const visitGroup = (group) => {
    for (const child of getChildren(group)) {
      descendants.add(child);
      if (isGroup(child)) {
        visitGroup(child);
      }
    }
  };

  for (const group of selectedGroups) {
    visitGroup(group);
  }

  return items.filter((item) => !descendants.has(item));
}

function getRect(item) {
  const rect = item?.boundingRect ?? item?._bounding ?? item?.bounding;
  if (rect && rect.length >= 4) {
    const left = Number(rect[0]) || 0;
    const top = Number(rect[1]) || 0;
    const width = Number(rect[2]) || 0;
    const height = Number(rect[3]) || 0;
    return {
      left,
      top,
      width,
      height,
      right: left + width,
      bottom: top + height,
      centerX: left + width / 2,
      centerY: top + height / 2,
    };
  }

  const pos = item?.pos;
  const size = item?.size;
  if (pos && size) {
    const left = Number(pos[0]) || 0;
    const top = Number(pos[1]) || 0;
    const width = Number(size[0]) || 0;
    const height = Number(size[1]) || 0;
    return {
      left,
      top,
      width,
      height,
      right: left + width,
      bottom: top + height,
      centerX: left + width / 2,
      centerY: top + height / 2,
    };
  }

  reportDiagnostic(DIAGNOSTIC_CODES.GEOMETRY_UNAVAILABLE, {
    item: describeObjectShape(item),
    supportedGeometryFields: [
      "boundingRect",
      "_bounding",
      "bounding",
      "pos+size",
    ],
  });

  return null;
}

function moveItemBy(item, dx, dy) {
  if (!(dx || dy)) {
    return;
  }

  const FUNCTION_TYPE = "function";
  const hasMoveMethod = typeof item?.move === FUNCTION_TYPE;
  const hasSetPosMethod = typeof item?.setPos === FUNCTION_TYPE;

  if (isGroup(item) && hasMoveMethod) {
    item.move(dx, dy);
    return;
  }

  if (!isReroute(item) && hasSetPosMethod && item?.pos) {
    item.setPos(item.pos[0] + dx, item.pos[1] + dy);
    return;
  }

  if (hasMoveMethod) {
    item.move(dx, dy);
    return;
  }

  if (item?.pos) {
    item.pos[0] += dx;
    item.pos[1] += dy;
    return;
  }

  reportDiagnostic(DIAGNOSTIC_CODES.MOVEMENT_API_UNAVAILABLE, {
    item: describeObjectShape(item),
    supportedMovementPaths: ["move()", "setPos() + pos", "pos mutation"],
  });
}

function getSelectionBounds(items) {
  const rects = items.map(getRect).filter(Boolean);
  if (rects.length === 0) {
    return null;
  }

  const left = Math.min(...rects.map((rect) => rect.left));
  const right = Math.max(...rects.map((rect) => rect.right));
  const top = Math.min(...rects.map((rect) => rect.top));
  const bottom = Math.max(...rects.map((rect) => rect.bottom));

  return {
    left,
    right,
    top,
    bottom,
    centerX: (left + right) / 2,
    centerY: (top + bottom) / 2,
  };
}

function getSortedCenterSnapshots(items, axis) {
  return items
    .map((item) => {
      const rect = getRect(item);
      return {
        item,
        rect,
        center: axis === "x" ? rect.centerX : rect.centerY,
      };
    })
    .sort((a, b) => a.center - b.center);
}

function distributeCenters(items, axis) {
  if (items.length < MIN_DISTRIBUTION_ITEM_COUNT) {
    return;
  }

  const snapshots = getSortedCenterSnapshots(items, axis);
  const firstCenter = snapshots[0].center;
  const lastCenter = snapshots[snapshots.length - 1].center;
  const step = (lastCenter - firstCenter) / (snapshots.length - 1);

  for (let index = 1; index < snapshots.length - 1; index += 1) {
    const snapshot = snapshots[index];
    const targetCenter = firstCenter + step * index;

    if (axis === "x") {
      moveItemBy(snapshot.item, targetCenter - snapshot.rect.centerX, 0);
    } else {
      moveItemBy(snapshot.item, 0, targetCenter - snapshot.rect.centerY);
    }
  }
}

function alignLeft(items) {
  const bounds = getSelectionBounds(items);
  if (!bounds) {
    return;
  }

  for (const item of items) {
    const rect = getRect(item);
    moveItemBy(item, bounds.left - rect.left, 0);
  }
}

function alignHorizontalCenter(items) {
  const bounds = getSelectionBounds(items);
  if (!bounds) {
    return;
  }

  for (const item of items) {
    const rect = getRect(item);
    moveItemBy(item, bounds.centerX - rect.centerX, 0);
  }
}

function alignRight(items) {
  const bounds = getSelectionBounds(items);
  if (!bounds) {
    return;
  }

  for (const item of items) {
    const rect = getRect(item);
    moveItemBy(item, bounds.right - rect.right, 0);
  }
}

function distributeHorizontalCenters(items) {
  distributeCenters(items, "x");
}

function alignTop(items) {
  const bounds = getSelectionBounds(items);
  if (!bounds) {
    return;
  }

  for (const item of items) {
    const rect = getRect(item);
    moveItemBy(item, 0, bounds.top - rect.top);
  }
}

function alignVerticalCenter(items) {
  const bounds = getSelectionBounds(items);
  if (!bounds) {
    return;
  }

  for (const item of items) {
    const rect = getRect(item);
    moveItemBy(item, 0, bounds.centerY - rect.centerY);
  }
}

function alignBottom(items) {
  const bounds = getSelectionBounds(items);
  if (!bounds) {
    return;
  }

  for (const item of items) {
    const rect = getRect(item);
    moveItemBy(item, 0, bounds.bottom - rect.bottom);
  }
}

function distributeVerticalCenters(items) {
  distributeCenters(items, "y");
}

function executeOperation(actionId, items) {
  const handler = ACTION_HANDLERS[actionId];
  if (!handler) {
    return false;
  }

  handler(items);
  return true;
}

function refreshCanvas(canvas) {
  const canSetDirty = typeof canvas?.setDirty === "function";
  const canChangeGraph = typeof canvas?.graph?.change === "function";

  if (!canSetDirty && !canChangeGraph) {
    reportDiagnostic(
      DIAGNOSTIC_CODES.CANVAS_REFRESH_API_UNAVAILABLE,
      {
        canvas: describeObjectShape(canvas),
        graph: describeObjectShape(canvas?.graph),
        supportedRefreshPaths: ["canvas.setDirty()", "canvas.graph.change()"],
      },
      "warn",
    );
    return;
  }

  try {
    canvas?.setDirty?.(true, true);
  } catch {
  }

  try {
    canvas?.graph?.change?.();
  } catch {
  }
}

function executeAction(actionId) {
  const canvas = getCanvasContext();
  if (!canvas) {
    return;
  }

  const selectedItems = getSelectedItems(canvas)
    .filter((item) => item && getRect(item))
    .filter((item) => !isPinned(item) || isReroute(item));

  if (selectedItems.length < 2) {
    return;
  }

  const success = executeOperation(actionId, selectedItems);
  if (!success) {
    return;
  }

  refreshCanvas(canvas);
}

function scheduleMount() {
  if (state.mountScheduled) {
    return;
  }

  state.mountScheduled = true;
  requestAnimationFrame(() => {
    state.mountScheduled = false;

    const mounted = mountToolbar();
    if (!mounted && state.bootstrapRetries < BOOTSTRAP_RETRY_LIMIT) {
      state.bootstrapRetries += 1;
      scheduleMount();
    }
  });
}

function installGlobalListeners() {
  window.addEventListener("resize", () => {
    ensureObserver();
    scheduleMount();
  });
}

if (!window.__komlevvAlignExtensionInstalled) {
  window.__komlevvAlignExtensionInstalled = true;

  app.registerExtension({
    name: EXTENSION_NAME,
    async setup() {
      ensureStylesheet();
      mountToolbar();
      installGlobalListeners();
      ensureObserver();
      scheduleMount();
    },
  });
}
