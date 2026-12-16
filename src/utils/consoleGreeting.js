// Branded DevTools console signature & interactive hint.
let greeted = false;

export function initConsoleGreeting() {
  if (greeted || typeof window === 'undefined') return;
  greeted = true;

  const badge =
    'background: linear-gradient(135deg,#0B1120,#101B33); color:#E4B764; border:1px solid rgba(228,183,100,0.45); padding:6px 12px; border-radius:6px; font:600 13px/1.4 ui-monospace, SFMono-Regular, Menlo, monospace;';
  const sub = 'color:#94A3B8; font:400 12px/1.5 ui-monospace, SFMono-Regular, Menlo, monospace;';
  const key =
    'background:#111827; color:#7EE8F9; padding:2px 6px; border-radius:4px; border:1px solid rgba(126,232,249,0.28); font:600 11px ui-monospace, monospace;';

  console.log('%c PARAMESWAR DAS // 3D WEBGL + EDGE SYSTEMS ', badge);
  console.log(
    '%cEngineered with Three.js depth-projected worlds, custom GLSL shaders & PostFX.\nTry keyboard shortcuts: %cCmd/Ctrl+K%c Command Palette / Terminal  |  %cD%c Depth X-Ray Shader  |  %cV%c Systems Vault',
    sub,
    key,
    sub,
    key,
    sub,
    key,
    sub
  );
}
