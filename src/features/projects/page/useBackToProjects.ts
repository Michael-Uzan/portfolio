import type { MouseEvent } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { cameFromHome } from './page.utils';

/**
 * Click handler for the "Back to projects" link. Came from a card: step back in history, so scroll
 * restoration returns to the exact spot. Direct load: let the link go to `/#projects`.
 */
export function useBackToProjects(): (event: MouseEvent<HTMLAnchorElement>) => void {
  const location = useLocation();
  const navigate = useNavigate();

  return (event) => {
    if (!cameFromHome(location.state)) {
      return;
    }
    event.preventDefault();
    void navigate(-1);
  };
}
