import { useState, useEffect, useRef } from 'react';
import { playSwara, stopAllAudio } from '../../utils/swaraGenerator';

export default function TheoryCard({ data, onNext }) {
  const [isPlayingSequence, setIsPlayingSequence] = useState(false);
  const cancelPlayback = useRef(false);
  
  console.log('🎴 TheoryCard data:', data);
  
  // Detener audio al desmontar el componente
  useEffect(() => {
    return () => {
      console.log('🔇 Desmontando TheoryCard, deteniendo audio...');
      cancelPlayback.current = true;
      stopAllAudio();
    };
  }, []);
  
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

  // Validación de data
  if (!data) {
    return (
      <div style={{ padding: '32px', textAlign: 'center', color: '#999' }}>
        Error: No hay datos para mostrar
      </div>
    );
  }
  
  if (!data.content) {
    return (
      <div style={{ padding: '32px', textAlign: 'center', color: '#999' }}>
        Error: No hay contenido para mostrar
        <pre style={{ fontSize: '12px', textAlign: 'left', marginTop: '16px' }}>
          {JSON.stringify(data, null, 2)}
        </pre>
      </div>
    );
  }

  const handlePlaySequence = async () => {
    const sequence = data.sequence || data.audioSequence;
    
    if (sequence && !isPlayingSequence) {
      setIsPlayingSequence(true);
      cancelPlayback.current = false;
      
      try {
        const tempo = 100; // ms entre notas
        
        for (let i = 0; i < sequence.length; i++) {
          // Verificar si se canceló
          if (cancelPlayback.current) {
            console.log('🛑 Reproducción cancelada');
            break;
          }
          
          const idx = typeof sequence[i] === 'number' ? sequence[i] : parseInt(sequence[i]);
          const swara = keyboardMap[idx];
          
          if (swara) {
            await playSwara(swara.name, 60/100, data.thaat || "Bilawal", swara.octave);
            
            // Verificar antes del delay también
            if (cancelPlayback.current) {
              console.log('🛑 Reproducción cancelada');
              break;
            }
            
            await new Promise(resolve => setTimeout(resolve, tempo));
          }
        }
      } catch (error) {
        console.error('Error reproduciendo secuencia:', error);
      } finally {
        setIsPlayingSequence(false);
      }
    }
  };

  return (
    <div style={{
      backgroundColor: 'white',
      padding: '32px',
      borderRadius: '12px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
    }}>
      {/* Título */}
      {data.title && (
        <h2 style={{
          color: '#FF6B35',
          fontSize: '24px',
          fontWeight: 'bold',
          marginBottom: '16px',
          textAlign: 'center'
        }}>
          {data.title}
        </h2>
      )}

      {/* Contenido */}
      <div style={{
        fontSize: '18px',
        lineHeight: '1.8',
        color: '#333',
        marginBottom: '24px'
      }}>
        {Array.isArray(data.content) ? (
          data.content.map((paragraph, idx) => (
            <p key={idx} style={{ marginBottom: '16px' }}>
              {paragraph}
            </p>
          ))
        ) : (
          <p>{data.content}</p>
        )}
      </div>

      {/* Secuencia de audio (opcional) */}
      {(data.sequence || data.audioSequence) && (
        <div style={{
          backgroundColor: '#f0f0f0',
          padding: '24px',
          borderRadius: '8px',
          textAlign: 'center',
          marginBottom: '24px'
        }}>
          <p style={{ 
            fontSize: '24px', 
            fontWeight: 'bold', 
            color: '#FF6B35',
            marginBottom: '12px',
            letterSpacing: '4px'
          }}>
            {(() => {
              const sequence = data.sequence || data.audioSequence;
              return typeof sequence[0] === 'number'
                ? sequence.map(idx => keyboardMap[idx]?.name || '?').join(' - ')
                : sequence.join(' - ');
            })()}
          </p>
          <button
            onClick={handlePlaySequence}
            disabled={isPlayingSequence}
            style={{
              fontSize: '48px',
              background: 'none',
              border: 'none',
              cursor: isPlayingSequence ? 'wait' : 'pointer',
              opacity: isPlayingSequence ? 0.6 : 1,
              transition: 'transform 0.2s'
            }}
            onMouseEnter={(e) => !isPlayingSequence && (e.currentTarget.style.transform = 'scale(1.1)')}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
          >
            {isPlayingSequence ? '🔊' : '▶️'}
          </button>
          <p style={{ color: '#666', fontSize: '14px', marginTop: '8px' }}>
            {isPlayingSequence ? 'Reproduciendo secuencia...' : 'Haz clic para escuchar la escala'}
          </p>
        </div>
      )}

      {/* Ejemplo destacado (opcional) */}
      {data.highlight && (
        <div style={{
          backgroundColor: '#FFF4E6',
          border: '2px solid #FF6B35',
          padding: '16px',
          borderRadius: '8px',
          marginBottom: '24px'
        }}>
          <p style={{
            fontSize: '16px',
            color: '#333',
            fontStyle: 'italic',
            margin: 0
          }}>
            💡 {data.highlight}
          </p>
        </div>
      )}

      {/* Botones */}
      <div style={{ 
        display: 'flex', 
        gap: '12px', 
        justifyContent: 'center',
        marginTop: '24px'
      }}>
        {/* Botón Saltar - siempre disponible por defecto a menos que explícitamente se diga skippable: false */}
        {(data.skippable !== false) && (
          <button
            onClick={() => onNext(true)}
            style={{
              padding: '12px 24px',
              backgroundColor: '#e0e0e0',
              color: '#666',
              border: 'none',
              borderRadius: '8px',
              fontSize: '16px',
              cursor: 'pointer',
              fontWeight: '500'
            }}
          >
            Saltar →
          </button>
        )}
        <button
          onClick={() => onNext(false)}
          style={{
            padding: '12px 32px',
            backgroundColor: '#FF6B35',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontSize: '16px',
            fontWeight: 'bold',
            cursor: 'pointer'
          }}
        >
          Continuar →
        </button>
      </div>
    </div>
  );
}