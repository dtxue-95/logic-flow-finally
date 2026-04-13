import React, { useState, useRef } from 'react';
import { 
  Play, 
  X, 
  Trash2, 
  Layout
} from 'lucide-react';
import { clsx } from 'clsx';
import WorkflowEditor, { WorkflowEditorRef, WorkflowData } from './components/WorkflowEditor';

// Mock initial data
const INITIAL_DATA: WorkflowData = {
  nodes: [
    { id: 'start-1', type: 'start', x: 250, y: 80, text: '开始' },
    { id: 'node-1', type: 'process', x: 250, y: 180, properties: { title: '文档解析', status: 'success', statusText: '解析完成' } },
    { id: 'node-2', type: 'process', x: 100, y: 300, properties: { title: '数据清洗', status: 'success', statusText: '清洗完毕' } },
    { id: 'node-3', type: 'process', x: 400, y: 300, properties: { title: '实体识别', status: 'pending', statusText: '等待处理' } },
    { id: 'node-4', type: 'process', x: 100, y: 420, properties: { title: '格式转换', status: 'success', statusText: '转换成功' } },
    { id: 'node-5', type: 'process', x: 400, y: 420, properties: { title: '情感分析', status: 'error', statusText: '模型超时' } },
    { id: 'node-6', type: 'process', x: 250, y: 540, properties: { title: '结果汇总', status: 'pending', statusText: '等待输入' } },
    { id: 'end-1', type: 'end', x: 250, y: 640, text: '结束' }
  ],
  edges: [
    { id: 'edge-1', sourceNodeId: 'start-1', targetNodeId: 'node-1', type: 'polyline' },
    { id: 'edge-2', sourceNodeId: 'node-1', targetNodeId: 'node-2', type: 'polyline' },
    { id: 'edge-3', sourceNodeId: 'node-1', targetNodeId: 'node-3', type: 'polyline' },
    { id: 'edge-4', sourceNodeId: 'node-2', targetNodeId: 'node-4', type: 'polyline' },
    { id: 'edge-5', sourceNodeId: 'node-3', targetNodeId: 'node-5', type: 'polyline' },
    { id: 'edge-6', sourceNodeId: 'node-4', targetNodeId: 'node-6', type: 'polyline' },
    { id: 'edge-7', sourceNodeId: 'node-5', targetNodeId: 'node-6', type: 'polyline' },
    { id: 'edge-8', sourceNodeId: 'node-6', targetNodeId: 'end-1', type: 'polyline' }
  ]
};

