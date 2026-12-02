import { GRAPH_KEY, loadData, saveData } from "./expiringItems";
import { readItem, writeItem } from "./localStore";
import { Orientation } from "../graph/orientation";

const ORIENTATION_STORAGE_KEY = "antieligible.graphOrientation";

// React Flow adds these while the user interacts; they describe the moment, not the graph
function withoutInteractionState({
  selected: _selected,
  dragging: _dragging,
  measured: _measured,
  ...node
}) {
  return node;
}

function withoutSelection({ selected: _selected, ...edge }) {
  return edge;
}

/** @returns the graph in the shape it is saved in: nodes with their positions and data, and edges */
export function toSavedGraph({ nodes, edges }) {
  return {
    nodes: nodes.map(withoutInteractionState),
    edges: edges.map(withoutSelection),
  };
}

/** @param savedGraph : what toSavedGraph returns */
export function saveGraph(savedGraph) {
  saveData(GRAPH_KEY, savedGraph);
}

/** @returns whether this is a { nodes, edges } graph with something to show */
function isDrawableGraph(graph) {
  return (
    Array.isArray(graph?.nodes) &&
    Array.isArray(graph?.edges) &&
    graph.nodes.length > 0
  );
}

/**
 * @returns the saved { nodes, edges }, or null when there is nothing worth
 * showing (nothing saved, unreadable, or an empty workspace)
 */
export function loadSavedGraph() {
  const graph = loadData(GRAPH_KEY);
  return isDrawableGraph(graph) ? graph : null;
}

export function loadOrientation() {
  const saved = readItem(ORIENTATION_STORAGE_KEY);
  return Object.values(Orientation).includes(saved)
    ? saved
    : Orientation.LEFT_TO_RIGHT;
}

export function saveOrientation(orientation) {
  writeItem(ORIENTATION_STORAGE_KEY, orientation);
}
