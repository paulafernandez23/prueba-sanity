import React, { useEffect, useState } from 'react';
import { client } from '../lib/sanityClient';
import { queries } from '../lib/types';
import type { Noticia } from '../lib/types';
import SeoHead from '../components/SeoHead';
import NoticiaCard from '../components/NoticiaCard';
import ConnectionStatus from '../components/ConnectionStatus';
import { buildListingSeoMeta } from '../lib/seoUtils';

const CATEGORIAS = ['Todas', 'UFC', 'PFL', 'MMA Local'] as const;

const ListadoNoticias: React.FC = () => {
  const [noticias,    setNoticias]    = useState<Noticia[]>([]);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState<string | null>(null);
  const [categoriaActiva, setCategoria] = useState<string>('Todas');

  const projectId = import.meta.env.VITE_SANITY_PROJECT_ID || 'ba8vfp86';
  const dataset   = import.meta.env.VITE_SANITY_DATASET    || 'production';

  const fetchNoticias = async () => {
    setLoading(true);
    setError(null);
    try {
      const query = categoriaActiva === 'Todas'
        ? queries.allNoticias
        : queries.noticiasByCategoria(categoriaActiva);
      const data = await client.fetch<Noticia[]>(query);
      setNoticias(data ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error de conexión con Sanity');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchNoticias(); }, [categoriaActiva]);

  const destacadas = noticias.filter((n) => n.destacada);
  const normales   = noticias.filter((n) => !n.destacada);
  const seoMeta    = buildListingSeoMeta();

  const connStatus = loading ? 'loading' : error ? 'error' : 'connected';

  return (
    <>
      <SeoHead meta={seoMeta} />

      <main>
        {/* ── Panel de estado conexión ── */}
        <section className="connection-panel">
          <div className="container">
            <ConnectionStatus
              status={connStatus}
              projectId={projectId}
              dataset={dataset}
              articleCount={noticias.length}
              error={error ?? undefined}
            />
            <button className="btn-refetch" onClick={fetchNoticias}>
              🔄 Recargar
            </button>
          </div>
        </section>

        {/* ── Filtros de categoría ── */}
        <section className="filter-bar">
          <div className="container">
            <div className="filter-bar__tabs">
              {CATEGORIAS.map((cat) => (
                <button
                  key={cat}
                  className={`filter-tab ${categoriaActiva === cat ? 'filter-tab--active' : ''}`}
                  onClick={() => setCategoria(cat)}
                >
                  {cat === 'UFC'      && '🏆 '}
                  {cat === 'PFL'      && '🥊 '}
                  {cat === 'MMA Local'&& '🌍 '}
                  {cat === 'Todas'    && '📰 '}
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* ── Destacadas ── */}
        {!loading && !error && destacadas.length > 0 && (
          <section className="section section--featured">
            <div className="container">
              <h2 className="section__title">
                <span className="section__title-accent">🔥</span> Noticias Destacadas
              </h2>
              <div className="grid grid--featured">
                {destacadas.map((n) => (
                  <NoticiaCard key={n._id} noticia={n} featured />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ── Skeleton ── */}
        {loading && (
          <section className="section">
            <div className="container">
              <div className="grid grid--main">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="article-card skeleton-card">
                    <div className="skeleton skeleton--image" />
                    <div className="skeleton skeleton--title" />
                    <div className="skeleton skeleton--text" />
                    <div className="skeleton skeleton--text skeleton--short" />
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ── Grid central ── */}
        {!loading && !error && normales.length > 0 && (
          <section className="section">
            <div className="container">
              <h2 className="section__title">
                <span className="section__title-accent">📰</span>
                {categoriaActiva === 'Todas' ? 'Últimas Noticias' : `Noticias — ${categoriaActiva}`}
              </h2>
              <div className="grid grid--main">
                {normales.map((n) => (
                  <NoticiaCard key={n._id} noticia={n} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ── Vacío ── */}
        {!loading && !error && noticias.length === 0 && (
          <section className="section">
            <div className="container">
              <div className="empty-state">
                <span className="empty-state__icon">📭</span>
                <h3>No hay noticias en esta categoría</h3>
                <p>Publica contenido desde el Sanity Studio.</p>
                <a
                  href="https://www.sanity.io/manage"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary"
                >
                  Ir al Sanity Studio →
                </a>
              </div>
            </div>
          </section>
        )}

        {/* ── Error + guía ── */}
        {error && (
          <section className="section">
            <div className="container">
              <div className="error-guide">
                <h3>🛠 Guía de configuración rápida</h3>
                <ol className="error-guide__steps">
                  <li>
                    Abre <code>.env.local</code> y confirma que
                    <code>VITE_SANITY_PROJECT_ID=ba8vfp86</code>
                  </li>
                  <li>
                    En <a href="https://www.sanity.io/manage/project/ba8vfp86/api" target="_blank" rel="noopener noreferrer">Sanity → API → CORS Origins</a>, añade <code>http://localhost:5173</code>
                  </li>
                  <li>Reinicia el servidor con <code>npm run dev</code></li>
                </ol>
              </div>
            </div>
          </section>
        )}
      </main>
    </>
  );
};

export default ListadoNoticias;
