import { useMemo, useRef, useState } from 'react';
import { SectionShell } from '@/components/SectionShell';
import { DESKTOP_QUERY } from '@/config/breakpoints.config';
import { STATION_LAYOUT } from '@/config/journey.config';
import { SECTION_SHELLS } from '@/config/sectionShell.config';
import { journey } from '@/content/journey';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { useWindowSize } from '@/hooks/useWindowSize';
import { cn } from '@/lib/utils';
import { TunnelHeading } from './decode/TunnelHeading';
import { EndingNode } from './ending/EndingNode';
import { JOURNEY_DOCK_ROOM_STYLE } from './journey.styles';
import { RouteLines } from './path/RouteLines';
import { RouteRabbit } from './path/RouteRabbit';
import { buildRoute } from './route/buildRoute';
import { NO_STATION } from './scroll/journeyScroll.consts';
import { useJourneyScroll } from './scroll/useJourneyScroll';
import { CARD_PLACEMENT } from './station/station.consts';
import { cardPlacement, cardPosition, labelSide } from './station/station.utils';
import { ActiveCard } from './station/ActiveCard';
import { StationAnnouncer } from './station/StationAnnouncer';
import { StationList } from './station/StationList';

export const JourneySection = () => {
  const isDesktop = useMediaQuery(DESKTOP_QUERY);
  const reducedMotion = usePrefersReducedMotion();
  const { width } = useWindowSize();
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const rabbitRef = useRef<HTMLDivElement>(null);
  const titleLettersRef = useRef<HTMLSpanElement>(null);
  const [activeIndex, setActiveIndex] = useState<number>(NO_STATION);
  const [exitReached, setExitReached] = useState(false);

  const route = useMemo(() => buildRoute({ slots: STATION_LAYOUT, viewportWidth: width }), [width]);
  const scrollToStation = useJourneyScroll({
    sceneRef,
    rabbitRef,
    titleLettersRef,
    route,
    enabled: !reducedMotion,
    onActiveChange: setActiveIndex,
    onExitReachedChange: setExitReached,
  });

  // Reduced motion has no scroll-driven station: show the first until one is clicked.
  // The ending is the stop one past the last station: reached by scroll with motion, clicked without.
  const shownIndex = reducedMotion ? Math.max(activeIndex, 0) : activeIndex;
  const showEnding = reducedMotion ? shownIndex === journey.length : exitReached;
  const activeStation = journey[shownIndex];
  const activePoint = showEnding ? route.end : route.points[shownIndex];
  const besideAllowed = isDesktop && !reducedMotion && activePoint !== undefined;
  const placement = besideAllowed
    ? cardPlacement(activePoint, route.width, width)
    : CARD_PLACEMENT.dock;
  const hasCard = showEnding || activeStation !== undefined;
  const isBeside = placement !== CARD_PLACEMENT.dock && activePoint !== undefined && hasCard;
  const isDocked = placement === CARD_PLACEMENT.dock && hasCard;
  const selectStop = reducedMotion ? setActiveIndex : scrollToStation;
  const sceneSize = { width: route.width, height: route.height };
  const animate = !reducedMotion;
  const restAt = reducedMotion ? route.end : null;
  const besideStyle = isBeside ? cardPosition(activePoint, placement, route.width) : undefined;
  const selectEnding = () => {
    selectStop(journey.length);
  };

  return (
    // overflow-clip, not hidden: hidden makes the section a scroll container and the docked card never sticks.
    <SectionShell
      config={SECTION_SHELLS.journey}
      sectionRef={sectionRef}
      fadeRefs={[contentRef]}
      className="overflow-clip"
    >
      <StationAnnouncer station={activeStation} showEnding={showEnding} />
      <div ref={contentRef} className="relative">
        <div ref={sceneRef} className="relative mx-auto" style={sceneSize}>
          <RouteLines route={route} fullyVisited={reducedMotion} />
          <TunnelHeading lettersRef={titleLettersRef} />
          <StationList
            route={route}
            isDesktop={isDesktop}
            activeIndex={shownIndex}
            animate={animate}
            onSelect={selectStop}
          />
          <EndingNode
            point={route.end}
            side={labelSide(route.end, route.width, isDesktop)}
            isReached={exitReached || !animate}
            decode={animate}
            onSelect={selectEnding}
          />
          <RouteRabbit rabbitRef={rabbitRef} restAt={restAt} />
          {isBeside ? (
            <ActiveCard
              station={activeStation}
              showEnding={showEnding}
              play={animate}
              className="absolute -translate-y-1/2"
              style={besideStyle}
            />
          ) : null}
        </div>
        {animate ? (
          <div aria-hidden="true" className="lg:hidden" style={JOURNEY_DOCK_ROOM_STYLE} />
        ) : null}
        {/* With motion the slot has zero height, so a card appearing never resizes the page and shifts the
            scroll triggers below. Without motion the card stays in flow, so it never covers a node. */}
        <div className={cn('sticky bottom-4 z-20', animate ? 'h-0' : null)}>
          {isDocked ? (
            <ActiveCard
              station={activeStation}
              showEnding={showEnding}
              play={animate}
              className={
                animate
                  ? 'absolute inset-x-4 bottom-0 mx-auto max-w-sm'
                  : 'mx-4 max-w-sm sm:mx-auto'
              }
            />
          ) : null}
        </div>
      </div>
    </SectionShell>
  );
};
