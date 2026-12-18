import { hookRegistry, HookName, type HookContext } from '@salla.sa/twilight-theme-engine/hooks';
import type { Product } from '@salla.sa/twilight-theme-engine/types';
import { AddProductToast } from '../components/cart';
import { DigitalFilesSettings } from '../components/product';
import { ThemeEffects } from '../components/effects/ThemeEffects';
import { PageBlocks, pageBlockSlots } from '../components/page-blocks/PageBlocks';

export function registerThemeHooks() {
  // Register AddProductToast at body:end hook slot. Default on (twilight.json
  // ships the setting `"value": true`); only an explicit `false` turns it off.
  hookRegistry.register(
    HookName.BODY_END,
    (context: HookContext) => {
      const { twilight } = context;
      if (twilight?.theme?.settings?.enable_add_product_toast === false) return null;
      return <AddProductToast />;
    },
    50
  );

  // Scroll-reveal, card hover, progress bar and back-to-top (all merchant settings).
  hookRegistry.register(HookName.BODY_END, () => <ThemeEffects />, 60);

  // Merchant-placed blocks (`page_blocks` setting) at the top and bottom of every page.
  for (const { slot, page, position } of pageBlockSlots) {
    hookRegistry.register(slot as HookName, () => <PageBlocks page={page} position={position} />, 40);
  }

  // Register DigitalFilesSettings at product:single.description hook slot
  // Receives product from ProductDetails via context prop
  hookRegistry.register(
    HookName.PRODUCT_DESCRIPTION,
    (context: HookContext) => {
      const { product } = context as { product?: Product };
      if (!product?.digital_files_settings) return null;
      return <DigitalFilesSettings {...product.digital_files_settings} />;
    },
    50
  );
}
