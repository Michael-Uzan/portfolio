import { HomeIcon } from './HomeIcons';
import { HOME_LINKS } from './homeLinks.consts';

export const HomeLinks = () => {
  return (
    <ul className="flex gap-4 md:gap-5" aria-label="Contact links">
      {HOME_LINKS.map((link) => (
        <li key={link.label}>
          <a
            href={link.href}
            aria-label={link.label}
            {...(link.external && { target: '_blank', rel: 'noopener noreferrer' })}
            className="flex size-(--home-link) items-center md:size-14 justify-center rounded-full border-2 border-matrix bg-black text-matrix shadow-[0_0_16px_rgb(31_168_79/0.4)] transition-colors hover:bg-matrix hover:text-black focus-visible:bg-matrix focus-visible:text-black focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-matrix"
          >
            <HomeIcon name={link.icon} />
          </a>
        </li>
      ))}
    </ul>
  );
};
