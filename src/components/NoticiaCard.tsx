import React from 'react';
import { Link } from 'react-router-dom';
import type { Noticia } from '../lib/types';
import { urlFor } from '../lib/sanityClient';

interface NoticiaCardProps {
  noticia: Noticia;
  featured?: boolean;
}

const NoticiaCard: React.FC<NoticiaCardProps> = ({ noticia, featured = false }) => {
  const formattedDate = new Date(noticia.fechaPublicacion).toLocaleDateString('es-ES', {
    year: 'numeric', month: 'long', day: 'numeric',
  });

  const imageUrl = noticia.imagenPrincipal
    ? urlFor(noticia.imagenPrincipal)
        .width(featured ? 800 : 440)
        .height(featured ? 450 : 248)
        .fit('crop')
        .url()
    : null;

  const categoryColors: Record<string, string> = {
    'UFC':      '#e63946',
    'PFL':      '#3b82f6',
    'MMA Local':'#22c55e',
  };

  const categoryColor = noticia.categoria
    ? (categoryColors[noticia.categoria] ?? '#e63946')
    : '#e63946';

  return (
    <article className={`article-card ${featured ? 'article-card--featured' : ''}`}>
      <Link to={`/noticia/${noticia.slug.current}`} className="article-card__image-link">
        <div className="article-card__image-wrapper">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={noticia.imagenPrincipal?.alt || noticia.titulo}
              className="article-card__image"
              loading="lazy"
            />
          ) : (
            <div className="article-card__image-placeholder">
              <span>🥊</span>
            </div>
          )}

          {noticia.categoria && (
            <span
              className="article-card__category"
              style={{ backgroundColor: categoryColor }}
            >
              {noticia.categoria}
            </span>
          )}

          {noticia.destacada && (
            <span className="article-card__badge">⭐ DESTACADA</span>
          )}
        </div>
      </Link>

      <div className="article-card__content">
        <div className="article-card__meta-top">
          <time className="article-card__date">{formattedDate}</time>
          {noticia.localizacion?.ciudad && (
            <span className="article-card__location">
              📍 {noticia.localizacion.ciudad}
            </span>
          )}
        </div>

        <Link to={`/noticia/${noticia.slug.current}`} className="article-card__title-link">
          <h2 className="article-card__title">{noticia.titulo}</h2>
        </Link>

        {noticia.extracto && (
          <p className="article-card__excerpt">{noticia.extracto}</p>
        )}

        {noticia.tags && noticia.tags.length > 0 && (
          <div className="article-card__fighters">
            {noticia.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="fighter-tag">#{tag}</span>
            ))}
          </div>
        )}

        <div className="article-card__footer">
          <Link to={`/noticia/${noticia.slug.current}`} className="article-card__link">
            Leer noticia completa →
          </Link>
        </div>
      </div>
    </article>
  );
};

export default NoticiaCard;
