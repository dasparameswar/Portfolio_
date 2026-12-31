/* The P/D monogram, drawn flat: the letters in the text colour, the slash in blue. */
export default function Mark({ className = '' }) {
  return (
    <svg className={`pd-mark ${className}`} viewBox="1.4 2.8 13.3 10.4" aria-hidden="true">
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M2.5 3H4.8Q6.8 3 6.55 5.6Q6.3 8.5 4.5 8.5H3.4L3 13H1.6Z M3.9 4.6L3.65 6.85H4.65Q5.15 6.85 5.2 5.7Q5.25 4.6 4.65 4.6Z"
      />
      <path className="pd-slash" d="M8.1 3H9.65L7.2 13H5.65Z" />
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M10.5 3H12.3Q14.8 3 14.4 8Q14 13 11.1 13H8.5Z M11.65 4.7L10.45 11.3H11.1Q12.7 11.3 13 8Q13.3 4.7 12.0 4.7Z"
      />
    </svg>
  );
}
