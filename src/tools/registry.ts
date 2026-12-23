export interface ToolDefinition {
  id: string;
  title: string;
  description: string;
  path: string;
  iconName: 'Waves' | 'Layout' | 'Microscope' | 'Search' | 'BookOpen' | 'Shield';
  color: string;
  category: string;
  status: 'Ready' | 'Nominal' | 'Maintenance' | 'Beta';
  version: string;
  authRequired: boolean;
  metadata?: Record<string, any>;
}

class ToolsRegistryClass {
  private tools: Map<string, ToolDefinition> = new Map();

  constructor() {
    this.registerDefaultTools();
  }

  private registerDefaultTools() {
    const defaultTools: ToolDefinition[] = [
      {
        id: 'surface',
        title: 'The Surface',
        description: 'Specialized spatial analysis of surface-level metabolic indicators and atmospheric interactions.',
        path: '/surface-tool',
        iconName: 'Waves',
        color: '#38BDF8',
        category: 'Spatial Intelligence',
        status: 'Ready',
        version: 'v2.4.9',
        authRequired: false
      },
      {
        id: 'observatory',
        title: 'Monitorium Hub',
        description: 'Comprehensive system-wide visualization and real-time monitoring of global sustainability metrics.',
        path: '/tools/observatory',
        iconName: 'Layout',
        color: '#FF7F50',
        category: 'Monitoring',
        status: 'Ready',
        version: 'v2.5.1',
        authRequired: true
      },
      {
        id: 'annotation',
        title: 'Annotation Lab',
        description: 'Scholarly collaboration layer for marking up and documenting specific environmental anomalies.',
        path: '/tools/observatory/reef',
        iconName: 'Microscope',
        color: '#10B981',
        category: 'Research',
        status: 'Ready',
        version: 'v1.8.4',
        authRequired: true
      },
      {
        id: 'search',
        title: 'Cognitive Search',
        description: 'NL-powered research agent for extracting multi-dimensional proof from global datasets.',
        path: '/tools/observatory/sdg',
        iconName: 'Search',
        color: '#8B5CF6',
        category: 'AI Engine',
        status: 'Nominal',
        version: 'v3.0.2',
        authRequired: false
      }
    ];

    defaultTools.forEach(tool => this.tools.set(tool.id, tool));
  }

  public getTool(id: string): ToolDefinition | undefined {
    return this.tools.get(id);
  }

  public getAllTools(): ToolDefinition[] {
    return Array.from(this.tools.values());
  }

  public registerTool(tool: ToolDefinition): void {
    this.tools.set(tool.id, tool);
  }

  public updateToolStatus(id: string, status: ToolDefinition['status']): void {
    const tool = this.tools.get(id);
    if (tool) {
      tool.status = status;
      this.tools.set(id, tool);
    }
  }
}

export const ToolsRegistry = new ToolsRegistryClass();
