import { RabbitSeam } from '@/components/RabbitSeam';
import { SEAM_KIND } from '@/consts/rabbit.consts';
import { profile } from '@/content/profile';
import { AboutSection } from '@/features/about/AboutSection';
import { BulletTimeSection } from '@/features/bulletTime/BulletTimeSection';
import { ChoosePillSection } from '@/features/choosePill/ChoosePillSection';
import { HomeSection } from '@/features/home/HomeSection';
import { ProjectsSection } from '@/features/projects/ProjectsSection';
import { JourneySection } from '@/features/journey/JourneySection';
import { StackInvadersSection } from '@/features/stackInvaders/StackInvadersSection';
import { useRefreshOnFontLoad } from '@/hooks/useRefreshOnFontLoad';

export const HomePage = () => {
  useRefreshOnFontLoad();

  return (
    <>
      <title>{`${profile.name} · ${profile.headline}`}</title>
      <HomeSection />
      <AboutSection />
      <RabbitSeam kind={SEAM_KIND.land} />
      <JourneySection />
      <RabbitSeam kind={SEAM_KIND.fall} />
      <StackInvadersSection />
      <RabbitSeam kind={SEAM_KIND.fall} />
      <ProjectsSection />
      <RabbitSeam kind={SEAM_KIND.fall} />
      <BulletTimeSection />
      <RabbitSeam kind={SEAM_KIND.fall} />
      <ChoosePillSection />
    </>
  );
};
