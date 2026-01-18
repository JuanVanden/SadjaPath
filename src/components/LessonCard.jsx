import React from 'react';

export default function LessonCard({ lesson, onSelect }) {
  const cardStyle = {
    backgroundColor: 'white',
    padding: '24px',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    cursor: lesson.locked ? 'not-allowed' : 'pointer',
    opacity: lesson.locked ? 0.6 : 1,
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    transition: 'transform 0.2s, box-shadow 0.2s',
    border: '2px solid transparent'
  };

  return (
    <div 
      onClick={onSelect}
      style={cardStyle}
      onMouseEnter={(e) => {
        if (!lesson.locked) {
          e.currentTarget.style.transform = 'translateY(-2px)';
          e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
          e.currentTarget.style.borderColor = '#FF6B35';
        }
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.1)';
        e.currentTarget.style.borderColor = 'transparent';
      }}
    >
      <div style={{ fontSize: '48px' }}>
        {lesson.locked ? '🔒' : lesson.icon}
      </div>
      <div style={{ flex: 1 }}>
        <h3 style={{ margin: '0 0 8px 0', color: '#333' }}>{lesson.title}</h3>
        <p style={{ margin: 0, color: '#666' }}>{lesson.description}</p>
        {lesson.progress > 0 && (
          <div style={{ marginTop: '8px', backgroundColor: '#e0e0e0', height: '6px', borderRadius: '3px', overflow: 'hidden' }}>
            <div style={{ backgroundColor: '#4CAF50', height: '100%', width: `${lesson.progress}%` }}></div>
          </div>
        )}
      </div>
      {!lesson.locked && (
        <button style={{ 
          backgroundColor: '#FF6B35', 
          color: 'white', 
          border: 'none', 
          padding: '12px 24px', 
          borderRadius: '8px', 
          fontWeight: 'bold',
          cursor: 'pointer'
        }}>
          Empezar
        </button>
      )}
    </div>
  );
}