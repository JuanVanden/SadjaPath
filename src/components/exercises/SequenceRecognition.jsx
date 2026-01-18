import { useState, useEffect, useRef } from 'react';
import KeyboardSwara from '../KeyboardSwara';
import { playSwara, stopAllAudio, startSwara, stopSwara } from '../../utils/swaraGenerator';

export default function SequenceRecognition({ data, onAnswer }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [userSequence, setUserSequence] = useState([]);
  const [highlightKeys, setHighlightKeys] = useState([]);
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [canInput, setCanInput] = useState(false);
  const [pressedKey, setPressedKey] = useState(null);
  const [keyboardSustainingKey, setKeyboardSustainingKey] = useState(null);
  const cancelPlayback = useRef(false);

  // Mapeo del teclado: índice -> {nombre, octava}
  const keyboardMap = [
    { name: 'Pa', octave: -1 },   // 0: Pa grave
    { name: 'Dha', octave: -1 },  // 1: Dha grave
    { name: 'Ni', octave: -1 },   // 2: Ni grave
    { name: 'Sa', octave: 0 },    // 3: Sa medio
    { name: 'Re', octave: 0 },    // 4: Re medio
    { name: 'Ga', octave: 0 },    // 5: Ga medio
    { name: 'Ma', octave: 0 }     // 6: Ma medio
  ];

  // Reproducir secuencia al inicio y resetear estados
  useEffect(() => {
    // Detener cualquier audio anterior
    cancelPlayback.current = true;
    stopAllAudio();
    
    // Reset completo de estados cuando cambia el ejercicio
    setIsPlaying(false);
    setUserSequence([]);
    setHighlightKeys([]);
    setShowResult(false);
    setIsCorrect(false);
    setCanInput(false);
    
    // Pequeña pausa antes de reproducir la nueva secuencia
    const timer = setTimeout(() => {
      playSequence();
    }, 100);
    
    return () => {
      clearTimeout(timer);
      cancelPlayback.current = true;
      stopAllAudio();
    };
  }, [data]);

  // Listener de teclado con sustain
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!canInput || showResult || e.repeat) return; // e.repeat evita repeticiones
      
      const num = parseInt(e.key);
      if (num >= 1 && num <= 7) {
        const idx = num - 1;
        const swara = keyboardMap[idx];
        
        // Feedback visual
        setPressedKey(idx);
        setKeyboardSustainingKey(idx);
        
        // Iniciar sonido con sustain
        startSwara(swara.name, data.thaat || "Bilawal", swara.octave, `keyboard-${idx}`);
      }
    };

    const handleKeyUp = (e) => {
      const num = parseInt(e.key);
      if (num >= 1 && num <= 7) {
        const idx = num - 1;
        
        if (keyboardSustainingKey === idx) {
          const swara = keyboardMap[idx];
          setKeyboardSustainingKey(null);
          stopSwara(`keyboard-${idx}`);
          
          // Registrar la nota después de soltar
          handleKeyboardPress(swara.name, idx, swara.octave, true);
        }
        
        setPressedKey(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [canInput, showResult, userSequence, keyboardSustainingKey]);

  const playSequence = async () => {
    setIsPlaying(true);
    setCanInput(false);
    setUserSequence([]);
    setShowResult(false);
    cancelPlayback.current = false;

    for (let i = 0; i < data.sequence.length; i++) {
      // Verificar si se canceló
      if (cancelPlayback.current) {
        console.log('🛑 Secuencia cancelada');
        break;
      }
      
      const swaraIdx = data.sequence[i];
      const swara = keyboardMap[swaraIdx];
      
      setHighlightKeys([swaraIdx]);
      await playSwara(swara.name, 0.8, data.thaat || "Bilawal", swara.octave);
      
      if (cancelPlayback.current) break;
      await new Promise(resolve => setTimeout(resolve, 300));
      
      setHighlightKeys([]);
      
      if (cancelPlayback.current) break;
      await new Promise(resolve => setTimeout(resolve, 200));
    }

    setIsPlaying(false);
    setCanInput(true);
  };

  const handleKeyboardPress = async (swaraName, idx, octave, alreadyPlayed = false) => {
    if (!canInput || showResult) return;

    const newSequence = [...userSequence, idx];
    setUserSequence(newSequence);
    
    // Reproducir sonido solo si no fue reproducido con sustain
    if (!alreadyPlayed) {
      await playSwara(swaraName, 0.5, data.thaat || "Bilawal", octave);
    }

    // Verificar si completó la secuencia
    if (newSequence.length === data.sequence.length) {
      checkAnswer(newSequence);
    }
  };

  const checkAnswer = (sequence) => {
    setCanInput(false);
    
    const correct = JSON.stringify(sequence) === JSON.stringify(data.sequence);
    setIsCorrect(correct);
    setShowResult(true);

    setTimeout(() => {
      onAnswer(correct, data.explanation || (correct ? '¡Perfecto!' : 'Intenta de nuevo'));
    }, 1000);
  };

  const handleReplay = () => {
    playSequence();
  };

  return (
    <div>
      <h3 style={{ marginBottom: '16px', color: '#333', fontSize: '20px', textAlign: 'center' }}>
        {data.question || '🎵 Escucha y repite la secuencia'}
      </h3>

      {/* Indicador de estado */}
      <div style={{ 
        textAlign: 'center', 
        marginBottom: '16px',
        padding: '12px',
        backgroundColor: isPlaying ? '#e3f2fd' : canInput ? '#e8f5e9' : '#f5f5f5',
        borderRadius: '8px',
        fontSize: '16px',
        fontWeight: '500',
        color: '#333'
      }}>
        {isPlaying && '🔊 Escucha la secuencia...'}
        {canInput && !showResult && `🎹 Tu turno (${userSequence.length}/${data.sequence.length})`}
        {showResult && (isCorrect ? '✅ ¡Correcto!' : '❌ Incorrecto')}
      </div>

      {/* Teclado */}
      <KeyboardSwara
        onKeyPress={handleKeyboardPress}
        highlightKeys={isPlaying ? highlightKeys : []}
        disabled={!canInput || showResult}
        thaat={data.thaat || "Bilawal"}
        externalPressedKey={pressedKey}
      />

      {/* Botón de repetir */}
      <div style={{ textAlign: 'center', marginTop: '24px' }}>
        <button
          onClick={handleReplay}
          disabled={isPlaying}
          style={{
            padding: '12px 32px',
            fontSize: '16px',
            fontWeight: '500',
            backgroundColor: isPlaying ? '#ccc' : '#FF6B35',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: isPlaying ? 'not-allowed' : 'pointer',
            boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
            transition: 'all 0.2s'
          }}
          onMouseEnter={(e) => !isPlaying && (e.currentTarget.style.backgroundColor = '#ff5520')}
          onMouseLeave={(e) => !isPlaying && (e.currentTarget.style.backgroundColor = '#FF6B35')}
        >
          🔄 Volver a escuchar
        </button>
      </div>

      {/* Secuencia del usuario (debug visual) */}
      {userSequence.length > 0 && !showResult && (
        <div style={{ 
          marginTop: '16px', 
          textAlign: 'center',
          fontSize: '14px',
          color: '#666'
        }}>
          Tu secuencia: {userSequence.map(idx => keyboardMap[idx]?.name || '?').join(' - ')}
        </div>
      )}
    </div>
  );
}
