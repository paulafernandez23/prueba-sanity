import React from 'react';
import { Studio } from 'sanity';
import config from '../../sanity.config';

/**
 * Ruta /studio — Sanity Studio embebido en la web.
 * Acceso: http://localhost:5173/studio
 *
 * En producción esta ruta debería estar protegida con autenticación.
 * Sanity ya exige login con cuenta de Sanity por defecto.
 */
const StudioPage: React.FC = () => {
  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Studio config={config} />
    </div>
  );
};

export default StudioPage;
