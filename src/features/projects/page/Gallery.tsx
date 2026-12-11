import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import type { Project } from '@/types/projects.types';
import { PAGE_TEXT } from '../projects.consts';
import { galleryImages } from './page.utils';

interface GalleryProps {
  project: Project;
}

/** Extra screenshots under the main media; a click opens a larger view. */
export const Gallery = ({ project }: GalleryProps) => {
  const images = galleryImages(project);
  if (images.length === 0) {
    return null;
  }

  return (
    <ul aria-label={PAGE_TEXT.screenshots} className="mt-3 flex gap-2">
      {images.map((image, index) => (
        <li key={image} className="flex-1">
          <Dialog>
            <DialogTrigger asChild>
              <Button
                variant="ghost"
                size="none"
                aria-label={`${PAGE_TEXT.openShot} ${String(index + 1)}`}
                className="block w-full overflow-hidden rounded-md border border-white/10 hover:border-matrix hover:bg-transparent dark:hover:bg-transparent"
              >
                <img
                  src={image}
                  alt=""
                  loading="lazy"
                  className="aspect-[16/10] w-full object-cover"
                />
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-[min(64rem,calc(100%-2rem))] border-matrix/30 bg-black p-2 sm:max-w-[min(64rem,calc(100%-2rem))]">
              <DialogTitle className="sr-only">{`${project.name} · ${String(index + 1)}`}</DialogTitle>
              <img src={image} alt="" className="w-full rounded" />
            </DialogContent>
          </Dialog>
        </li>
      ))}
    </ul>
  );
};
