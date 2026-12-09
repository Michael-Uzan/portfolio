import { useParams } from 'react-router';
import { projectBySlug } from '@/features/projects/page/page.utils';
import { ProjectArticle } from '@/features/projects/page/ProjectArticle';
import { NotFoundPage } from './NotFoundPage';

export const ProjectPage = () => {
  const { slug = '' } = useParams();
  const project = projectBySlug(slug);
  if (!project) {
    return <NotFoundPage />;
  }

  // Keyed by slug: prev/next replays the load-in and resets the replay, count-ups and picked shot.
  return <ProjectArticle key={project.slug} project={project} />;
};
