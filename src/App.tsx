import { useEffect, useSyncExternalStore } from 'react';
import UpdateBanner from './components/UpdateBanner';
import { CATEGORIES } from './engine/categories';
import { CULPRIT } from './engine/culprit';
import { GAMES } from './engine/gameList';
import { THEMES } from './engine/economy';
import CulpritPage from './pages/CulpritPage';
import DailyPage from './pages/DailyPage';
import GamePage from './pages/GamePages';
import HelpPage from './pages/HelpPage';
import ProfilePage from './pages/ProfilePage';
import CategoryPage from './pages/CategoryPage';
import HomePage from './pages/HomePage';
import PlayPage from './pages/PlayPage';
import RacePage from './pages/RacePage';
import SettingsPage from './pages/SettingsPage';
import { useSave } from './store/gameStore';

const subscribe = (l: () => void) => {
  window.addEventListener('hashchange', l);
  return () => window.removeEventListener('hashchange', l);
};

export default function App() {
  return (
    <>
      <Screen />
      <UpdateBanner />
    </>
  );
}

function Screen() {
  const hash = useSyncExternalStore(subscribe, () => location.hash);
  const { theme } = useSave();

  useEffect(() => {
    const t = THEMES.find((x) => x.id === theme) ?? THEMES[0];
    document.documentElement.style.setProperty('--bg', t.bg);
    document.documentElement.style.setProperty('--dot', t.dot);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t.bg);
  }, [theme]);

  const [, page, categoryId, level] = hash.split('/');
  if (page === 'ajustes') return <SettingsPage />;
  if (page === 'ayuda') return <HelpPage />;
  if (page === 'perfil') return <ProfilePage />;
  if (page === 'diario') return <DailyPage />;
  if (page === 'contrarreloj') return <RacePage />;
  const game = GAMES.find((g) => g.id === categoryId);
  if (page === 'juego' && game) return <GamePage key={game.id} game={game.id} />;
  if (categoryId === CULPRIT.id) {
    if (page === 'c') return <CategoryPage key={CULPRIT.id} category={CULPRIT} />;
    if (page === 'jugar') return <CulpritPage key={hash} id={Number(level)} />;
  }
  const category = CATEGORIES.find((c) => c.id === categoryId);
  if (category && page === 'c') return <CategoryPage key={category.id} category={category} />;
  if (category && page === 'jugar') return <PlayPage key={hash} category={category} id={Number(level)} />;
  return <HomePage />;
}
