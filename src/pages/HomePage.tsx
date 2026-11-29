import { profile } from '@/content/profile';
import { HomeSection } from '@/features/home/HomeSection';
import { JourneySection } from '@/features/journey/JourneySection';

export const HomePage = () => {
  return (
    <>
      <title>{`${profile.name} · ${profile.headline}`}</title>
      <HomeSection />
      <JourneySection />
    </>
  );
};
