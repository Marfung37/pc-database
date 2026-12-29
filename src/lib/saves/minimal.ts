// code based on https://github.com/eight04/sfinder-strict-minimal/blob/master/index.js

import { parse } from 'csv-parse/sync';
import type { pathRow } from './types';

interface Node {
  key: string;
  edges: Set<Edge>;
  color: number;
  alter: Node[];
  redundant?: boolean;
}

interface Edge {
  nodes: Set<Node>;
  color: number;
  redundant?: boolean;
}

interface Graph {
  edges: Edge[];
  nodes: Node[];
}

export function csvToPatterns(data: string) {
  const patterns = parse<pathRow>(data, {
    cast: (value, { index }) => {
      if (index === 1) {
        return Number(value);
      }
      if (index > 1) {
        if (!value) {
          return [];
        }
        return value.split(';');
      }
      return value;
    },
    from: 2,
    columns: ['pattern', 'solutionCount', 'solutions', 'unusedMinos', 'fumens']
  });

  // https://github.com/knewjade/solution-finder/issues/3
  const map: Map<string, pathRow> = new Map();
  for (const p of patterns) {
    map.set(p.pattern, p);
  }
  return [...map.values()];
}

export function patternsToGraph(patterns: pathRow[]): Graph {
  const fumenStore = createFumenStore();
  const edges: Edge[] = patterns.map((p: pathRow) => ({
    nodes: new Set(p.fumens.map(fumenStore.fumenToNode)),
    color: 0
    // visit: 0,
    // groupId: 0
  }));
  for (const edge of edges) {
    for (const node of edge.nodes) {
      node.edges.add(edge);
    }
  }
  edges.sort((a, b) => a.nodes.size - b.nodes.size);

  for (const edge of edges) {
    if (edge.redundant) continue;

    const node = setFirst(edge.nodes);
    if (node === undefined) throw new Error('No nodes found on an edge');

    for (const siblingEdge of node.edges) {
      if (edge === siblingEdge) continue;

      if (setContain<Node>(siblingEdge.nodes, edge.nodes)) {
        siblingEdge.redundant = true;
      }
    }
  }

  const cleanEdges = edges.filter((e) => !e.redundant);
  const nodes = [...fumenStore.getNodes()];

  for (const node of nodes) {
    for (const edge of node.edges) {
      if (edge.redundant) {
        node.edges.delete(edge);
      }
    }
  }

  const cleanNodes = nodes.filter((n) => n.edges.size);

  cleanNodes.sort((a, b) => a.edges.size - b.edges.size);

  for (const node of cleanNodes) {
    if (node.redundant) continue;

    const edge = setFirst<Edge>(node.edges);
    if (edge === undefined) throw new Error('No edge found on a node');

    for (const siblingNode of edge.nodes) {
      if (siblingNode === node) continue;

      if (setEqual<Edge>(node.edges, siblingNode.edges)) {
        siblingNode.redundant = true;
        node.alter.push(siblingNode);
      }
    }
  }

  for (const edge of cleanEdges) {
    for (const node of edge.nodes) {
      if (node.redundant) {
        edge.nodes.delete(node);
      }
    }
  }

  return {
    edges: cleanEdges,
    nodes: cleanNodes.filter((n) => !n.redundant)
  };
}

function setEqual<T>(a: Set<T>, b: Set<T>): boolean {
  if (a.size !== b.size) {
    return false;
  }
  for (const item of a) {
    if (!b.has(item)) {
      return false;
    }
  }
  return true;
}

export function findMinimalNodes(
  edges: Edge[],
  timeout: number = Infinity
): { count: number; sets: Node[][] } {
  const currentNodes: Node[] = [];
  let resultCount = Infinity;
  const resultNodeSet: Node[][] = [];
  const startTime = Date.now();

  digest(0);
  return {
    count: resultCount,
    sets: resultNodeSet
  };

  function digest(index: number): void {
    if (Date.now() - startTime >= timeout) throw new Error('Timeout trying to find minimals');

    if (currentNodes.length > resultCount) {
      return;
    }

    if (index >= edges.length) {
      if (currentNodes.length < resultCount) {
        resultCount = currentNodes.length;
        resultNodeSet.length = 0;
      }
      resultNodeSet.push(currentNodes.slice());
      return;
    }

    const edge = edges[index];

    if (edge.color) {
      digest(index + 1);
      return;
    }

    for (const node of edge.nodes) {
      node.color++;
      if (node.color > 1) continue; // the node has been tried by other edges

      currentNodes.push(node);
      for (const siblingEdge of node.edges) {
        siblingEdge.color++;
      }
      digest(index + 1);
      currentNodes.pop();
      for (const siblingEdge of node.edges) {
        siblingEdge.color--;
      }
    }
    for (const node of edge.nodes) {
      node.color--;
    }
  }
}

function setContain<T>(a: Set<T>, b: Iterable<T>) {
  for (const item of b) {
    if (!a.has(item)) {
      return false;
    }
  }
  return true;
}

function setFirst<T>(s: Set<T>): T | undefined {
  return s.values().next().value;
}

function createFumenStore() {
  const fumenMap = new Map();
  return {
    fumenToNode,
    getNodes: () => fumenMap.values()
  };

  function fumenToNode(fumen: string) {
    if (fumenMap.has(fumen)) {
      return fumenMap.get(fumen);
    }
    const node = {
      key: fumen,
      edges: new Set(),
      color: 0,
      alter: []
      // groupId: 0,
      // pick: false
    };
    fumenMap.set(fumen, node);
    return node;
  }
}
