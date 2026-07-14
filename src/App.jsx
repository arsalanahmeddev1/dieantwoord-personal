/**
 * Site HTML is served at / by vite.config.js (top-level document).
 * No iframe — that broke Lenis + Framer scroll animations.
 */
export default function App() {
  return (
    <div
      style={{
        minHeight: '100vh',
        margin: 0,
        display: 'grid',
        placeItems: 'center',
        background: '#000',
        color: '#ff5c00',
        fontFamily: 'Arial Black, Arial, sans-serif',
        textAlign: 'center',
        padding: 24,
      }}
    >
      <div>
        <h1 style={{ letterSpacing: '0.12em' }}>DIE ANTWOORD</h1>
        <p style={{ color: '#ccc', fontFamily: 'Arial, sans-serif' }}>
          Open <a href="/" style={{ color: '#ff5c00' }}>/</a> — the site is served
          as the main page (scroll animations enabled).
        </p>
      </div>
    </div>
  )
}
