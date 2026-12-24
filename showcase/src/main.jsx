import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App, { firstFonts } from './App.jsx';
import Poster from './Poster.jsx';
import { dress, make, subjects } from './engine.js';
import { font, stack } from './fonts.js';
import './styles.css';
import './poster.css';
import '@motion/motion.css';

const query = new URLSearchParams(location.search);
const subject = subjects.find((s) => s.id === query.get('poster'));
const root = createRoot(document.getElementById('root'));

if (subject) {
  // ?poster=bakery&seed=14 shows one generated opening and nothing else
  const direction = make(subject, Number(query.get('seed')) || 1);
  font(direction.type.display);
  font(direction.type.text);
  root.render(<main style={{ position: 'fixed', inset: 0 }}><Poster direction={direction} subject={subject} style={dress(direction, stack)} heading="h1" eager /></main>);
} else {
  // giant type moves everything below it when it arrives late, so it comes first. After 0.8 s the page starts without it.
  Promise.race([firstFonts(), new Promise((r) => setTimeout(r, 800))]).then(() => root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  ));
}
