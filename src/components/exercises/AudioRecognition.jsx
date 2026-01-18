import { useState, useEffect } from 'react';
import AudioPlayer from '../AudioPlayer';
import { stopAllAudio } from '../../utils/swaraGenerator';

// Función para mezclar array (Fisher-Yates shuffle)
const shuffleArray = (array) => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

export default function AudioRecognition({ data, onAnswer }) {
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [shuffledOptions, setShuffledOptions] = useState([]);
  const [correctAnswerIndex, setCorrectAnswerIndex] = useState(null);

  // Randomizar opciones cuando cambia el ejercicio
  useEffect(() => {
    // Detener audio previo
    stopAllAudio();
    
    const correctOption = data.options[data.correctIndex];
    const shuffled = shuffleArray(data.options);
    const newCorrectIndex = shuffled.indexOf(correctOption);
    
    setShuffledOptions(shuffled);
    setCorrectAnswerIndex(newCorrectIndex);
    setSelectedAnswer(null);
    
    // Cleanup al desmontar
    return () => {
      stopAllAudio();
    };
  }, [data]);

  const handleSelect = (index) => {
    if (selectedAnswer !== null) return;
    
    setSelectedAnswer(index);
    const isCorrect = index === correctAnswerIndex;
    
    setTimeout(() => {
      onAnswer(isCorrect, data.explanation);
    }, 100);
  };

  return (
    <div>
      <h3 style={{ marginBottom: '16px', color: '#333', fontSize: '20px' }}>
        {data.question || '¿Qué swara escuchas?'}
      </h3>
      <AudioPlayer 
        swara={data.swara} 
        thaat={data.thaat || "Bilawal"} 
      />
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '24px' }}>
        {shuffledOptions.map((option, idx) => (
          <button
            key={idx}
            onClick={() => handleSelect(idx)}
            disabled={selectedAnswer !== null}
            onMouseEnter={(e) => {
              if (selectedAnswer === null) {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
                e.currentTarget.style.borderColor = '#FF6B35';
              }
            }}
            onMouseLeave={(e) => {
              if (selectedAnswer === null) {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.1)';
                e.currentTarget.style.borderColor = '#ddd';
              }
            }}
            style={{
              padding: '16px',
              fontSize: '18px',
              fontWeight: '500',
              color: '#333',
              borderRadius: '8px',
              border: selectedAnswer !== null
                ? (idx === correctAnswerIndex ? '3px solid #4CAF50' : selectedAnswer === idx ? '3px solid #f44336' : '2px solid #ddd')
                : '2px solid #ddd',
              backgroundColor: selectedAnswer !== null && idx === correctAnswerIndex ? '#e8f5e9' : '#ffffff',
              cursor: selectedAnswer !== null ? 'default' : 'pointer',
              transition: 'all 0.2s',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
            }}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}