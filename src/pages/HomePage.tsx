import { RabbitSeam } from '@/components/RabbitSeam';
import { SEAM_KIND } from '@/consts/rabbit.consts';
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
      <RabbitSeam kind={SEAM_KIND.fall} />
      <StackInvadersSection />
      <RabbitSeam kind={SEAM_KIND.land} />
      {/* TODO: add Journey Section  */}
      {/* <JourneySection /> */}
    </>
  );
};
