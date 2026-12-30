import { useState } from 'react';
import { dailyCase, today } from '../engine/daily';
import PlayPage from './PlayPage';

export default function DailyPage() {
  // Fixed on entry: finishing after midnight still counts for the day it was opened.
  const [day] = useState(today);
  const { category, id } = dailyCase(day);
  return <PlayPage category={category} id={id} day={day} />;
}
