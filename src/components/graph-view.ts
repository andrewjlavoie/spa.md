import { forceSimulation, forceLink, forceManyBody, forceCenter, forceCollide, type SimulationNodeDatum, type SimulationLinkDatum } from 'd3-force';
import { select } from 'd3-selection';
import { zoom, zoomIdentity } from 'd3-zoom';
import { drag } from 'd3-drag';
import type { GraphData, GraphNode, GraphEdge } from '../types';

interface SimNode extends SimulationNodeDatum, GraphNode {
  x: number;
  y: number;
}

interface SimLink extends SimulationLinkDatum<SimNode> {
  source: SimNode;
  target: SimNode;
}

const COLORS: Record<string, string> = {
  'Syntax Examples': '#7c5cbf',
  'Topics': '#2b78e4',
};

function getColor(group?: string): string {
  if (!group) return '#888';
  return COLORS[group] || '#888';
}

export function renderGraphView(
  container: HTMLElement,
  graphData: GraphData,
  options: {
    currentSlug?: string;
    localOnly?: boolean;
    onNodeClick?: (slug: string) => void;
  } = {}
): void {
  // Stop any previous simulation to prevent memory leaks
  const prevSim = (container as any).__graphSim;
  if (prevSim) prevSim.stop();

  container.innerHTML = '';

  // Filter for local graph if needed
  let nodes = graphData.nodes;
  let edges = graphData.edges;

  if (options.localOnly && options.currentSlug) {
    const connected = new Set<string>();
    connected.add(options.currentSlug);
    for (const edge of edges) {
      if (edge.source === options.currentSlug) connected.add(edge.target);
      if (edge.target === options.currentSlug) connected.add(edge.source);
    }
    nodes = nodes.filter(n => connected.has(n.id));
    edges = edges.filter(e => connected.has(e.source as string) && connected.has(e.target as string));
  }

  if (nodes.length === 0) {
    container.innerHTML = '<div class="graph-empty">No connections</div>';
    return;
  }

  const width = container.clientWidth || 800;
  const height = options.localOnly ? 250 : Math.max(500, container.clientHeight || 500);

  // Create SVG
  const svg = select(container)
    .append('svg')
    .attr('width', '100%')
    .attr('height', height)
    .attr('viewBox', `0 0 ${width} ${height}`);

  const g = svg.append('g');

  // Zoom behavior
  const zoomBehavior = zoom<SVGSVGElement, unknown>()
    .scaleExtent([0.2, 4])
    .on('zoom', (event) => {
      g.attr('transform', event.transform);
    });

  svg.call(zoomBehavior);

  // Prepare data
  const simNodes: SimNode[] = nodes.map(n => ({
    ...n,
    x: width / 2 + (Math.random() - 0.5) * 200,
    y: height / 2 + (Math.random() - 0.5) * 200,
  }));

  const nodeMap = new Map(simNodes.map(n => [n.id, n]));

  const simLinks: SimLink[] = edges
    .filter(e => nodeMap.has(e.source as string) && nodeMap.has(e.target as string))
    .map(e => ({
      source: nodeMap.get(e.source as string)!,
      target: nodeMap.get(e.target as string)!,
    }));

  // Force simulation
  const simulation = forceSimulation(simNodes)
    .force('link', forceLink(simLinks).id((d: SimulationNodeDatum) => (d as SimNode).id).distance(80))
    .force('charge', forceManyBody().strength(-200))
    .force('center', forceCenter(width / 2, height / 2))
    .force('collide', forceCollide().radius(25));

  (container as any).__graphSim = simulation;

  // Render edges
  const link = g.append('g')
    .attr('class', 'graph-links')
    .selectAll('line')
    .data(simLinks)
    .join('line')
    .attr('class', 'graph-link');

  // Render nodes
  const node = g.append('g')
    .attr('class', 'graph-nodes')
    .selectAll('g')
    .data(simNodes)
    .join('g')
    .attr('class', 'graph-node')
    .attr('data-slug', d => d.id);

  // Node circles
  node.append('circle')
    .attr('r', d => Math.max(5, Math.min(12, 4 + d.linkCount * 1.5)))
    .attr('fill', d => d.id === options.currentSlug ? '#ff6b6b' : getColor(d.group))
    .attr('stroke', d => d.id === options.currentSlug ? '#fff' : 'transparent')
    .attr('stroke-width', 2);

  // Node labels
  node.append('text')
    .attr('class', 'graph-label')
    .attr('dy', d => Math.max(5, Math.min(12, 4 + d.linkCount * 1.5)) + 14)
    .attr('text-anchor', 'middle')
    .text(d => d.label);

  // Hover effects
  node.on('mouseover', function (_event, d) {
    const connectedIds = new Set<string>();
    connectedIds.add(d.id);
    simLinks.forEach(l => {
      if (l.source.id === d.id) connectedIds.add(l.target.id);
      if (l.target.id === d.id) connectedIds.add(l.source.id);
    });
    node.classed('dimmed', n => !connectedIds.has(n.id));
    link.classed('dimmed', l => l.source.id !== d.id && l.target.id !== d.id);
  }).on('mouseout', () => {
    node.classed('dimmed', false);
    link.classed('dimmed', false);
  });

  // Click navigation
  node.on('click', (_event, d) => {
    if (options.onNodeClick) {
      options.onNodeClick(d.id);
    } else {
      window.location.hash = `/note/${d.id}`;
    }
  });

  // Drag behavior
  const dragBehavior = drag<SVGGElement, SimNode>()
    .on('start', (event, d) => {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      d.fx = d.x;
      d.fy = d.y;
    })
    .on('drag', (event, d) => {
      d.fx = event.x;
      d.fy = event.y;
    })
    .on('end', (event, d) => {
      if (!event.active) simulation.alphaTarget(0);
      d.fx = null;
      d.fy = null;
    });

  node.call(dragBehavior);

  // Tick
  simulation.on('tick', () => {
    link
      .attr('x1', d => d.source.x)
      .attr('y1', d => d.source.y)
      .attr('x2', d => d.target.x)
      .attr('y2', d => d.target.y);

    node.attr('transform', d => `translate(${d.x},${d.y})`);
  });

  // Fit to view after simulation settles
  simulation.on('end', () => {
    const bounds = g.node()?.getBBox();
    if (bounds) {
      const pad = 40;
      const scale = Math.min(
        width / (bounds.width + pad * 2),
        height / (bounds.height + pad * 2),
        1.5
      );
      const tx = width / 2 - (bounds.x + bounds.width / 2) * scale;
      const ty = height / 2 - (bounds.y + bounds.height / 2) * scale;
      svg.transition().duration(500).call(
        zoomBehavior.transform,
        zoomIdentity.translate(tx, ty).scale(scale)
      );
    }
  });
}
