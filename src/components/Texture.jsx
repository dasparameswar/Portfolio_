/**
 * Background texture plate.
 *
 * The source images are ordinary stock photographs, which would fight this
 * design if shown literally. So each one is pushed through the same
 * treatment — low opacity, a blend mode, a directional mask and usually a
 * blur — until the subject dissolves and only colour and movement survive.
 * The result reads as atmosphere, not as a picture of flowers.
 */
export default function Texture({
  src,
  opacity = 0.1,
  blend = 'screen',
  position = 'center',
  size = 'cover',
  blur = 0,
  saturate = 1,
  hue = 0,
  mask = 'linear-gradient(180deg, transparent 0%, #000 30%, #000 70%, transparent 100%)',
  className = '',
  style = {},
}) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 ${className}`}
      style={{
        backgroundImage: `url(${src})`,
        backgroundSize: size,
        backgroundPosition: position,
        backgroundRepeat: 'no-repeat',
        opacity,
        mixBlendMode: blend,
        filter: `blur(${blur}px) saturate(${saturate}) hue-rotate(${hue}deg)`,
        maskImage: mask,
        WebkitMaskImage: mask,
        ...style,
      }}
    />
  );
}
