import { profile } from '@/content/profile';
import { BulletTimeSection } from '@/features/bulletTime/BulletTimeSection';
import { HomeSection } from '@/features/home/HomeSection';
// import { JourneySection } from '@/features/journey/JourneySection';
import { StackInvadersSection } from '@/features/stackInvaders/StackInvadersSection';

export const HomePage = () => {
  return (
    <>
      <title>{`${profile.name} · ${profile.headline}`}</title>
      <HomeSection />
      <BulletTimeSection />
      <StackInvadersSection />
      {/* TODO: add Journey Section  */}
      {/* <JourneySection /> */}
    </>
  );
};
