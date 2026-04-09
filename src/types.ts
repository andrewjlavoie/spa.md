export interface VaultManifest {
  generatedAt: string;
  notes: Record<string, NoteData>;
  fileTree: FileTreeNode[];
  graph: GraphData;
  tags: Record<string, string[]>;
  searchIndex: object;
}

export interface NoteData {
  slug: string;
  title: string;
  path: string;
  html: string;
  frontmatter: Record<string, unknown>;
  tags: string[];
  headings: Heading[];
  blockIds: string[];
  outlinks: string[];
  backlinks: string[];
  wordCount: number;
  readingTime: number;
}

export interface Heading {
  depth: number;
  text: string;
  id: string;
}

export interface FileTreeNode {
  name: string;
  type: 'file' | 'folder';
  slug?: string;
  children?: FileTreeNode[];
}

export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface GraphNode {
  id: string;
  label: string;
  group?: string;
  linkCount: number;
}

export interface GraphEdge {
  source: string;
  target: string;
}
