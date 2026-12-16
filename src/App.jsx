import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { motion as Motion, useScroll, useSpring, useReducedMotion } from 'framer-motion';
import Lenis from 'lenis';
import Navbar from './components/Navbar';
import MobileDock from './components/MobileDock';
import SceneNoteDialog from './components/SceneNoteDialog';
import Preloader from './components/Preloader';
import LiquidGlass from './components/LiquidGlass';
import StoryTrack from './sections/StoryTrack';

const CinematicWorld3D = lazy(() => import('./components/CinematicWorld3D'));
const SystemsVaultModal = lazy(() => import('./components/SystemsVaultModal'));
const CommandPalette = lazy(() => import('./components/CommandPalette'));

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
  const [vaultProject, setVaultProject] = useState(0);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [xray, setXray] = useState(false);
  const [noteIdx, setNoteIdx] = useState(null);
  const lenisRef = useRef(null);

  const openVault = useCallback((projectIdx = 0) => {
    const idx = typeof projectIdx === 'number' && projectIdx >= 0 ? projectIdx : 0;
    setVaultProject(idx);
    setVaultOpen(true);
  }, []);
  const closeVault = useCallback(() => {
    setVaultOpen(false);
  }, []);
  const closeNote = useCallback(() => setNoteIdx(null), []);
  const openPalette = useCallback(() => {
    setPaletteOpen(true);
  }, []);
  const closePalette = useCallback(() => {
    setPaletteOpen(false);
  }, []);
  const toggleXray = useCallback(() => {
    setXray((prev) => {
      const next = !prev;
      window.dispatchEvent(new CustomEvent('world:xray', { detail: next }));
      return next;
    });
  }, []);
  const jumpToAct = useCallback((actId) => {
    const target = document.getElementById(actId);
    if (!target) return;
    if (lenisRef.current) lenisRef.current.scrollTo(target, { duration: 1.05 });
    else target.scrollIntoView({ behavior: 'smooth' });
  }, []);

  // Inertial smooth scroll synced with 3D camera flight
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const lenis = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 1.0 });
    lenisRef.current = lenis;
    let raf = 0;
    const step = (t) => {
      lenis.raf(t);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);

    const onHashClick = (e) => {
      const a = e.target.closest?.('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute('href')?.slice(1);
      const target = id ? document.getElementById(id) : null;
      if (target) {
        e.preventDefault();
        lenis.scrollTo(target, { duration: 1.1 });
      }
    };
    document.addEventListener('click', onHashClick);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('click', onHashClick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!lenisRef.current) return;
    if (vaultOpen || noteIdx !== null || paletteOpen) lenisRef.current.stop();
    else lenisRef.current.start();
  }, [vaultOpen, noteIdx, paletteOpen]);

  // Global hotkeys: Ctrl/⌘+K or / -> Command Palette; V -> Vault; D -> Depth X-Ray Shader.
  useEffect(() => {
    const onKey = (e) => {
      const cmdK = (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k';
      if (cmdK) {
        e.preventDefault();
        if (vaultOpen) setVaultOpen(false);
        if (noteIdx !== null) setNoteIdx(null);
        setPaletteOpen((p) => !p);
        return;
      }
      if (isTyping(e.target) || document.querySelector('dialog[open]')) return;

      const slash = !e.metaKey && !e.ctrlKey && !e.altKey && e.key === '/';
      if (slash) {
        e.preventDefault();
        openPalette();
        return;
      }

      const plainD = !e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === 'd';
      if (plainD) {
        e.preventDefault();
        toggleXray();
        return;
      }

      const plainV = !e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === 'v';
      if (plainV) {
        e.preventDefault();
        openVault(0);
      }
    };
    const onVaultEvent = (ev) => {
      const idx = typeof ev?.detail === 'number' ? ev.detail : 0;
      openVault(idx);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('vault:open', onVaultEvent);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('vault:open', onVaultEvent);
    };
  }, [vaultOpen, noteIdx, openPalette, openVault, toggleXray]);

  return (
    <div className="grain">
      <LiquidGlass />
      <Preloader />
      <a href="#act-1" className="skip-link">Skip to content</a>
      <ScrollProgress />
      <Navbar
        activeAct={activeAct}
        onOpenVault={openVault}
        xray={xray}
        onToggleXray={toggleXray}
      />

      {!vaultOpen && !paletteOpen && noteIdx === null && (
        <div className="lab-hud liquid hidden sm:inline-flex" role="region" aria-label="Interactive view controls">
          <button
            type="button"
            onClick={toggleXray}
            aria-pressed={xray}
            title="Depth Elevation X-Ray Vision (Shortcut: D)"
            className={`xray-pill ${xray ? 'is-on' : ''}`}
          >
            <span className="xray-dot" aria-hidden="true" />
            <span>X-Ray</span>
            <kbd className="kbd">D</kbd>
          </button>
        </div>
      )}

      <Suspense fallback={null}>
        <CinematicWorld3D onOpenNote={setNoteIdx} />
      </Suspense>

      <main>
        <StoryTrack onActChange={setActiveAct} onOpenVault={openVault} />
      </main>

      <MobileDock activeAct={activeAct} onOpenNote={setNoteIdx} />
      <Suspense fallback={null}>
        <SystemsVaultModal
          open={vaultOpen}
          onClose={closeVault}
          initialProject={vaultProject}
          xray={xray}
          onToggleXray={toggleXray}
        />
      </Suspense>
      <Suspense fallback={null}>
        <CommandPalette
          open={paletteOpen}
          onClose={closePalette}
          onOpenVault={openVault}
          onJumpAct={jumpToAct}
          xray={xray}
          onToggleXray={toggleXray}
        />
      </Suspense>
      <SceneNoteDialog index={noteIdx} onClose={closeNote} />
    </div>
  );
}
