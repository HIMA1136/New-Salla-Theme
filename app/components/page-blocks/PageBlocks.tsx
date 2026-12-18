import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { getBlockComponent } from '../../lib/blockRegistry';
import { dropdownValue, itemField } from '../../lib/blockData';
import {
  PAGE_BLOCK_TYPES,
  PAGE_SLOTS,
  type PageBlockType,
  type PageKey,
  type PagePosition,
} from '../../lib/pageBlocks';

type Row = Record<string, unknown>;
const get = (row: Row, field: string) => itemField<string>(row, 'page_blocks', field);

/** One text line per entry; `a | b | c` splits into columns. */
const lines = (row: Row) =>
  (get(row, 'lines') ?? '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => l.split('|').map((c) => c.trim()));

/** Turns a settings row into the data the matching home block expects. */
function toBlockData(type: PageBlockType, row: Row): Record<string, unknown> {
  const common = {
    title: get(row, 'title'),
    description: get(row, 'description'),
    image: get(row, 'image'),
    button_text: get(row, 'button_text'),
    button_url: get(row, 'button_url'),
    background_color: get(row, 'background_color') || undefined,
    text_color: get(row, 'text_color') || undefined,
    variant: get(row, 'variant'),
    visibility: get(row, 'visibility'),
    custom_css: get(row, 'custom_css'),
  };
  switch (type) {
    case 'marquee':
      return { ...common, items: lines(row).map(([text]) => ({ text })) };
    case 'hero':
      return { ...common, subtitle: get(row, 'description') };
    case 'countdown':
      return { ...common, end_date: get(row, 'end_date') };
    case 'trust':
      return { ...common, items: lines(row).map(([icon, title, text]) => ({ icon, title, text })) };
    case 'faq':
      return {
        ...common,
        items: lines(row).map(([question, answer]) => ({ question, answer })),
      };
  }
}

/**
 * The merchant's `page_blocks` setting, filtered to one page and position and drawn in list
 * order, so moving a row up or down in the editor reorders the blocks on that page.
 */
export function PageBlocks({ page, position }: { page: PageKey; position: PagePosition }) {
  const { theme } = useTwilight();
  const rows = (theme?.settings as { page_blocks?: Row[] } | undefined)?.page_blocks;
  if (!Array.isArray(rows) || !rows.length) return null;

  const mine = rows.filter(
    (row) =>
      dropdownValue(get(row, 'page'), '') === page &&
      dropdownValue(get(row, 'position'), 'top') === position
  );

  return (
    <>
      {mine.map((row, index) => {
        const type = dropdownValue(get(row, 'type'), '') as PageBlockType;
        const key = PAGE_BLOCK_TYPES[type];
        const Block = key && getBlockComponent(key);
        if (!Block) return null;
        return (
          <section key={`${type}-${index}`} className={`s-block s-block--${key} page-block`}>
            <Block data={toBlockData(type, row)} />
          </section>
        );
      })}
    </>
  );
}

/** Registers the blocks at the top and bottom of every page in {@link PAGE_SLOTS}. */
export const pageBlockSlots = Object.entries(PAGE_SLOTS).flatMap(([page, slots]) =>
  (['top', 'bottom'] as const).map((position) => ({
    slot: slots[position],
    page: page as PageKey,
    position,
  }))
);
