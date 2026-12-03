interface LaserProps {
  laserRef: (el: HTMLDivElement | null) => void;
}

export const Laser = ({ laserRef }: LaserProps) => {
  return (
    <div
      ref={laserRef}
      hidden
      data-laser=""
      aria-hidden="true"
      className="absolute h-2.5 w-0.5 rounded-[1px] bg-linear-to-b from-alert to-transparent shadow-[0_0_4px_var(--color-alert)] max-md:h-2"
    />
  );
};
