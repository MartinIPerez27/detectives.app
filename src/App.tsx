import { useEffect, useSyncExternalStore } from 'react';
import UpdateBanner from './components/UpdateBanner';
import { CATEGORIES } from './engine/categories';
import { THEMES } from './engine/economy';
import DailyPage from './pages/DailyPage';
import HelpPage from './pages/HelpPage';
import ProfilePage from './pages/ProfilePage';
import CategoryPage from './pages/CategoryPage';
import HomePage from './pages/HomePage';
import PlayPage from './pages/PlayPage';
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
  const category = CATEGORIES.find((c) => c.id === categoryId);
  if (category && page === 'c') return <CategoryPage key={category.id} category={category} />;
  if (category && page === 'jugar') return <PlayPage key={hash} category={category} id={Number(level)} />;
  return <HomePage />;
}
