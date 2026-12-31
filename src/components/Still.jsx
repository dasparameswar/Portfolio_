/*
 * A resting place as a plain picture: the first thing on screen while the world loads, and the
 * whole page for anyone without it. Tall windows get the picture taken for phones.
 */
const file = (name, type) => `/world/still/${name}.${type}`;

export default function Still({ name, alt, first = false, className = '' }) {
  return (
    <picture className={`still ${className}`}>
      <source media="(max-aspect-ratio: 21/20)" type="image/avif" srcSet={file(`${name}-tall`, 'avif')} width="772" height="1372" />
      <source media="(max-aspect-ratio: 21/20)" type="image/webp" srcSet={file(`${name}-tall`, 'webp')} width="772" height="1372" />
      <source type="image/avif" srcSet={file(name, 'avif')} />
      <img src={file(name, 'webp')} width="1600" height="900" alt={alt} loading={first ? 'eager' : 'lazy'} fetchPriority={first ? 'high' : undefined} decoding="async" />
    </picture>
  );
}