export default function App() {
  const editorRef = useRef<WorkflowEditorRef>(null);
  const [selectedNode, setSelectedNode] = useState<any>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [nodeData, setNodeData] = useState({
    title: '',
    description: '',
    status: 'pending',
    statusText: '',
  });

  const handleNodeClick = (data: any) => {
    if (!data || !data.id || data.type === 'start' || data.type === 'end') {
      handleBlankClick();
      return;
    }
    
    setSelectedNode(data);
    setNodeData({
      title: data.properties?.title || data.text?.value || '',
      description: data.properties?.description || '',
      status: data.properties?.status || 'pending',
      statusText: data.properties?.statusText || '',
    });
    setIsDrawerOpen(true);
  };

  const handleBlankClick = () => {
    setIsDrawerOpen(false);
    setSelectedNode(null);
    editorRef.current?.clearSelection();
  };

  const handleNodeAdd = ({ id, x, y }: { id: string; x: number; y: number }) => {
    const newNodeId = `node-${Date.now()}`;
    editorRef.current?.addNode({
      id: newNodeId,
      type: 'process',
      x: x + 300,
      y: y,
      properties: {
        title: '新处理节点',
        status: 'pending',
        statusText: '待开始'
      }
    });
    
    editorRef.current?.addEdge({
      sourceNodeId: id,
      targetNodeId: newNodeId,
      type: 'polyline'
    });
    
    // Auto layout after adding
    editorRef.current?.autoLayout();
  };

  const updateNodeProperties = () => {
    if (!editorRef.current || !selectedNode) return;

    editorRef.current.setProperties(selectedNode.id, {
      ...selectedNode.properties,
      title: nodeData.title,
      description: nodeData.description,
      status: nodeData.status,
      statusText: nodeData.statusText,
    });
    
    setIsDrawerOpen(false);
    editorRef.current?.clearSelection();
  };

  const deleteNode = () => {
    if (!editorRef.current || !selectedNode) return;
    editorRef.current.deleteNode(selectedNode.id);
    setIsDrawerOpen(false);
    setSelectedNode(null);
  };

  const handleNodeDelete = (data: any) => {
    if (selectedNode && selectedNode.id === data.id) {
      setIsDrawerOpen(false);
      setSelectedNode(null);
    }
  };

  const handleRun = () => {
    if (!editorRef.current) return;
    const graphData = editorRef.current.getGraphData();
    console.log('Latest Workflow Data:', graphData);
    alert('流程数据已获取，请在控制台查看。数据包含：' + graphData.nodes.length + ' 个节点，' + graphData.edges.length + ' 条连线。');
  };

  const handleAutoLayout = () => {
    editorRef.current?.autoLayout();
  };

  return (
    <div className="app-container">
      {/* Main Canvas Area (B Project uses WorkflowEditor) */}
      <main className="canvas-container">
        <WorkflowEditor 
          ref={editorRef}
          data={INITIAL_DATA}
          onNodeClick={handleNodeClick}
          onBlankClick={handleBlankClick}
          onNodeAdd={handleNodeAdd}
          onNodeDelete={handleNodeDelete}
        />
        
        {/* Floating Controls (Implemented in B Project) */}
        <div style={{ position: 'absolute', bottom: '20px', left: '20px', display: 'flex', gap: '8px', zIndex: 5 }}>
          <button className="btn btn-primary" onClick={handleRun} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Play size={16} />
            运行
          </button>
          <button className="btn btn-secondary" onClick={handleAutoLayout} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Layout size={16} />
            自动布局
          </button>
        </div>

        {/* Right Drawer (Implemented in B Project) - Moved inside canvas-container */}
        <div className={clsx('drawer', isDrawerOpen && 'open')}>
          <div className="drawer-header">
            <div className="drawer-title">节点详情</div>
            <button className="close-btn" onClick={handleBlankClick}>
              <X size={20} />
            </button>
          </div>
          
          {selectedNode ? (
            <>
              <div className="drawer-content">
                <div className="form-group">
                  <label className="form-label">节点名称</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    value={nodeData.title}
                    onChange={(e) => setNodeData({ ...nodeData, title: e.target.value })}
                    placeholder="请输入节点名称"
                  />
                </div>
                
                <div className="form-group">
                  <label className="form-label">节点描述</label>
                  <textarea 
                    className="form-textarea"
                    value={nodeData.description}
                    onChange={(e) => setNodeData({ ...nodeData, description: e.target.value })}
                    placeholder="这个节点是做什么的？"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">运行状态</label>
                  <select 
                    className="form-input"
                    value={nodeData.status}
                    onChange={(e) => setNodeData({ ...nodeData, status: e.target.value })}
                  >
                    <option value="pending">待开始</option>
                    <option value="running">验证中</option>
                    <option value="success">成功</option>
                    <option value="error">失败</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">状态标签</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    value={nodeData.statusText}
                    onChange={(e) => setNodeData({ ...nodeData, statusText: e.target.value })}
                    placeholder="例如：技能缺失"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">节点 ID</label>
                  <div style={{ fontSize: '0.8rem', color: '#9ca3af', background: '#f9fafb', padding: '8px', borderRadius: '4px', border: '1px solid #e5e7eb' }}>
                    {selectedNode?.id}
                  </div>
                </div>
              </div>

              <div className="drawer-footer">
                <button className="btn btn-primary" style={{ flex: 1 }} onClick={updateNodeProperties}>
                  保存修改
                </button>
                <button className="btn btn-secondary" style={{ color: '#ef4444', borderColor: '#fee2e2' }} onClick={deleteNode}>
                  <Trash2 size={16} />
                </button>
              </div>
            </>
          ) : (
            <div style={{ padding: '20px', color: '#9ca3af', textAlign: 'center' }}>
              请选择一个节点查看详情
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
