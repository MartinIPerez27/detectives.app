import { useEffect, useSyncExternalStore } from 'react';
import { CATEGORIES } from './engine/categories';
import { THEMES } from './engine/economy';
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
  const hash = useSyncExternalStore(subscribe, () => location.hash);
  const { dark, theme } = useSave();

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = dark ? 'dark' : 'light';
    root.style.setProperty('--accent', (THEMES.find((t) => t.id === theme) ?? THEMES[0]).color);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#191815' : '#f3efe7');
  }, [dark, theme]);

  const [, page, categoryId, level] = hash.split('/');
  if (page === 'ajustes') return <SettingsPage />;
  const category = CATEGORIES.find((c) => c.id === categoryId);
  if (category && page === 'c') return <CategoryPage key={category.id} category={category} />;
  if (category && page === 'jugar') return <PlayPage key={hash} category={category} id={Number(level)} />;
  return <HomePage />;
}
