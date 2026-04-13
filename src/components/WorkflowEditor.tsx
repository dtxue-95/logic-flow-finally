import React, { useEffect, useRef, useImperativeHandle, forwardRef } from 'react';
import LogicFlow from '@logicflow/core';
import { SelectionSelect, Control, FlowPath } from '@logicflow/extension';
import { Dagre } from '@logicflow/layout';
import '@logicflow/core/dist/index.css';
import '@logicflow/extension/lib/style/index.css';
import { StartNode, ProcessNode, EndNode } from './CustomNodes';

export interface WorkflowNode {
  id: string;
  type: string;
  x: number;
  y: number;
  text?: string | { value: string; [key: string]: any };
  properties?: Record<string, any>;
}

export interface WorkflowEdge {
  id: string;
  sourceNodeId: string;
  targetNodeId: string;
  type?: string;
  text?: string | { value: string; [key: string]: any };
  properties?: Record<string, any>;
}

export interface WorkflowData {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
}

export interface WorkflowEditorProps {
  data?: WorkflowData;
  onNodeClick?: (nodeData: any) => void;
  onBlankClick?: () => void;
  onNodeAdd?: (params: { id: string; x: number; y: number }) => void;
  onNodeDelete?: (nodeData: any) => void;
}

export interface WorkflowEditorRef {
  getLogicFlow: () => LogicFlow | null;
  render: (data: WorkflowData) => void;
  autoLayout: () => void;
  addNode: (node: any) => void;
  addEdge: (edge: any) => void;
  deleteNode: (id: string) => void;
  setProperties: (id: string, properties: any) => void;
  getGraphData: () => any;
  clearSelection: () => void;
}

const WorkflowEditor = forwardRef<WorkflowEditorRef, WorkflowEditorProps>((props, ref) => {
  const { data, onNodeClick, onBlankClick, onNodeAdd, onNodeDelete } = props;
  const lfRef = useRef<LogicFlow | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Use refs for callbacks to avoid stale closures in LogicFlow event listeners
  const callbacksRef = useRef({ onNodeClick, onBlankClick, onNodeAdd, onNodeDelete });
  
  useEffect(() => {
    callbacksRef.current = { onNodeClick, onBlankClick, onNodeAdd, onNodeDelete };
  }, [onNodeClick, onBlankClick, onNodeAdd, onNodeDelete]);

  useImperativeHandle(ref, () => ({
    getLogicFlow: () => lfRef.current,
    render: (data: WorkflowData) => {
      if (lfRef.current) {
        lfRef.current.render(data);
        if (lfRef.current.extension.dagre) {
          // @ts-ignore
          lfRef.current.extension.dagre.layout({
            rankdir: 'TB',
            nodesep: 50,
            ranksep: 80,
          });
        }
        lfRef.current.translateCenter();
      }
    },
    autoLayout: () => {
      if (lfRef.current && lfRef.current.extension.dagre) {
        // @ts-ignore
        lfRef.current.extension.dagre.layout({
          rankdir: 'TB',
          nodesep: 50,
          ranksep: 80,
        });
        lfRef.current.translateCenter();
      }
    },
    addNode: (node: any) => lfRef.current?.addNode(node),
    addEdge: (edge: any) => lfRef.current?.addEdge(edge),
    deleteNode: (id: string) => lfRef.current?.deleteNode(id),
    setProperties: (id: string, properties: any) => lfRef.current?.setProperties(id, properties),
    getGraphData: () => lfRef.current?.getGraphData(),
    clearSelection: () => {
      if (lfRef.current) {
        lfRef.current.clearSelect();
        // Also clear selection from SelectionSelect plugin if active
        const selectionSelect = lfRef.current.extension.selectionSelect;
        if (selectionSelect && typeof selectionSelect.clearSelection === 'function') {
          selectionSelect.clearSelection();
        }
      }
    },
  }));

  useEffect(() => {
    if (!containerRef.current) return;

    const lf = new LogicFlow({
      container: containerRef.current,
      grid: true,
      plugins: [SelectionSelect, Control, Dagre, FlowPath],
      keyboard: {
        enabled: true,
        shortcuts: [
          {
            keys: ['backspace', 'delete'],
            callback: () => {
              const elements = lf.getSelectElements(true);
              elements.nodes.forEach(node => lf.deleteNode(node.id));
              elements.edges.forEach(edge => lf.deleteEdge(edge.id));
            }
          }
        ]
      },
      style: {
        baseEdge: {
          stroke: '#3b82f6',
          strokeWidth: 2,
        },
        polyline: {
          stroke: '#3b82f6',
          strokeWidth: 2,
        },
        anchor: {
          stroke: '#3b82f6',
          fill: '#ffffff',
        }
      }
    });

    // Register custom nodes
    lf.register(StartNode);
    lf.register(ProcessNode);
    lf.register(EndNode);

    // Event listeners using refs to avoid stale closures
    lf.on('node:click', ({ data }) => {
      callbacksRef.current.onNodeClick?.(data);
    });

    // Handle selection changes (e.g. via Tab key)
    lf.on('node:select', ({ data }) => {
      // Only trigger if it's a valid node with an ID
      if (data && data.id) {
        callbacksRef.current.onNodeClick?.(data);
      }
    });

    lf.on('blank:click', () => {
      callbacksRef.current.onBlankClick?.();
    });

    lf.on('custom:node-add', (params) => {
      callbacksRef.current.onNodeAdd?.(params);
    });

    lf.on('node:delete', ({ data }) => {
      callbacksRef.current.onNodeDelete?.(data);
    });

    lf.on('nodes:delete', ({ data }) => {
      // data is an array of node data
      if (Array.isArray(data)) {
        data.forEach(nodeData => {
          callbacksRef.current.onNodeDelete?.(nodeData);
        });
      }
    });

    lfRef.current = lf;

    if (data) {
      lf.render(data);
      if (lf.extension.dagre) {
        // @ts-ignore
        lf.extension.dagre.layout({
          rankdir: 'TB',
          nodesep: 50,
          ranksep: 80,
        });
      }
      lf.translateCenter();
    }

    return () => {
      lf.destroy();
    };
  }, []);

  // Handle data updates from props
  useEffect(() => {
    if (lfRef.current && data) {
      // Only re-render if data actually changed or if it's the first load
      // For simplicity in this example, we re-render
      lfRef.current.render(data);
    }
  }, [data]);

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <div id="flow-container" ref={containerRef} style={{ width: '100%', height: '100%' }}></div>
    </div>
  );
});

export default WorkflowEditor;
