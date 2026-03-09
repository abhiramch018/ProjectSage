import React, { useRef, useEffect } from 'react';
import ProjectCard from './ProjectCard';

function parseMarkdown(text) {
    // Basic markdown: headings, bold, lists, code
    let html = text
        .replace(/^## (.+)$/gm, '<h2>$1</h2>')
        .replace(/^### (.+)$/gm, '<h3>$1</h3>')
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/`([^`]+)`/g, '<code>$1</code>')
        .replace(/^- (.+)$/gm, '<li>$1</li>')
        .replace(/^(\d+)\. (.+)$/gm, '<li>$2</li>');

    // Wrap consecutive <li> in <ul>
    html = html.replace(/((<li>.*<\/li>\n?)+)/g, '<ul>$1</ul>');

    // Paragraphs
    html = html
        .split('\n\n')
        .map((block) => {
            if (
                block.startsWith('<h') ||
                block.startsWith('<ul') ||
                block.startsWith('<li')
            ) {
                return block;
            }
            return `<p>${block}</p>`;
        })
        .join('');

    return html;
}

const SUGGESTIONS = [
    'Suggest AI/ML project ideas with high win scores',
    'I want to build a cybersecurity tool. What worked before?',
    'Show me IoT project trends and innovations',
    'Compare blockchain projects from past years',
    'What are common mistakes in web development projects?',
];

export default function ChatPanel({ messages, onSend, isLoading }) {
    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isLoading]);

    const handleSubmit = (e) => {
        e.preventDefault();
        const val = inputRef.current.value.trim();
        if (!val || isLoading) return;
        onSend(val);
        inputRef.current.value = '';
    };

    const handleSuggestion = (text) => {
        if (isLoading) return;
        onSend(text);
    };

    return (
        <div className="main-content">
            {/* Header */}
            <div className="chat-header">
                <div className="chat-header-left">
                    <h2>💬 Project Advisor</h2>
                </div>
                <div className="chat-header-tag">RAG Online</div>
            </div>

            {/* Messages / Welcome */}
            {messages.length === 0 && !isLoading ? (
                <div className="welcome-container">
                    <div className="welcome-icon">🎓</div>
                    <h2>Academic Project Intelligence</h2>
                    <p>
                        Ask me about senior project ideas, compare methodologies,
                        discover common mistakes, or get strategic improvement advice —
                        all powered by real past project data.
                    </p>
                    <div className="suggestion-chips">
                        {SUGGESTIONS.map((s, i) => (
                            <button
                                key={i}
                                className="suggestion-chip"
                                onClick={() => handleSuggestion(s)}
                            >
                                {s}
                            </button>
                        ))}
                    </div>
                </div>
            ) : (
                <div className="chat-messages">
                    {messages.map((msg, idx) => (
                        <div key={idx} className={`message ${msg.role}`}>
                            <div className="message-avatar">
                                {msg.role === 'ai' ? '🤖' : '👤'}
                            </div>
                            <div>
                                <div
                                    className="message-content"
                                    dangerouslySetInnerHTML={{
                                        __html: msg.role === 'ai' ? parseMarkdown(msg.text) : msg.text,
                                    }}
                                />
                                {msg.projects && msg.projects.length > 0 && (
                                    <div className="retrieved-projects">
                                        {msg.projects.map((proj, pidx) => (
                                            <ProjectCard key={pidx} project={proj} />
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}

                    {isLoading && (
                        <div className="message ai">
                            <div className="message-avatar">🤖</div>
                            <div className="message-content">
                                <div className="typing-indicator">
                                    <span></span>
                                    <span></span>
                                    <span></span>
                                </div>
                            </div>
                        </div>
                    )}

                    <div ref={messagesEndRef} />
                </div>
            )}

            {/* Input */}
            <div className="chat-input-container">
                <form className="chat-input-wrapper" onSubmit={handleSubmit}>
                    <input
                        ref={inputRef}
                        className="chat-input"
                        type="text"
                        placeholder="Ask about project ideas, compare methodologies, or explore domains..."
                        disabled={isLoading}
                    />
                    <button type="submit" className="send-btn" disabled={isLoading}>
                        ➤
                    </button>
                </form>
            </div>
        </div>
    );
}
