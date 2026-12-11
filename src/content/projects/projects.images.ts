import awsCard from '@/assets/projects/aws-todo/card.webp';
import awsDashboard from '@/assets/projects/aws-todo/dashboard.webp';
import awsHero from '@/assets/projects/aws-todo/hero.webp';
import awsLogin from '@/assets/projects/aws-todo/login.webp';
import awsPhone from '@/assets/projects/aws-todo/phone.webp';
import awsTile from '@/assets/projects/aws-todo/tile.webp';
import duckCard from '@/assets/projects/duck-shop/card.webp';
import duckCart from '@/assets/projects/duck-shop/cart.webp';
import duckCatalog from '@/assets/projects/duck-shop/catalog.webp';
import duckPage from '@/assets/projects/duck-shop/duck.webp';
import duckVideo from '@/assets/projects/duck-shop/demo.mp4';
import duckPoster from '@/assets/projects/duck-shop/poster.webp';
import duckReviews from '@/assets/projects/duck-shop/reviews.webp';
import duckTile from '@/assets/projects/duck-shop/tile.webp';
import hlidDesign from '@/assets/projects/hlid/design.webp';
import hlidFlow from '@/assets/projects/hlid/flow.webp';
import hlidNodegoat from '@/assets/projects/hlid/nodegoat.webp';
import hlidObservation from '@/assets/projects/hlid/obs.webp';
import hlidSummary from '@/assets/projects/hlid/summary.webp';
import hlidTile from '@/assets/projects/hlid/tile.webp';
import lazyCheck from '@/assets/projects/lazy-apply/check.svg';
import lazyCompose from '@/assets/projects/lazy-apply/compose.svg';
import lazyCvShot from '@/assets/projects/lazy-apply/cv-shot.webp';
import lazyCvTile from '@/assets/projects/lazy-apply/cv-tile.webp';
import lazySetup from '@/assets/projects/lazy-apply/setup.svg';
import memoryCard from '@/assets/projects/memory-game/card.webp';
import memoryHero from '@/assets/projects/memory-game/hero.webp';
import memoryMenu from '@/assets/projects/memory-game/menu.webp';
import memoryTile from '@/assets/projects/memory-game/tile.webp';
import memoryTutorial from '@/assets/projects/memory-game/tutorial.webp';
import memoryVictory from '@/assets/projects/memory-game/victory.webp';
import pokedexCaptured from '@/assets/projects/pokedex/captured.webp';
import pokedexCard from '@/assets/projects/pokedex/card.webp';
import pokedexHero from '@/assets/projects/pokedex/hero.webp';
import pokedexLight from '@/assets/projects/pokedex/light.webp';
import pokedexPhone from '@/assets/projects/pokedex/phone.webp';
import pokedexTile from '@/assets/projects/pokedex/tile.webp';
import portfolioBulletTime from '@/assets/projects/portfolio/bullet-time.webp';
import portfolioCard from '@/assets/projects/portfolio/card.webp';
import portfolioHero from '@/assets/projects/portfolio/hero.webp';
import portfolioInvaders from '@/assets/projects/portfolio/invaders.webp';
import portfolioPills from '@/assets/projects/portfolio/pills.webp';
import portfolioTile from '@/assets/projects/portfolio/tile.webp';
import trelloBoard from '@/assets/projects/trello-clone/board.webp';
import trelloCard from '@/assets/projects/trello-clone/card.webp';
import trelloDetails from '@/assets/projects/trello-clone/details.webp';
import trelloVideo from '@/assets/projects/trello-clone/demo.mp4';
import trelloHero from '@/assets/projects/trello-clone/hero.webp';
import trelloPoster from '@/assets/projects/trello-clone/poster.webp';
import trelloStats from '@/assets/projects/trello-clone/stats.webp';
import trelloTile from '@/assets/projects/trello-clone/tile.webp';

/** Every project's media, 16:10: tile 480w, card 960w, hero 1600w, shots 1200w; demo clips 1600w, silent. */
export const PROJECT_IMAGES = {
  duckShop: {
    tile: duckTile,
    card: duckCard,
    poster: duckPoster,
    video: duckVideo,
    catalog: duckCatalog,
    duck: duckPage,
    reviews: duckReviews,
    cart: duckCart,
  },
  memoryGame: {
    tile: memoryTile,
    card: memoryCard,
    hero: memoryHero,
    menu: memoryMenu,
    tutorial: memoryTutorial,
    victory: memoryVictory,
  },
  awsTodo: {
    tile: awsTile,
    card: awsCard,
    hero: awsHero,
    login: awsLogin,
    phone: awsPhone,
    dashboard: awsDashboard,
  },
  trelloClone: {
    tile: trelloTile,
    card: trelloCard,
    hero: trelloHero,
    poster: trelloPoster,
    video: trelloVideo,
    board: trelloBoard,
    details: trelloDetails,
    stats: trelloStats,
  },
  pokedex: {
    tile: pokedexTile,
    card: pokedexCard,
    hero: pokedexHero,
    phone: pokedexPhone,
    captured: pokedexCaptured,
    light: pokedexLight,
  },
  portfolio: {
    tile: portfolioTile,
    card: portfolioCard,
    hero: portfolioHero,
    bulletTime: portfolioBulletTime,
    invaders: portfolioInvaders,
    pills: portfolioPills,
  },
  lazyApply: {
    setup: lazySetup,
    check: lazyCheck,
    compose: lazyCompose,
    cvTile: lazyCvTile,
    cvShot: lazyCvShot,
  },
  hlid: {
    tile: hlidTile,
    summary: hlidSummary,
    nodegoat: hlidNodegoat,
    observation: hlidObservation,
    flow: hlidFlow,
    design: hlidDesign,
  },
} as const;
