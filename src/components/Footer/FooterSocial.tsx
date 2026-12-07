import { CONTACT_LINKS, SocialIcon } from '@/components/SocialIcons';
import { FOOTER_LABELS } from './footer.consts';

export const FooterSocial = () => {
  return (
    <ul className="flex gap-3" aria-label={FOOTER_LABELS.social}>
      {CONTACT_LINKS.map((link) => (
        <li key={link.label}>
          <a
            href={link.href}
            aria-label={link.label}
            {...(link.external && { target: '_blank', rel: 'noopener noreferrer' })}
            className="flex size-10 items-center justify-center rounded-full border border-matrix/70 bg-black/40 text-matrix transition-colors hover:bg-matrix hover:text-black focus-visible:bg-matrix focus-visible:text-black focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-matrix md:size-11"
          >
            <SocialIcon name={link.icon} />
          </a>
        </li>
      ))}
    </ul>
  );
};
