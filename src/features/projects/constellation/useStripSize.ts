import { useWindowSize } from '@/hooks/useWindowSize';
import type { ConstellationLayout, Size } from '@/types/projects.types';
import { layoutFor, stripSize } from './layout.utils';

export function useStripSize(): { layout: ConstellationLayout; strip: Size } {
  const { width, height } = useWindowSize();

  return { layout: layoutFor(width), strip: stripSize(width, height) };
}
