import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="header">
      <div className="header__inner">
        <div className="header__brand">
          <span className="header__logo">🥊</span>
          <div className="header__title-group">
            <h1 className="header__title">UFC<span className="header__title-accent">News</span></h1>
            <p className="header__subtitle">Noticias MMA &amp; UFC en tiempo real</p>
          </div>
        </div>
        <nav className="header__nav">
          <a href="#" className="nav-link nav-link--active">Inicio</a>
          <a href="#" className="nav-link">Peleas</a>
          <a href="#" className="nav-link">Luchadores</a>
          <a href="#" className="nav-link">Rankings</a>
        </nav>
        <div className="header__sanity-badge">
          <img
            src="https://www.sanityio.com/static/images/sanity-logo-white.svg"
            alt="Powered by Sanity"
            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
          />
          <span>Powered by Sanity</span>
        </div>
      </div>
    </header>
  );
};

export default Header;
