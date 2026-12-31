export default function NotFound() {
  return (
    <main id="main" className="missing">
      <h1>There’s no door here.</h1>
      <p>It may be an old link, or a typing slip. Everything on this site can be reached from the front page.</p>
      <p>
        <a href="/" className="pill">
          Go to the front page
        </a>
      </p>
    </main>
  );
}
