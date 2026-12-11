import '@fontsource-variable/inter';
import './index.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { FIRST_PAINT_FONTS } from '@/config/fonts.config';
import { registerPwa } from '@/lib/pwa';
import { routes } from '@/routes/routes.config';
import { loadFonts } from '@/utils/loadFonts';
import { reloadOnceOnStaleChunk } from '@/utils/staleChunk.utils';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Root element #root not found');
}

const router = createBrowserRouter(routes);

window.addEventListener('vite:preloadError', (event) => {
  reloadOnceOnStaleChunk(event, sessionStorage, () => {
    window.location.reload();
  });
});

const root = createRoot(rootElement);

void loadFonts(FIRST_PAINT_FONTS).then(() => {
  root.render(
    <StrictMode>
      <RouterProvider router={router} />
    </StrictMode>,
  );
  registerPwa();
});
