import images from '../data/images.json';

const set = (name, type) => images[name].widths.map((w) => `/shots/${name}-${w}.${type} ${w}w`).join(', ');

/*
 * A capture of a real screen (made by scripts/make_images.py).
 *   narrow    a second capture, taken at phone width, for windows under 48rem
 *   sizes     how wide the picture is drawn, so the browser fetches the right file
 *   corners   for captures of rounded cards: their own corner radius, [wide, narrow]
 */
export default function Shot({ name, narrow, alt, sizes, corners }) {
  const wide = images[name];
  const small = images[narrow];
  const phone = { media: '(max-width: 47.99rem)', sizes: '92vw', width: small?.width, height: small?.height };
  return (
    <picture className="shot" style={corners && { '--corner': corners[0], '--corner-narrow': corners[1] }}>
      {small && <source {...phone} type="image/avif" srcSet={set(narrow, 'avif')} />}
      {small && <source {...phone} type="image/webp" srcSet={set(narrow, 'webp')} />}
      <source type="image/avif" srcSet={set(name, 'avif')} sizes={sizes} />
      <img src={`/shots/${name}-${wide.widths.at(-1)}.webp`} srcSet={set(name, 'webp')} sizes={sizes} width={wide.width} height={wide.height} alt={alt} loading="lazy" decoding="async" />
    </picture>
  );
}
