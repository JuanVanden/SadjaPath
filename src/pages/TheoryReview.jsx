import { useState, useEffect } from 'react';
import TheoryCard from '../components/exercises/TheoryCard';

export default function TheoryReview({ onNavigate, lessonId }) {
  const [lesson, setLesson] = useState(null);
  const [currentTheory, setCurrentTheory] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadLesson = async () => {
      try {
        setLoading(true);
        console.log('📚 Cargando teoría de:', lessonId);
        
        let response;
        if (lessonId === 'swaras-1') {
          response = await import('../data/lessons/swaras/nivel-1.json');
        } else if (lessonId === 'swaras-2') {
          response = await import('../data/lessons/swaras/nivel-2.json');
        } else if (lessonId === 'swaras-3') {
          response = await import('../data/lessons/swaras/nivel-3.json');
        } else if (lessonId === 'swaras-4') {
          response = await import('../data/lessons/swaras/nivel-4.json');
        } else if (lessonId === 'swaras-5') {
          response = await import('../data/lessons/swaras/nivel-5.json');
        } else if (lessonId === 'swaras-6') {
          response = await import('../data/lessons/swaras/nivel-6.json');
        } else if (lessonId === 'swaras-7') {
          response = await import('../data/lessons/swaras/nivel-7.json');
        } else if (lessonId === 'swaras-8') {
          response = await import('../data/lessons/swaras/nivel-8.json');
        } else {
          throw new Error(`Lección no encontrada: ${lessonId}`);
        }
        
        setLesson(response.default);
        setCurrentTheory(0);
        console.log('✅ Teoría cargada:', response.default.title);
      } catch (error) {
        console.error('❌ Error cargando teoría:', error);
      } finally {
        setLoading(false);
      }
    };

    if (lessonId) {
      loadLesson();
    }
  }, [lessonId]);

  const handleNext = () => {
    const theoryExercises = lesson.exercises.filter(ex => ex.type === 'theory');
    
    if (currentTheory < theoryExercises.length - 1) {
      setCurrentTheory(prev => prev + 1);
    } else {
      onNavigate('lessons');
    }
  };

  if (loading) {
    return (
      <div style={{ maxWidth: '600px', margin: '0 auto', padding: '24px', textAlign: 'center' }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>⏳</div>
        <p>Cargando teoría...</p>
      </div>
    );
  }

  if (!lesson) {
    return (
      <div style={{ maxWidth: '600px', margin: '0 auto', padding: '24px', textAlign: 'center' }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>❌</div>
        <p>Teoría no encontrada</p>
        <button 
          onClick={() => onNavigate('lessons')}
          style={{ marginTop: '16px', padding: '12px 24px', fontSize: '16px', cursor: 'pointer' }}
        >
          Volver a Lecciones
        </button>
      </div>
    );
  }

  const theoryExercises = lesson.exercises.filter(ex => ex.type === 'theory');
  
  if (theoryExercises.length === 0) {
    return (
      <div style={{ maxWidth: '600px', margin: '0 auto', padding: '24px', textAlign: 'center' }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>📖</div>
        <h2 style={{ marginBottom: '16px' }}>Esta lección no tiene teoría</h2>
        <button 
          onClick={() => onNavigate('lessons')}
          style={{
            padding: '12px 24px',
            backgroundColor: '#8B4513',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontSize: '16px',
            fontWeight: '600',
            cursor: 'pointer'
          }}
        >
          Volver a Lecciones
        </button>
      </div>
    );
  }

  const exercise = theoryExercises[currentTheory];
  const progress = ((currentTheory + 1) / theoryExercises.length) * 100;
  
  // Manejar ambos formatos: con .data (niveles 1-3) y sin .data (niveles 4+)
  const exerciseData = exercise.data || exercise;
  console.log('📚 TheoryReview exercise:', exerciseData);

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', padding: '24px' }}>
      {/* Barra de progreso */}
      <div style={{ backgroundColor: '#e0e0e0', height: '8px', borderRadius: '4px', marginBottom: '24px' }}>
        <div style={{
          backgroundColor: '#4A90E2',
          height: '100%',
          width: `${progress}%`,
          borderRadius: '4px',
          transition: 'width 0.3s'
        }}></div>
      </div>

      {/* Info */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '16px',
        fontSize: '14px',
        color: '#666',
        fontWeight: '500'
      }}>
        <span>📖 Repaso de Teoría</span>
        <span style={{ fontWeight: '700', color: '#4A90E2' }}>
          {currentTheory + 1} de {theoryExercises.length}
        </span>
      </div>

      {/* Tarjeta de teoría */}
      <TheoryCard 
        key={currentTheory} 
        data={exerciseData} 
        onNext={handleNext}
      />

      {/* Botón volver */}
      <button
        onClick={() => onNavigate('lessons')}
        style={{
          marginTop: '16px',
          width: '100%',
          padding: '12px',
          backgroundColor: '#e0e0e0',
          color: '#666',
          border: 'none',
          borderRadius: '8px',
          fontSize: '16px',
          fontWeight: '600',
          cursor: 'pointer'
        }}
      >
        ← Volver a Lecciones
      </button>
    </div>
  );
}