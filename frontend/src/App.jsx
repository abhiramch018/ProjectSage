import React, { useState, useEffect } from 'react';
import DomainSelector from './components/DomainSelector';
import ChatPanel from './components/ChatPanel';

const API_BASE = 'http://localhost:8000';

export default function App() {
  const [domains, setDomains] = useState([]);
  const [activeDomain, setActiveDomain] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [projectCounts, setProjectCounts] = useState({});

  // Fetch domains on mount
  useEffect(() => {
    async function fetchDomains() {
      try {
        const res = await fetch(`${API_BASE}/domains`);
        const data = await res.json();
        setDomains(data.domains || []);
      } catch (err) {
        console.error('Failed to fetch domains:', err);
      }
    }

    async function fetchProjects() {
      try {
        const res = await fetch(`${API_BASE}/projects`);
        const data = await res.json();
        const counts = {};
        (data.projects || []).forEach((p) => {
          const d = p.domain || 'Unknown';
          counts[d] = (counts[d] || 0) + 1;
        });
        setProjectCounts(counts);
      } catch (err) {
        console.error('Failed to fetch projects:', err);
      }
    }

    fetchDomains();
    fetchProjects();
  }, []);

  const handleDomainSelect = (domain) => {
    setActiveDomain(domain);
    // Optionally auto-query when selecting a domain
    if (domain) {
      handleSend(`Show me trends and top projects in ${domain}`);
    }
  };

  const handleSend = async (text) => {
    if (isLoading) return;

    setMessages((prev) => [...prev, { role: 'user', text }]);
    setIsLoading(true);

    try {
      const res = await fetch(`${API_BASE}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: text,
          domain: activeDomain,
        }),
      });

      if (!res.ok) {
        throw new Error(`Server error: ${res.status}`);
      }

      const data = await res.json();

      setMessages((prev) => [
        ...prev,
        {
          role: 'ai',
          text: data.response || 'No response received.',
          projects: data.retrieved_projects || [],
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'ai',
          text: `⚠️ Error: ${err.message}. Make sure the backend is running at ${API_BASE}.`,
          projects: [],
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="app">
      <DomainSelector
        domains={domains}
        activeDomain={activeDomain}
        onSelect={handleDomainSelect}
        projectCounts={projectCounts}
      />
      <ChatPanel
        messages={messages}
        onSend={handleSend}
        isLoading={isLoading}
      />
    </div>
  );
}
