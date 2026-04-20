import React from 'react';

interface ConnectionStatusProps {
  status: 'idle' | 'loading' | 'connected' | 'error';
  projectId?: string;
  dataset?: string;
  articleCount?: number;
  error?: string;
}

const ConnectionStatus: React.FC<ConnectionStatusProps> = ({
  status, projectId, dataset, articleCount, error,
}) => {
  const statusConfig = {
    idle:      { icon: '⏸', label: 'Sin iniciar',   className: 'status--idle' },
    loading:   { icon: '⏳', label: 'Conectando...', className: 'status--loading' },
    connected: { icon: '✅', label: 'Conectado',     className: 'status--connected' },
    error:     { icon: '❌', label: 'Error',         className: 'status--error' },
  };

  const cfg = statusConfig[status];

  return (
    <div className={`connection-status ${cfg.className}`}>
      <div className="connection-status__header">
        <span className="connection-status__icon">{cfg.icon}</span>
        <span className="connection-status__label">Sanity CMS — {cfg.label}</span>
        {status === 'loading' && <span className="spinner" />}
      </div>

      {(projectId || dataset) && (
        <div className="connection-status__details">
          {projectId && (
            <div className="connection-status__item">
              <span className="connection-status__key">Project ID:</span>
              <code className="connection-status__value">{projectId}</code>
            </div>
          )}
          {dataset && (
            <div className="connection-status__item">
              <span className="connection-status__key">Dataset:</span>
              <code className="connection-status__value">{dataset}</code>
            </div>
          )}
          {articleCount !== undefined && (
            <div className="connection-status__item">
              <span className="connection-status__key">Noticias:</span>
              <code className="connection-status__value">{articleCount}</code>
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="connection-status__error">
          <strong>Error:</strong> {error}
        </div>
      )}
    </div>
  );
};

export default ConnectionStatus;
