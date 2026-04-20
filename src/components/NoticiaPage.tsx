import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { client, urlFor } from '../lib/sanityClient';
import { queries } from '../lib/types';
import type { Noticia, PortableTextBlock } from '../lib/types';
import { buildSeoMeta } from '../lib/seoUtils';
import { buildNewsArticleJsonLd } from '../lib/jsonld';
import SeoHead from './SeoHead';

// ── Renderizador de Portable Text ────────────────────────────
function renderBlock(block: PortableTextBlock, index: number): React.ReactNode {
  if (block._type === 'image') {
    const imgBlock = block as unknown as {
      asset: { _ref: string }; alt?: string; caption?: string;
    };
    return (
      <figure key={index} className="article-body__figure">
        <img
          src={urlFor(imgBlock as Parameters<typeof urlFor>[0]).width(800).url()}
          alt={imgBlock.alt || ''}
          className="article-body__inline-image"
        />
        {imgBlock.caption && (
          <figcaption className="article-body__caption">
            {imgBlock.caption}
          </figcaption>
        )}
      </figure>
    );
  }

  if (block._type !== 'block' || !block.children) return null;

  const text = block.children.map((span, si) => {
    const marks = span.marks ?? [];
    let content: React.ReactNode = span.text;
    if (marks.includes('strong')) content = <strong key={si}>{content}</strong>;
    if (marks.includes('em'))     content = <em key={si}>{content}</em>;
    if (marks.includes('code'))   content = <code key={si}>{content}</code>;
    return content;
  });

  const style = block.style ?? 'normal';

  if (style === 'h2')         return <h2         key={index} className="article-body__h2">{text}</h2>;
  if (style === 'h3')         return <h3         key={index} className="article-body__h3">{text}</h3>;
  if (style === 'blockquote') return <blockquote key={index} className="article-body__blockquote">{text}</blockquote>;
  return <p key={index} className="article-body__p">{text}</p>;
}

// ── Componente principal ─────────────────────────────────────
const NoticiaPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [noticia, setNoticia]   = useState<Noticia | null>(null);
  const [loading, setLoading]   = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    client
      .fetch<Noticia>(queries.noticiaBySlug(slug))
      .then((data) => {
        if (!data) setNotFound(true);
        else setNoticia(data);
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [slug]);

  // ── Loading ────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="noticia-page container">
        <div className="noticia-skeleton">
          <div className="skeleton skeleton--noticia-img" />
          <div className="skeleton skeleton--noticia-title" />
          <div className="skeleton skeleton--noticia-meta" />
          {[1, 2, 3].map((i) => <div key={i} className="skeleton skeleton--noticia-p" />)}
        </div>
      </div>
    );
  }

  // ── 404 ────────────────────────────────────────────────────
  if (notFound || !noticia) {
    return (
      <div className="noticia-page container">
        <div className="empty-state">
          <span className="empty-state__icon">🔍</span>
          <h2>Noticia no encontrada</h2>
          <p>Es posible que haya sido eliminada o el enlace sea incorrecto.</p>
          <Link to="/" className="btn-primary">← Volver al listado</Link>
        </div>
      </div>
    );
  }

  // ── Datos ────────────────────────────────────────────────
  const seoMeta  = buildSeoMeta(noticia);
  const jsonLd   = buildNewsArticleJsonLd(noticia);
  const imageUrl = noticia.imagenPrincipal
    ? urlFor(noticia.imagenPrincipal).width(1200).height(600).fit('crop').url()
    : null;

  const formattedDate = new Date(noticia.fechaPublicacion).toLocaleDateString('es-ES', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });

  return (
    <>
      {/* SEO completo en <head> */}
      <SeoHead meta={seoMeta} />

      {/* JSON-LD NewsArticle */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd, null, 2) }}
      />

      <article className="noticia-page">
        {/* Imagen Hero */}
        {imageUrl && (
          <div className="noticia-hero">
            <img
              src={imageUrl}
              alt={noticia.imagenPrincipal?.alt || noticia.titulo}
              className="noticia-hero__image"
            />
            <div className="noticia-hero__overlay" />
            {noticia.categoria && (
              <span className="noticia-hero__category">{noticia.categoria}</span>
            )}
          </div>
        )}

        <div className="container noticia-layout">
          {/* Breadcrumb */}
          <nav className="noticia-breadcrumb">
            <Link to="/" className="breadcrumb-link">Inicio</Link>
            <span className="breadcrumb-sep">›</span>
            <span>{noticia.categoria ?? 'Noticias'}</span>
          </nav>

          {/* Cabecera */}
          <header className="noticia-header">
            <h1 className="noticia-title">{noticia.titulo}</h1>

            <div className="noticia-meta">
              {noticia.autor && (
                <span className="noticia-meta__author">✍️ {noticia.autor}</span>
              )}
              <time className="noticia-meta__date" dateTime={noticia.fechaPublicacion}>
                📅 {formattedDate}
              </time>
              {noticia.localizacion?.ciudad && (
                <span className="noticia-meta__location">
                  📍 {noticia.localizacion.ciudad}
                  {noticia.localizacion.pais ? `, ${noticia.localizacion.pais}` : ''}
                </span>
              )}
            </div>

            {noticia.extracto && (
              <p className="noticia-extracto">{noticia.extracto}</p>
            )}
          </header>

          {/* Cuerpo Portable Text */}
          <div className="article-body">
            {noticia.cuerpo?.map((block, i) => renderBlock(block, i))}
          </div>

          {/* Tags */}
          {noticia.tags && noticia.tags.length > 0 && (
            <footer className="noticia-tags">
              <span className="noticia-tags__label">Etiquetas:</span>
              {noticia.tags.map((tag) => (
                <span key={tag} className="fighter-tag">{tag}</span>
              ))}
            </footer>
          )}

          {/* Volver */}
          <div className="noticia-back">
            <Link to="/" className="btn-back">← Todas las noticias</Link>
          </div>
        </div>
      </article>
    </>
  );
};

export default NoticiaPage;
