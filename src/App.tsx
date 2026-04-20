import { lazy, Suspense } from 'react';
import { HelmetProvider } from 'react-helmet-async';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Header from './components/Header';
import ListadoNoticias from './pages/ListadoNoticias';
import NoticiaPage from './components/NoticiaPage';
import './index.css';

// Lazy-load del Studio para no penalizar el bundle de la web pública
const StudioPage = lazy(() => import('./pages/StudioPage'));

// Layout wrapper: oculta Header/Footer en la ruta /studio
function AppLayout() {
  const { pathname } = useLocation();
  const isStudio = pathname.startsWith('/studio');

  if (isStudio) {
    return (
      <Suspense fallback={
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          height: '100vh', background: '#0a0a0f', color: '#e63946',
          fontFamily: 'Oswald, sans-serif', fontSize: '1.4rem', letterSpacing: '0.1em',
        }}>
          🥊 Cargando UFC News Studio…
        </div>
      }>
        <Routes>
          <Route path="/studio/*" element={<StudioPage />} />
        </Routes>
      </Suspense>
    );
  }

  return (
    <div className="app">
      <Header />
      <Routes>
        <Route path="/"              element={<ListadoNoticias />} />
        <Route path="/noticia/:slug" element={<NoticiaPage />} />
        <Route path="*"              element={<ListadoNoticias />} />
      </Routes>
      <footer className="footer">
        <div className="container">
          <p className="footer__text">
            🥊 <strong>UFC News</strong> — Powered by{' '}
            <a href="https://sanity.io" target="_blank" rel="noopener noreferrer">Sanity.io</a>
            {' '}&middot; Desplegado en Firebase Hosting
            {' '}&middot;{' '}
            <a href="/studio" style={{ color: 'var(--color-text-dim)', fontSize: '0.8em' }}>
              Studio
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}

function App() {
  return (
    <HelmetProvider>
      <BrowserRouter>
        <AppLayout />
      </BrowserRouter>
    </HelmetProvider>
  );
}

export default App;
