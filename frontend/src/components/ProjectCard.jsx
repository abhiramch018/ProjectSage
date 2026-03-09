import React, { useState } from 'react';

export default function ProjectCard({ project }) {
    const [collapsed, setCollapsed] = useState(false);
    const techTags = project.tech_stack
        ? project.tech_stack.split(', ').filter(Boolean)
        : [];

    const stars = '★'.repeat(project.win_score || 0) + '☆'.repeat(5 - (project.win_score || 0));

    // Split methodology into bullet points by splitting on sentences
    const methodPoints = project.methodology
        ? project.methodology.split(/\.\s+/).filter(s => s.length > 5).map(s => s.replace(/\.$/, ''))
        : [];

    const mistakePoints = project.common_mistakes
        ? project.common_mistakes.split(/\.\s+/).filter(s => s.length > 5).map(s => s.replace(/\.$/, ''))
        : [];

    const improvePoints = project.improvement_scope
        ? project.improvement_scope.split(/[,.]/).filter(s => s.trim().length > 5).map(s => s.trim())
        : [];

    const strengthPoints = project.strengths
        ? project.strengths.split(/\.\s+/).filter(s => s.length > 5).map(s => s.replace(/\.$/, ''))
        : [];

    return (
        <div className="project-card expanded">
            {/* Header */}
            <div className="project-card-header">
                <span className="project-card-title">{project.title}</span>
                <div className="project-card-badges">
                    <span className="badge badge-win" title="Win Score">{stars}</span>
                    <span className={`badge badge-effort-${project.effort_level}`}>{project.effort_level}</span>
                </div>
            </div>

            <div className="project-card-meta">
                <span>📂 {project.domain}</span>
                <span>📅 {project.year}</span>
                <span
                    className="expand-hint"
                    onClick={(e) => { e.stopPropagation(); setCollapsed(!collapsed); }}
                >
                    {collapsed ? '▼ Show Details' : '▲ Hide Details'}
                </span>
            </div>

            {/* Tech Stack */}
            {techTags.length > 0 && (
                <div className="project-card-tags">
                    {techTags.map((tag, idx) => (
                        <span className="tech-tag" key={idx}>{tag}</span>
                    ))}
                </div>
            )}

            {/* Full Details — shown by default */}
            {!collapsed && (
                <div className="project-card-details">
                    {/* Problem Statement */}
                    {project.problem_statement && (
                        <div className="detail-section">
                            <h4>🎯 Problem Statement</h4>
                            <p>{project.problem_statement}</p>
                        </div>
                    )}

                    {/* Ideas / Methodology */}
                    {methodPoints.length > 0 && (
                        <div className="detail-section">
                            <h4>💡 Ideas & Approach Used</h4>
                            <ul>
                                {methodPoints.map((point, idx) => (
                                    <li key={idx}>{point}</li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {/* Results */}
                    {project.results && (
                        <div className="detail-section">
                            <h4>📈 Output & Results</h4>
                            <p>{project.results}</p>
                        </div>
                    )}

                    {/* Strengths */}
                    {strengthPoints.length > 0 && (
                        <div className="detail-section">
                            <h4>✅ Key Points to Consider (Strengths)</h4>
                            <ul>
                                {strengthPoints.map((point, idx) => (
                                    <li key={idx}>{point}</li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {/* Common Mistakes */}
                    {mistakePoints.length > 0 && (
                        <div className="detail-section">
                            <h4>⚠️ Key Points to Remember (Common Mistakes)</h4>
                            <ul>
                                {mistakePoints.map((point, idx) => (
                                    <li key={idx}>{point}</li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {/* Improvement Scope */}
                    {improvePoints.length > 0 && (
                        <div className="detail-section">
                            <h4>🚀 How to Improve This Project</h4>
                            <ul>
                                {improvePoints.map((point, idx) => (
                                    <li key={idx}>{point}</li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
