import portrait320 from '@/assets/profile/portrait-320.webp';
import portrait448 from '@/assets/profile/portrait-448.webp';
import { profile } from '@/content/profile';
import { PORTRAIT } from '@/config/home.config';

// The brightness filter lives on the image only; on the ring it would wash the green out.
export const ProfilePhoto = () => {
  return (
    <div className="relative z-10 size-(--home-photo) overflow-hidden rounded-full border-2 border-matrix bg-black shadow-[0_0_32px_rgb(74_222_128/0.5)] md:size-44">
      <img
        src={portrait448}
        srcSet={`${portrait320} 320w, ${portrait448} 448w`}
        sizes={PORTRAIT.sizesAttr}
        width={PORTRAIT.sizePx}
        height={PORTRAIT.sizePx}
        alt={`Portrait of ${profile.name}, rendered as green matrix code`}
        fetchPriority="high"
        decoding="async"
        className="size-full translate-x-[4%] scale-110 object-cover brightness-[2.2] contrast-110"
      />
    </div>
  );
};
