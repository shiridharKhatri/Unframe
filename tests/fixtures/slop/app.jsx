import { Sparkles, Rocket } from 'lucide-react';
import { FaBeer } from 'react-icons/fa';
import Particles from 'react-particles';
export function App() {
  ScrollTrigger.create({ trigger: '.x' });
  const swiper = { autoplay: true };
  window.addEventListener('wheel', (e) => { e.preventDefault(); }, { passive: false });
  return (<div><motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} /><motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} /><motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} /><motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} /><button><Sparkles /></button><Rocket /><FaBeer /><Particles /></div>);
}
