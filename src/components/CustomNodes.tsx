import { HtmlNode, HtmlNodeModel } from '@logicflow/core';

// Icons as SVG strings
const ICONS = {
  RUNNING: `<svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" class="spin-icon"><path d="M21 12a9 9 0 1 1-6.219-8.56"></path></svg>`,
  SUCCESS: `<svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`,
  ERROR: `<svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`,
  PENDING: `<svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>`
};

// Simple Pill Node (Start/End)
class SimpleNodeModel extends HtmlNodeModel {
  setAttributes() {
    this.width = 120;
    this.height = 48;
    this.text.editable = false;
    // @ts-ignore
    this.text.hide = true;
  }

  getTextStyle() {
    const style = super.getTextStyle();
    style.fontSize = 0;
    style.fill = 'transparent';
    return style;
  }
}

class SimpleNodeView extends HtmlNode {
  // @ts-ignore
  setHtml(rootEl: HTMLElement) {
    const { text, id, type } = this.props.model;
    const container = document.createElement('div');
    container.className = `lf-pill-node ${this.props.model.isSelected ? 'selected' : ''}`;
    
    const label = document.createElement('span');
    label.innerText = text.value || '节点';
    container.appendChild(label);

    // Add plus button (except for end node)
    if ((this.props.model.type as string) !== 'end') {
      const addBtn = document.createElement('div');
      addBtn.className = 'node-plus-btn';
      addBtn.innerHTML = `<svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" stroke-width="3" fill="none"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>`;
      addBtn.onclick = (e) => {
        e.stopPropagation();
        // @ts-ignore
        this.props.model.graphModel.eventCenter.emit('custom:node-add', { id, x: this.props.model.x, y: this.props.model.y });
      };
      container.appendChild(addBtn);
    }
    
    rootEl.innerHTML = '';
    rootEl.appendChild(container);
  }
}

// Detailed Middle Node
class DifyNodeModel extends HtmlNodeModel {
  setAttributes() {
    this.width = 240;
    this.height = 80;
    this.text.editable = false;
    // @ts-ignore
    this.text.hide = true;
  }

  getTextStyle() {
    const style = super.getTextStyle();
    style.fontSize = 0;
    style.fill = 'transparent';
    return style;
  }
}

class DifyNodeView extends HtmlNode {
  // @ts-ignore - LogicFlow 2.x type compatibility
  setHtml(rootEl: HTMLElement) {
    const { properties, text, id } = this.props.model;
    const { title, status = 'pending', statusText } = properties;
    
    const container = document.createElement('div');
    const statusClass = `node-status-${status}`;
    container.className = `lf-custom-node ${statusClass} ${this.props.model.isSelected ? 'selected' : ''}`;
    
    let icon = ICONS.RUNNING;
    let defaultStatusText = '验证中...';
    
    if (status === 'success') {
      icon = ICONS.SUCCESS;
      defaultStatusText = '成功';
    } else if (status === 'error') {
      icon = ICONS.ERROR;
      defaultStatusText = '失败';
    } else if (status === 'pending') {
      icon = ICONS.PENDING;
      defaultStatusText = '待开始';
    }
    
    const nodeTitle = title || text.value || '节点';
    container.innerHTML = `
      <div class="node-content-wrapper">
        <div class="node-status-icon-wrapper">
          ${icon}
        </div>
        <div class="node-info-main">
          <div class="node-main-title">${nodeTitle}</div>
          <div class="node-status-badge">
            ${statusText || defaultStatusText}
          </div>
          <div class="node-tooltip">${nodeTitle}</div>
        </div>
      </div>
      <div class="node-plus-btn">
        <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" stroke-width="3" fill="none"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
      </div>
    `;

    // Check for overflow to show tooltip
    setTimeout(() => {
      const titleEl = container.querySelector('.node-main-title') as HTMLElement;
      const infoMain = container.querySelector('.node-info-main') as HTMLElement;
      if (titleEl && infoMain) {
        if (titleEl.scrollWidth > titleEl.offsetWidth) {
          infoMain.classList.add('has-tooltip');
        } else {
          infoMain.classList.remove('has-tooltip');
        }
      }
    }, 0);

    const addBtn = container.querySelector('.node-plus-btn') as HTMLElement;
    if (addBtn) {
      addBtn.onclick = (e) => {
        e.stopPropagation();
        // @ts-ignore
        this.props.model.graphModel.eventCenter.emit('custom:node-add', { id, x: this.props.model.x, y: this.props.model.y });
      };
    }
    
    rootEl.innerHTML = '';
    rootEl.appendChild(container);
  }
}

export const StartNode = {
  type: 'start',
  view: SimpleNodeView,
  model: SimpleNodeModel,
};

export const ProcessNode = {
  type: 'process',
  view: DifyNodeView,
  model: DifyNodeModel,
};

export const EndNode = {
  type: 'end',
  view: SimpleNodeView,
  model: SimpleNodeModel,
};
