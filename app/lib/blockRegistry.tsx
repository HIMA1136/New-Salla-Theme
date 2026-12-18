import { Component, type ComponentType, type ErrorInfo, type ReactNode } from 'react';
import { dropdownValue } from './blockData';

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
  /** Optional alternative implementations the merchant can pick as "variant" in the editor. */
  variants?: Record<string, BlockComponent>;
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

/** Stable short hash so the same CSS always gets the same class (SSR and client agree). */
function hash(text: string) {
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

/**
 * Editor-level overrides every block gets for free:
 *  - `variant`     : a registered component variant, or a style preset (card / accent / minimal)
 *  - `visibility`  : all / desktop / mobile / hidden
 *  - `custom_css`  : merchant CSS, nested under a class unique to this block
 */
function guard(key: string, Inner: BlockComponent, variants?: Record<string, BlockComponent>): BlockComponent {
  const Guarded: BlockComponent = (props) => {
    const data = props.data ?? {};
    const variant = dropdownValue(data.variant, 'default');
    const visibility = dropdownValue(data.visibility, 'all');
    if (visibility === 'hidden') return null;
    const css = typeof data.custom_css === 'string' ? data.custom_css.replace(/<\/?style/gi, '').trim() : '';
    const scope = css ? `bo-${hash(css)}` : '';
    const Active = variants?.[variant] ?? Inner;
    const classes = ['block-override', `bv--${variant}`, `bvis--${visibility}`, scope].filter(Boolean).join(' ');
    return (
      <div className={classes} data-block={key}>
        {css && <style>{`.${scope}{${css}}`}</style>}
        <BlockBoundary name={key}>
          <Active {...props} />
        </BlockBoundary>
      </div>
    );
  };
  Guarded.displayName = `Block(${key})`;
  return Guarded;
}

export function defineBlock(def: {
  key: string;
  component: BlockComponent;
  variants?: Record<string, BlockComponent>;
  config?: BlockConfig;
}) {
  if (!entries.has(def.key))
    entries.set(def.key, { component: def.component, variants: def.variants, config: def.config });
}

/** Replace a block's component (and optionally its config) — wins over `defineBlock` in any import order. */
export function overrideBlock(key: string, component: BlockComponent, config?: BlockConfig) {
  const prev = entries.get(key);
  entries.set(key, { component, variants: prev?.variants, config: config ?? prev?.config });
}

/** Spread into `registerHomeComponents({ ...DefaultHomeComponents, ...homeBlocks() })`. */
export function homeBlocks(): Record<string, BlockComponent> {
  return Object.fromEntries([...entries].map(([k, v]) => [k, guard(k, v.component, v.variants)]));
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
  return entry ? guard(key, entry.component, entry.variants) : undefined;
}
