import '@fontsource-variable/inter';
import './index.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { FIRST_PAINT_FONTS } from '@/config/fonts.config';
import { routes } from '@/routes/routes.config';
import { loadFonts } from '@/utils/loadFonts';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Root element #root not found');
}

const router = createBrowserRouter(routes);

const root = createRoot(rootElement);

void loadFonts(FIRST_PAINT_FONTS).then(() => {
  root.render(
    <StrictMode>
      <RouterProvider router={router} />
    </StrictMode>,
  );
});
