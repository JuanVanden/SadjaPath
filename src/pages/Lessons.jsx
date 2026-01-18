import { useState, useEffect } from 'react';
import { isLessonCompleted, getLessonScore, isLessonUnlocked, skipToLesson } from '../utils/progressManager';

export default function Lessons({ onNavigate, onSelectLesson, onReviewTheory }) {
  const [lessonsIndex, setLessonsIndex] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    const loadLessonsIndex = async () => {
      try {
        const response = await import('../data/lessonsIndex.json');
        setLessonsIndex(response.default);
      } catch (error) {
        console.error('Error cargando índice de lecciones:', error);
      } finally {
        setLoading(false);
      }
    };

    loadLessonsIndex();
  }, []);

  const handleLessonClick = (lessonId, unlocked) => {
    console.log('🔘 Click en lección:', lessonId, 'Desbloqueada:', unlocked);
    if (unlocked) {
      onSelectLesson(lessonId);
    }
  };

  const handleSkipTo = (lessonId, categoryLessons) => {
    const confirmed = window.confirm(
      '¿Estás seguro de saltar a esta lección?\n\nEsto desbloqueará todas las lecciones anteriores sin completarlas.'
    );
    
    if (confirmed) {
      skipToLesson(lessonId, categoryLessons);
      setRefresh(prev => prev + 1);
    }
  };

  const handleReviewTheory = (lessonId, unlocked) => {
    if (unlocked) {
      console.log('📖 Repasar teoría:', lessonId);
      onReviewTheory(lessonId);
    }
  };

  if (loading || !lessonsIndex) {
    return (
      <div style={{ textAlign: 'center', padding: '48px' }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>⏳</div>
        <p>Cargando lecciones...</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '24px' }}>
      <h1 style={{ 
        fontSize: '36px', 
        marginBottom: '32px', 
        textAlign: 'center',
        fontWeight: '700',
        color: '#8B4513'
      }}>
        Lecciones
      </h1>

      {lessonsIndex.categories.map((category) => (
        <div key={category.id} style={{ marginBottom: '48px' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '16px'
          }}>
            <span style={{ fontSize: '32px' }}>{category.icon}</span>
            <div>
              <h2 style={{ fontSize: '24px', margin: 0, fontWeight: '600' }}>{category.name}</h2>
              <p style={{ color: '#666', fontSize: '14px', margin: '4px 0 0 0' }}>
                {category.description}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {category.lessons.map((lesson) => {
              const completed = isLessonCompleted(lesson.id);
              const scoreData = getLessonScore(lesson.id);
              const unlocked = isLessonUnlocked(lesson.id, category.lessons);

              return (
                <div key={lesson.id} style={{ display: 'flex', gap: '8px', alignItems: 'stretch' }}>
                  {/* Botón de teoría (librito) */}
                  {unlocked && (
                    <button
                      onClick={() => handleReviewTheory(lesson.id, unlocked)}
                      style={{
                        padding: '20px 16px',
                        backgroundColor: '#4A90E2',
                        color: 'white',
                        border: 'none',
                        borderRadius: '12px',
                        cursor: 'pointer',
                        fontSize: '24px',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                        transition: 'all 0.2s',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#357ABD';
                        e.currentTarget.style.transform = 'scale(1.05)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = '#4A90E2';
                        e.currentTarget.style.transform = 'scale(1)';
                      }}
                      title="Repasar solo la teoría"
                    >
                      📖
                    </button>
                  )}
                  
                  {/* Botón principal de la lección */}
                  <button
                    onClick={() => handleLessonClick(lesson.id, unlocked)}
                    disabled={!unlocked}
                    style={{
                      flex: 1,
                      padding: '20px',
                      backgroundColor: unlocked ? 'white' : '#f5f5f5',
                      border: `3px solid ${completed ? '#4CAF50' : unlocked ? '#8B4513' : '#e0e0e0'}`,
                      borderRadius: '12px',
                      cursor: unlocked ? 'pointer' : 'not-allowed',
                      textAlign: 'left',
                      transition: 'all 0.2s',
                      opacity: unlocked ? 1 : 0.5,
                      boxShadow: unlocked ? '0 2px 8px rgba(0,0,0,0.1)' : 'none'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px' }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                          <h3 style={{ margin: 0, fontSize: '20px', fontWeight: '600', color: '#333' }}>
                            {lesson.title}
                          </h3>
                          {completed && <span style={{ fontSize: '24px' }}>✅</span>}
                          {!unlocked && <span style={{ fontSize: '24px' }}>🔒</span>}
                        </div>
                        <p style={{ margin: 0, color: '#666', fontSize: '15px', fontWeight: '400' }}>
                          {lesson.description}
                        </p>
                        {scoreData && (
                          <div style={{ marginTop: '12px', fontSize: '14px', color: '#8B4513', fontWeight: '600' }}>
                            {scoreData.skipped ? (
                              '⏭️ Saltada'
                            ) : (
                              `📊 ${scoreData.percentage}% • ${scoreData.score} XP`
                            )}
                          </div>
                        )}
                      </div>
                      <div style={{
                        backgroundColor: unlocked ? '#8B4513' : '#999',
                        color: 'white',
                        padding: '8px 16px',
                        borderRadius: '20px',
                        fontSize: '14px',
                        fontWeight: '600',
                        minWidth: '80px',
                        textAlign: 'center'
                      }}>
                        Nivel {lesson.level}
                      </div>
                    </div>
                  </button>
                  
                  {/* Botón Saltar aquí */}
                  {!unlocked && (
                    <button
                      onClick={() => handleSkipTo(lesson.id, category.lessons)}
                      style={{
                        padding: '20px 16px',
                        backgroundColor: '#FFA726',
                        color: 'white',
                        border: 'none',
                        borderRadius: '12px',
                        cursor: 'pointer',
                        fontSize: '14px',
                        fontWeight: '600',
                        whiteSpace: 'nowrap',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                        transition: 'all 0.2s'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#FF9800';
                        e.currentTarget.style.transform = 'scale(1.05)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = '#FFA726';
                        e.currentTarget.style.transform = 'scale(1)';
                      }}
                      title="Desbloquear esta lección y todas las anteriores"
                    >
                      🦘 Saltar
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}