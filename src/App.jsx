import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { motion as Motion, useScroll, useSpring, useReducedMotion } from 'framer-motion';
import Navbar from './components/Navbar';
import MobileDock from './components/MobileDock';
import SceneNoteDialog from './components/SceneNoteDialog';
import Preloader from './components/Preloader';
import LiquidGlass from './components/LiquidGlass';
import StoryTrack from './sections/StoryTrack';

const CinematicWorld3D = lazy(() => import('./components/CinematicWorld3D'));
const SystemsVaultModal = lazy(() => import('./components/SystemsVaultModal'));

function ScrollProgress() {
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 220, damping: 40, restDelta: 0.001 });
  if (reduced) return null;
  return (
    <Motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-[var(--amber)]"
    />
  );
}

/** True when a keystroke belongs to a text field rather than the page. */
const isTyping = (el) =>
  el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));

export default function App() {
  const [activeAct, setActiveAct] = useState(0);
  const [vaultOpen, setVaultOpen] = useState(false);
  const [noteIdx, setNoteIdx] = useState(null);

  const openVault = useCallback(() => setVaultOpen(true), []);
  const closeVault = useCallback(() => setVaultOpen(false), []);
  const closeNote = useCallback(() => setNoteIdx(null), []);

  // V or Ctrl/⌘+K opens the vault. Esc is handled by the native <dialog>.
  useEffect(() => {
    const onKey = (e) => {
      if (isTyping(e.target) || document.querySelector('dialog[open]')) return;
      const cmdK = (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k';
      const plainV = !e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === 'v';
      if (cmdK || plainV) {
        e.preventDefault();
        setVaultOpen(true);
      }
    };
    const onVaultEvent = () => setVaultOpen(true);
    window.addEventListener('keydown', onKey);
    window.addEventListener('vault:open', onVaultEvent);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('vault:open', onVaultEvent);
    };
  }, []);

  return (
    <div className="grain">
      <LiquidGlass />
      <Preloader />
      <a href="#act-1" className="skip-link">Skip to content</a>
      <ScrollProgress />
      <Navbar activeAct={activeAct} onOpenVault={openVault} />

      <Suspense fallback={null}>
        <CinematicWorld3D onOpenNote={setNoteIdx} />
      </Suspense>

      <main>
        <StoryTrack onActChange={setActiveAct} onOpenVault={openVault} />
      </main>

      <MobileDock activeAct={activeAct} onOpenNote={setNoteIdx} />
      <Suspense fallback={null}>
        <SystemsVaultModal open={vaultOpen} onClose={closeVault} />
      </Suspense>
      <SceneNoteDialog index={noteIdx} onClose={closeNote} />
    </div>
  );
}
