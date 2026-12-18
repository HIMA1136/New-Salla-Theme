import { Component, type ComponentType, type ErrorInfo, type ReactNode } from 'react';

/**
 * One place that owns every theme-added home block, so any block can be
 * swapped for another implementation without touching the router:
 *
 *   defineBlock({ key, component, config })   register the default
 *   overrideBlock(key, MyComponent, config?)  replace it (see theme.overrides.ts)
 *
 * Each block is wrapped in a boundary: a block that throws renders nothing
 * instead of taking the page down or flashing an error box.
 */
export interface BlockConfig {
  /** Reserved height while the block loads: stops the page shifting on scroll-in. */
  height?: string;
  className?: string | ((data: Record<string, any>) => string);
  placeholder?: ReactNode;
}

type BlockComponent = ComponentType<{ data: any }>;

interface BlockEntry {
  component: BlockComponent;
  config?: BlockConfig;
}

const entries = new Map<string, BlockEntry>();

class BlockBoundary extends Component<{ name: string; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    if (import.meta.env?.DEV) console.error(`[block:${this.props.name}]`, error, info.componentStack);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function guard(key: string, Inner: BlockComponent): BlockComponent {
  const Guarded: BlockComponent = (props) => (
    <BlockBoundary name={key}>
      <Inner {...props} />
    </BlockBoundary>
  );
  Guarded.displayName = `Block(${key})`;
  return Guarded;
}

export function defineBlock(def: { key: string; component: BlockComponent; config?: BlockConfig }) {
  if (!entries.has(def.key)) entries.set(def.key, { component: def.component, config: def.config });
}

/** Replace a block's component (and optionally its config) — wins over `defineBlock` in any import order. */
export function overrideBlock(key: string, component: BlockComponent, config?: BlockConfig) {
  const prev = entries.get(key);
  entries.set(key, { component, config: config ?? prev?.config });
}

/** Spread into `registerHomeComponents({ ...DefaultHomeComponents, ...homeBlocks() })`. */
export function homeBlocks(): Record<string, BlockComponent> {
  return Object.fromEntries([...entries].map(([k, v]) => [k, guard(k, v.component)]));
}

/** Spread into `registerHomeComponentConfig({ ...homeBlockConfigs() })`. */
export function homeBlockConfigs(): Record<string, BlockConfig> {
  return Object.fromEntries(
    [...entries].filter(([, v]) => v.config).map(([k, v]) => [k, v.config as BlockConfig])
  );
}

/** The (possibly overridden) component registered for a block key, for rendering a block outside the home page. */
export function getBlockComponent(key: string): BlockComponent | undefined {
  const entry = entries.get(key);
  return entry ? guard(key, entry.component) : undefined;
}
