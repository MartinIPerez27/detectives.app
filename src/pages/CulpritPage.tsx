import { culpritCategory } from '../engine/culprit';
import PlayPage from './PlayPage';

export default function CulpritPage({ id }: { id: number }) {
  return <PlayPage category={culpritCategory(id)} id={id} culprit />;
}
