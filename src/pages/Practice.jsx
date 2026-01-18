import { useState, useEffect } from 'react';
import AudioRecognition from '../components/exercises/AudioRecognition';
import MultipleChoice from '../components/exercises/MultipleChoice';
import TheoryCard from '../components/exercises/TheoryCard';
import SequenceRecognition from '../components/exercises/SequenceRecognition';
import { completeLesson } from '../utils/progressManager';
import { stopAllAudio } from '../utils/swaraGenerator';

const exerciseComponents = {
  'audio_recognition': AudioRecognition,
  'multiple_choice': MultipleChoice,
  'theory': TheoryCard,
  'sequence_recognition': SequenceRecognition
};

export default function Practice({ onNavigate, addXP, lessonId }) {
  const [currentExercise, setCurrentExercise] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [explanation, setExplanation] = useState('');
  const [lesson, setLesson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [localScore, setLocalScore] = useState(0);
  const [showCompletion, setShowCompletion] = useState(false);
  const [completionData, setCompletionData] = useState(null);

  useEffect(() => {
    const loadLesson = async () => {
      try {
        setLoading(true);
        console.log('📚 Cargando lección:', lessonId);
        
        // Cargar dinámicamente según lessonId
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
        setLocalScore(0);
        setCurrentExercise(0);
        setShowResult(false);
        setShowCompletion(false);
        console.log('✅ Lección cargada:', response.default.title);
      } catch (error) {
        console.error('❌ Error cargando lección:', error);
      } finally {
        setLoading(false);
      }
    };

    if (lessonId) {
      loadLesson();
    }
  }, [lessonId]);

  const handleAnswer = (correct, exp) => {
    setIsCorrect(correct);
    setExplanation(exp || '');
    
    setTimeout(() => {
      setShowResult(true);
    }, 100);
    
    if (correct) {
      const points = 10;
      setLocalScore(prev => prev + points);
      addXP(points);
    }
  };

  const handleTheoryNext = (skipped) => {
    stopAllAudio();
    if (currentExercise < lesson.exercises.length - 1) {
      setCurrentExercise(prev => prev + 1);
    } else {
      handleLessonComplete();
    }
  };

  const handleNext = () => {
    stopAllAudio();
    setShowResult(false);
    setExplanation('');
    if (currentExercise < lesson.exercises.length - 1) {
      setCurrentExercise(prev => prev + 1);
    } else {
      handleLessonComplete();
    }
  };

  const handleLessonComplete = () => {
    const totalExercises = lesson.exercises.filter(
      ex => ex.type === 'audio_recognition' || ex.type === 'multiple_choice' || ex.type === 'sequence_recognition'
    ).length;
    
    const result = completeLesson(lesson.id, localScore, totalExercises);
    setCompletionData(result);
    setShowCompletion(true);
  };

  const handleRetry = () => {
    setCurrentExercise(0);
    setLocalScore(0);
    setShowCompletion(false);
    setShowResult(false);
  };

  if (loading) {
    return (
      <div style={{ maxWidth: '600px', margin: '0 auto', padding: '24px', textAlign: 'center' }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>⏳</div>
        <p>Cargando lección...</p>
      </div>
    );
  }

  if (!lesson) {
    return (
      <div style={{ maxWidth: '600px', margin: '0 auto', padding: '24px', textAlign: 'center' }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>❌</div>
        <p>Lección no encontrada</p>
        <button 
          onClick={() => onNavigate('lessons')}
          style={{ marginTop: '16px', padding: '12px 24px', fontSize: '16px', cursor: 'pointer' }}
        >
          Volver a Lecciones
        </button>
      </div>
    );
  }

  if (showCompletion) {
    const { passed, percentage, score } = completionData;
    
    return (
      <div style={{ 
        maxWidth: '600px', 
        margin: '0 auto', 
        padding: '24px',
        textAlign: 'center'
      }}>
        <div style={{
          backgroundColor: 'white',
          padding: '48px 32px',
          borderRadius: '16px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
        }}>
          <div style={{ fontSize: '80px', marginBottom: '24px' }}>
            {passed ? '🎉' : '💪'}
          </div>
          
          <h2 style={{ 
            fontSize: '32px', 
            color: passed ? '#4CAF50' : '#FF6B35',
            marginBottom: '16px',
            fontWeight: '700'
          }}>
            {passed ? '¡Lección Completada!' : '¡Sigue Practicando!'}
          </h2>
          
          <div style={{ 
            fontSize: '48px', 
            fontWeight: 'bold',
            color: passed ? '#4CAF50' : '#FF6B35',
            marginBottom: '16px'
          }}>
            {percentage}%
          </div>
          
          <p style={{ fontSize: '18px', color: '#666', marginBottom: '32px' }}>
            {passed 
              ? `¡Excelente trabajo! Obtuviste ${score} puntos.`
              : `Obtuviste ${score} puntos. Necesitas 70% para pasar.`
            }
          </p>
          
          {!passed && (
            <p style={{ 
              fontSize: '16px', 
              color: '#999', 
              marginBottom: '32px',
              fontStyle: 'italic'
            }}>
              💡 Repasa la teoría y vuelve a intentarlo. ¡Tú puedes!
            </p>
          )}
          
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
            {!passed && (
              <button
                onClick={handleRetry}
                style={{
                  padding: '16px 32px',
                  backgroundColor: '#FF6B35',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '18px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                Reintentar
              </button>
            )}
            <button
              onClick={() => onNavigate('lessons')}
              style={{
                padding: '16px 32px',
                backgroundColor: passed ? '#4CAF50' : '#e0e0e0',
                color: passed ? 'white' : '#666',
                border: 'none',
                borderRadius: '8px',
                fontSize: '18px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              {passed ? 'Continuar →' : 'Volver a Lecciones'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const exercises = lesson.exercises;
  const exercise = exercises[currentExercise];
  const progress = ((currentExercise + 1) / exercises.length) * 100;
  const isTheory = exercise.type === 'theory';
  
  const ExerciseComponent = exerciseComponents[exercise.type];

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', padding: '24px' }}>
      {/* Barra de progreso */}
      <div style={{ backgroundColor: '#e0e0e0', height: '8px', borderRadius: '4px', marginBottom: '24px' }}>
        <div style={{
          backgroundColor: '#8B4513',
          height: '100%',
          width: `${progress}%`,
          borderRadius: '4px',
          transition: 'width 0.3s'
        }}></div>
      </div>

      {/* Botón volver + Info */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '16px',
        gap: '12px'
      }}>
        {/* Botón volver */}
        <button
          onClick={() => {
            const confirmed = window.confirm('¿Seguro que querés salir? Perderás el progreso de esta sesión.');
            if (confirmed) {
              onNavigate('lessons');
            }
          }}
          style={{
            padding: '8px 16px',
            backgroundColor: '#e0e0e0',
            color: '#666',
            border: 'none',
            borderRadius: '8px',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.2s'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#d0d0d0';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#e0e0e0';
          }}
        >
          ← Salir
        </button>

        {/* Info de ejercicio */}
        <div style={{
          flex: 1,
          textAlign: 'center',
          fontSize: '14px',
          color: '#666',
          fontWeight: '500'
        }}>
          {isTheory ? '📖 Teoría' : `Ejercicio ${currentExercise + 1} de ${exercises.length}`}
        </div>

        {/* XP actual */}
        <div style={{ 
          fontWeight: '700', 
          color: '#8B4513',
          fontSize: '14px',
          minWidth: '80px',
          textAlign: 'right'
        }}>
          {localScore} XP
        </div>
      </div>

      {ExerciseComponent ? (
        isTheory ? (
          <ExerciseComponent 
            key={currentExercise} 
            data={exercise} 
            onNext={handleTheoryNext}
          />
        ) : (
          <div style={{ 
            backgroundColor: 'white', 
            padding: '24px', 
            borderRadius: '12px', 
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            marginBottom: '16px'
          }}>
            <ExerciseComponent 
              key={currentExercise} 
              data={exercise} 
              onAnswer={handleAnswer} 
            />
          </div>
        )
      ) : (
        <p>Tipo de ejercicio no soportado: {exercise.type}</p>
      )}

      {showResult && !isTheory && (
        <div style={{
          padding: '20px',
          borderRadius: '12px',
          backgroundColor: isCorrect ? '#e8f5e9' : '#ffebee',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '8px' }}>
            {isCorrect ? '✅' : '❌'}
          </div>
          <p style={{ 
            fontSize: '18px', 
            fontWeight: '600', 
            color: isCorrect ? '#4CAF50' : '#f44336', 
            marginBottom: '8px' 
          }}>
            {isCorrect ? '¡Correcto! +10 XP' : 'Incorrecto. Sigue practicando'}
          </p>
          {explanation && (
            <p style={{ fontSize: '14px', color: '#666', marginTop: '12px' }}>
              💡 {explanation}
            </p>
          )}
          <button
            onClick={handleNext}
            style={{
              marginTop: '16px',
              backgroundColor: '#8B4513',
              color: 'white',
              border: 'none',
              padding: '12px 32px',
              borderRadius: '8px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            {currentExercise < exercises.length - 1 ? 'Siguiente →' : 'Ver Resultado'}
          </button>
        </div>
      )}
    </div>
  );
}