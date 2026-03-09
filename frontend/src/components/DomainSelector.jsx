import React from 'react';

const DOMAIN_ICONS = {
  'AI/ML': '🤖',
  'Web Development': '🌐',
  'IoT': '📡',
  'Cybersecurity': '🛡️',
  'Data Science': '📊',
  'Blockchain': '⛓️',
};

export default function DomainSelector({ domains, activeDomain, onSelect, projectCounts }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">🎓</div>
          <h1>Academic Project<br />Intelligence</h1>
        </div>
        <div className="sidebar-subtitle">Explore Senior Projects</div>
      </div>

      <div className="domain-list">
        <div
          className={`domain-item ${activeDomain === null ? 'active' : ''}`}
          onClick={() => onSelect(null)}
        >
          <div className="domain-icon">🔍</div>
          <span className="domain-label">All Domains</span>
          {projectCounts && (
            <span className="domain-count">
              {Object.values(projectCounts).reduce((a, b) => a + b, 0)}
            </span>
          )}
        </div>

        {domains.map((domain) => (
          <div
            key={domain}
            className={`domain-item ${activeDomain === domain ? 'active' : ''}`}
            onClick={() => onSelect(domain)}
          >
            <div className="domain-icon">{DOMAIN_ICONS[domain] || '📁'}</div>
            <span className="domain-label">{domain}</span>
            {projectCounts && projectCounts[domain] && (
              <span className="domain-count">{projectCounts[domain]}</span>
            )}
          </div>
        ))}
      </div>

      <div className="sidebar-footer">
        Powered by Ollama · LangChain · ChromaDB
      </div>
    </aside>
  );
}
