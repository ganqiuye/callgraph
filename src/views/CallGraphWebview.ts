import * as vscode from 'vscode';
import { CallGraph } from '../models/CallGraph';

export class CallGraphWebview {
  public static readonly viewType = 'callgraphWebview';
  private panel: vscode.WebviewPanel | undefined;

  show(graph: CallGraph): void {
    const column = vscode.ViewColumn.Two;

    if (this.panel) {
      this.panel.reveal(column);
    } else {
      this.panel = vscode.window.createWebviewPanel(
        CallGraphWebview.viewType,
        `Call Graph: ${graph.root.symbol.name}`,
        column,
        {
          enableScripts: true,
          retainContextWhenHidden: true,
          localResourceRoots: []
        }
      );

      this.panel.onDidDispose(() => {
        this.panel = undefined;
      });
    }

    this.panel.webview.html = this.getHtmlContent(graph);
  }

  private getHtmlContent(graph: CallGraph): string {
    const graphData = JSON.stringify(graph.toJSON());
    
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Call Graph</title>
  <script src="https://d3js.org/d3.v7.min.js"></script>
  <style>
    body {
      margin: 0;
      padding: 0;
      font-family: var(--vscode-font-family);
      background: var(--vscode-editor-background);
      color: var(--vscode-editor-foreground);
      overflow: hidden;
    }
    
    #toolbar {
      padding: 8px 16px;
      background: var(--vscode-panel-background);
      border-bottom: 1px solid var(--vscode-panel-border);
      display: flex;
      gap: 8px;
      align-items: center;
    }
    
    button {
      background: var(--vscode-button-background);
      color: var(--vscode-button-foreground);
      border: none;
      padding: 4px 12px;
      cursor: pointer;
      border-radius: 2px;
    }
    
    button:hover {
      background: var(--vscode-button-hoverBackground);
    }
    
    #graph-container {
      width: 100vw;
      height: calc(100vh - 41px);
    }
    
    .node {
      cursor: pointer;
    }
    
    .node circle {
      fill: var(--vscode-button-background);
      stroke: var(--vscode-button-foreground);
      stroke-width: 2px;
    }
    
    .node text {
      fill: var(--vscode-editor-foreground);
      font-size: 12px;
      pointer-events: none;
    }
    
    .link {
      stroke: var(--vscode-panel-border);
      stroke-width: 1.5px;
      marker-end: url(#arrowhead);
    }
    
    .node:hover circle {
      fill: var(--vscode-button-hoverBackground);
      stroke-width: 3px;
    }
    
    #info {
      position: absolute;
      bottom: 10px;
      left: 10px;
      padding: 8px;
      background: var(--vscode-panel-background);
      border: 1px solid var(--vscode-panel-border);
      font-size: 12px;
    }
  </style>
</head>
<body>
  <div id="toolbar">
    <button onclick="resetZoom()">Reset Zoom</button>
    <button onclick="fitGraph()">Fit</button>
    <span id="stats"></span>
  </div>
  <div id="graph-container"></div>
  <div id="info"></div>

  <script>
    const vscode = acquireVsCodeApi();
    const graphData = ${graphData};
    
    // Convert tree to D3 hierarchy
    function treeToHierarchy(node) {
      return {
        name: node.symbol.name,
        symbol: node.symbol,
        children: (node.children || []).map(treeToHierarchy)
      };
    }
    
    const root = d3.hierarchy(treeToHierarchy(graphData));
    const nodes = root.descendants();
    const links = root.links();
    
    // Update stats
    document.getElementById('stats').textContent = 
      \`Nodes: \${nodes.length}, Depth: \${root.height}\`;
    
    // Setup SVG
    const container = document.getElementById('graph-container');
    const width = container.clientWidth;
    const height = container.clientHeight;
    
    const svg = d3.select('#graph-container')
      .append('svg')
      .attr('width', width)
      .attr('height', height);
    
    // Add arrow marker
    svg.append('defs').append('marker')
      .attr('id', 'arrowhead')
      .attr('viewBox', '0 -5 10 10')
      .attr('refX', 25)
      .attr('refY', 0)
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .attr('orient', 'auto')
      .append('path')
      .attr('d', 'M0,-5L10,0L0,5')
      .attr('fill', 'var(--vscode-panel-border)');
    
    const g = svg.append('g');
    
    // Zoom behavior
    const zoom = d3.zoom()
      .scaleExtent([0.1, 4])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      });
    
    svg.call(zoom);
    
    // Force simulation
    const simulation = d3.forceSimulation(nodes)
      .force('link', d3.forceLink(links).id(d => d.id).distance(100))
      .force('charge', d3.forceManyBody().strength(-300))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius(40));
    
    // Draw links
    const link = g.append('g')
      .selectAll('line')
      .data(links)
      .enter()
      .append('line')
      .attr('class', 'link');
    
    // Draw nodes
    const node = g.append('g')
      .selectAll('g')
      .data(nodes)
      .enter()
      .append('g')
      .attr('class', 'node')
      .call(d3.drag()
        .on('start', dragstarted)
        .on('drag', dragged)
        .on('end', dragended));
    
    node.append('circle')
      .attr('r', 20);
    
    node.append('text')
      .attr('dy', '.35em')
      .attr('text-anchor', 'middle')
      .text(d => d.data.name);
    
    // Click handler
    node.on('click', (event, d) => {
      event.stopPropagation();
      vscode.postMessage({
        command: 'goToDefinition',
        symbol: d.data.symbol
      });
    });
    
    // Hover info
    node.on('mouseover', (event, d) => {
      const info = document.getElementById('info');
      info.textContent = \`\${d.data.name} (\${d.data.symbol.uri}:\${d.data.symbol.line})\`;
    });
    
    node.on('mouseout', () => {
      document.getElementById('info').textContent = '';
    });
    
    simulation.on('tick', () => {
      link
        .attr('x1', d => d.source.x)
        .attr('y1', d => d.source.y)
        .attr('x2', d => d.target.x)
        .attr('y2', d => d.target.y);
      
      node.attr('transform', d => \`translate(\${d.x},\${d.y})\`);
    });
    
    function dragstarted(event, d) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      d.fx = d.x;
      d.fy = d.y;
    }
    
    function dragged(event, d) {
      d.fx = event.x;
      d.fy = event.y;
    }
    
    function dragended(event, d) {
      if (!event.active) simulation.alphaTarget(0);
      d.fx = null;
      d.fy = null;
    }
    
    function resetZoom() {
      svg.transition().duration(750).call(zoom.transform, d3.zoomIdentity);
    }
    
    function fitGraph() {
      const bounds = g.node().getBBox();
      const fullWidth = container.clientWidth;
      const fullHeight = container.clientHeight;
      const width = bounds.width;
      const height = bounds.height;
      const midX = bounds.x + width / 2;
      const midY = bounds.y + height / 2;
      
      if (width === 0 || height === 0) return;
      
      const scale = 0.8 / Math.max(width / fullWidth, height / fullHeight);
      const translate = [fullWidth / 2 - scale * midX, fullHeight / 2 - scale * midY];
      
      svg.transition().duration(750).call(
        zoom.transform,
        d3.zoomIdentity.translate(translate[0], translate[1]).scale(scale)
      );
    }
    
    // Handle messages from extension
    window.addEventListener('message', event => {
      const message = event.data;
      if (message.command === 'updateGraph') {
        // Reload with new data
        location.reload();
      }
    });
  </script>
</body>
</html>`;
  }
}
