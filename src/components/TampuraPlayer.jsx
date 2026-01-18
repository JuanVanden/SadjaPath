import { useState, useRef, useEffect } from 'react';

export default function TampuraPlayer({ onNavigate }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.2);
  const [currentShruti, setCurrentShruti] = useState(2); // Índice 0-6, default = D (Sa)
  const [isMinimized, setIsMinimized] = useState(false);
  const audioRef = useRef(null);
  
  // Estados del metrónomo
  const [metronomeOn, setMetronomeOn] = useState(false);
  const [metronomeVolume, setMetronomeVolume] = useState(0.3);
  const [bpm, setBpm] = useState(80);
  const [currentBeat, setCurrentBeat] = useState(0);
  const metronomeInterval = useRef(null);
  const audioContext = useRef(null);

  // Lista de shrutis disponibles
  const shrutis = [
    { name: 'C', file: 'Sruthi_1C.mp3', label: 'C' },
    { name: 'D♭', file: 'Sruthi_2D.mp3', label: 'D♭' },
    { name: 'D', file: 'Sruthi_2Dsh.mp3', label: 'D (Sa)' },
    { name: 'E', file: 'Sruthi_3E.mp3', label: 'E' },
    { name: 'F', file: 'Sruthi_4F.mp3', label: 'F' },
    { name: 'A', file: 'Sruthi_6Alow.mp3', label: 'A' },
    { name: 'B♭', file: 'Sruthi_7Blow.mp3', label: 'B♭' }
  ];

  // Cambiar el audio cuando cambia el shruti
  useEffect(() => {
    if (audioRef.current) {
      const wasPlaying = isPlaying;
      audioRef.current.src = `/audio/shruthi/${shrutis[currentShruti].file}`;
      audioRef.current.volume = volume;
      audioRef.current.loop = true;
      
      if (wasPlaying) {
        audioRef.current.play().catch(console.error);
      }
    }
  }, [currentShruti]);

  // Iniciar automáticamente al montar o con primer click
  useEffect(() => {
    const startAudio = () => {
      if (audioRef.current && !isPlaying) {
        audioRef.current.play()
          .then(() => {
            setIsPlaying(true);
            console.log('Tampura iniciado');
          })
          .catch(err => {
            console.log('Error al iniciar tampura:', err);
          });
      }
    };

    // Intentar iniciar inmediatamente
    const timer = setTimeout(startAudio, 800);
    
    // Si falla, iniciar con el primer click del usuario
    const handleFirstInteraction = () => {
      startAudio();
      document.removeEventListener('click', handleFirstInteraction);
      document.removeEventListener('touchstart', handleFirstInteraction);
    };
    
    document.addEventListener('click', handleFirstInteraction);
    document.addEventListener('touchstart', handleFirstInteraction);
    
    return () => {
      clearTimeout(timer);
      document.removeEventListener('click', handleFirstInteraction);
      document.removeEventListener('touchstart', handleFirstInteraction);
    };
  }, []);

  // Actualizar volumen
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  const togglePlay = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(err => {
        console.error('Error reproduciendo tampura:', err);
      });
    }
    setIsPlaying(!isPlaying);
  };

  const changeShruti = (direction) => {
    setCurrentShruti(prev => {
      if (direction === 'prev') {
        return prev > 0 ? prev - 1 : shrutis.length - 1;
      } else {
        return prev < shrutis.length - 1 ? prev + 1 : 0;
      }
    });
  };

  // Funciones del metrónomo
  const playMetronomeClick = () => {
    if (!audioContext.current) {
      audioContext.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    
    const ctx = audioContext.current;
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    // Todos los beats con el mismo sonido
    oscillator.frequency.value = 800;
    gainNode.gain.value = metronomeVolume;
    
    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + 0.05);
    
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.05);
  };

  const toggleMetronome = () => {
    if (!metronomeOn) {
      setMetronomeOn(true);
      setCurrentBeat(0);
      playMetronomeClick();
      
      const interval = 60000 / bpm;
      metronomeInterval.current = setInterval(() => {
        setCurrentBeat(prev => {
          const next = (prev + 1) % 4;
          return next;
        });
        playMetronomeClick();
      }, interval);
    } else {
      setMetronomeOn(false);
      if (metronomeInterval.current) {
        clearInterval(metronomeInterval.current);
        metronomeInterval.current = null;
      }
      setCurrentBeat(0);
    }
  };

  // Actualizar intervalo cuando cambia BPM
  useEffect(() => {
    if (metronomeOn && metronomeInterval.current) {
      clearInterval(metronomeInterval.current);
      const interval = 60000 / bpm;
      metronomeInterval.current = setInterval(() => {
        setCurrentBeat(prev => {
          const next = (prev + 1) % 4;
          return next;
        });
        playMetronomeClick();
      }, interval);
    }
  }, [bpm]);

  // Limpiar metrónomo al desmontar
  useEffect(() => {
    return () => {
      if (metronomeInterval.current) {
        clearInterval(metronomeInterval.current);
      }
    };
  }, []);

  return (
    <div style={{
      position: 'fixed',
      bottom: '24px',
      left: '24px',
      zIndex: 1000,
      backgroundColor: 'rgba(139, 69, 19, 0.95)',
      backdropFilter: 'blur(10px)',
      padding: isMinimized ? '8px 12px' : '12px 16px',
      borderRadius: '16px',
      border: '2px solid rgba(255,255,255,0.3)',
      boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
      display: 'flex',
      flexDirection: 'column',
      gap: isMinimized ? '0' : '8px',
      minWidth: isMinimized ? 'auto' : '280px',
      transition: 'all 0.3s ease'
    }}>
      {/* Hidden audio element */}
      <audio 
        ref={audioRef}
        src={`/audio/shruthi/${shrutis[currentShruti].file}`}
        loop
      />

      {/* Header con minimizar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '12px'
      }}>
        {/* Label */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <span style={{
            fontSize: '13px',
            color: 'rgba(255,255,255,0.95)',
            fontWeight: '600',
            letterSpacing: '0.5px'
          }}>
            🛠️ Herramientas
          </span>
        </div>

        {/* Botón minimizar */}
        <button
          onClick={() => setIsMinimized(!isMinimized)}
          style={{
            background: 'none',
            border: 'none',
            color: 'rgba(255,255,255,0.7)',
            cursor: 'pointer',
            fontSize: '16px',
            padding: '4px',
            transition: 'color 0.2s'
          }}
          onMouseEnter={(e) => e.currentTarget.style.color = 'white'}
          onMouseLeave={(e) => e.currentTarget.style.color = 'rgba(255,255,255,0.7)'}
          title={isMinimized ? 'Expandir' : 'Minimizar'}
        >
          {isMinimized ? '▲' : '▼'}
        </button>
      </div>

      {/* Controles - solo cuando no está minimizado */}
      {!isMinimized && (
        <>
          {/* TAMPURA */}
          <div style={{
            padding: '12px',
            backgroundColor: 'rgba(0,0,0,0.2)',
            borderRadius: '8px'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '10px'
            }}>
              <span style={{
                fontSize: '12px',
                color: 'rgba(255,255,255,0.9)',
                fontWeight: '600'
              }}>
                🎵 Tampura
              </span>
              
              {/* Play/Pause Tampura */}
              <button
                onClick={togglePlay}
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  border: '2px solid rgba(255,255,255,0.6)',
                  backgroundColor: isPlaying ? 'rgba(76,175,80,0.4)' : 'rgba(255,255,255,0.2)',
                  color: 'white',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '12px',
                  transition: 'all 0.2s',
                  fontWeight: 'bold'
                }}
                title={isPlaying ? 'Pausar' : 'Reproducir'}
              >
                {isPlaying ? '⏸' : '▶'}
              </button>
            </div>
            
            {/* Selector de Shruti */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '10px'
            }}>
              <span style={{
                fontSize: '10px',
                color: 'rgba(255,255,255,0.7)',
                minWidth: '40px'
              }}>
                Shruti:
              </span>
              
              {/* Shruti anterior */}
              <button
                onClick={() => changeShruti('prev')}
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  border: '1.5px solid rgba(255,255,255,0.5)',
                  backgroundColor: 'rgba(255,255,255,0.15)',
                  color: 'white',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '14px',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.3)'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.15)'}
                title="Shruti más grave"
              >
                ◀
              </button>

              {/* Shruti actual */}
              <div style={{
                flex: 1,
                textAlign: 'center',
                fontSize: '15px',
                fontWeight: 'bold',
                color: 'white',
                textShadow: '1px 1px 2px rgba(0,0,0,0.5)',
                minWidth: '55px'
              }}>
                {shrutis[currentShruti].label}
              </div>

              {/* Shruti siguiente */}
              <button
                onClick={() => changeShruti('next')}
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  border: '1.5px solid rgba(255,255,255,0.5)',
                  backgroundColor: 'rgba(255,255,255,0.15)',
                  color: 'white',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '14px',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.3)'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.15)'}
                title="Shruti más agudo"
              >
                ▶
              </button>
            </div>

            {/* Volume control Tampura */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <span style={{ 
                fontSize: '16px', 
                color: 'rgba(255,255,255,0.8)',
                minWidth: '24px'
              }}>
                {volume === 0 ? '🔇' : volume < 0.3 ? '🔈' : volume < 0.7 ? '🔉' : '🔊'}
              </span>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={volume}
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                style={{
                  flex: 1,
                  cursor: 'pointer',
                  accentColor: '#FFD700',
                  height: '6px'
                }}
                title={`Volumen: ${Math.round(volume * 100)}%`}
              />
              <span style={{
                fontSize: '11px',
                color: 'rgba(255,255,255,0.7)',
                minWidth: '35px',
                textAlign: 'right'
              }}>
                {Math.round(volume * 100)}%
              </span>
            </div>
          </div>
          
          {/* METRÓNOMO */}
          <div style={{
            padding: '12px',
            backgroundColor: 'rgba(0,0,0,0.2)',
            borderRadius: '8px'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '10px'
            }}>
              <span style={{
                fontSize: '12px',
                color: 'rgba(255,255,255,0.9)',
                fontWeight: '600'
              }}>
                ⏱️ Metrónomo
              </span>
              
              <button
                onClick={toggleMetronome}
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  border: '2px solid rgba(255,255,255,0.6)',
                  backgroundColor: metronomeOn ? 'rgba(76,175,80,0.4)' : 'rgba(255,255,255,0.2)',
                  color: 'white',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '12px',
                  transition: 'all 0.2s',
                  fontWeight: 'bold'
                }}
                title={metronomeOn ? 'Detener' : 'Iniciar'}
              >
                {metronomeOn ? '⏸' : '▶'}
              </button>
            </div>
            
            {/* Indicadores visuales de beats */}
            <div style={{
              display: 'flex',
              gap: '4px',
              marginBottom: '10px',
              justifyContent: 'center'
            }}>
              {[0, 1, 2, 3].map(beat => (
                <div
                  key={beat}
                  style={{
                    width: '12px',
                    height: '12px',
                    borderRadius: '50%',
                    backgroundColor: metronomeOn && currentBeat === beat 
                      ? '#4CAF50'
                      : 'rgba(255,255,255,0.2)',
                    transition: 'all 0.1s',
                    border: '1px solid rgba(255,255,255,0.3)'
                  }}
                />
              ))}
            </div>
            
            {/* Control de BPM con slider y botón reset */}
            <div style={{
              marginBottom: '10px'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '6px'
              }}>
                <span style={{
                  fontSize: '10px',
                  color: 'rgba(255,255,255,0.7)'
                }}>
                  Tempo:
                </span>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <div style={{
                    fontSize: '18px',
                    fontWeight: 'bold',
                    color: 'white',
                    minWidth: '50px',
                    textAlign: 'center'
                  }}>
                    {bpm}
                  </div>
                  <button
                    onClick={() => setBpm(100)}
                    style={{
                      padding: '4px 10px',
                      borderRadius: '4px',
                      border: '1.5px solid rgba(255,215,0,0.5)',
                      backgroundColor: 'rgba(255,215,0,0.15)',
                      color: '#FFD700',
                      cursor: 'pointer',
                      fontSize: '10px',
                      fontWeight: 'bold',
                      transition: 'all 0.2s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,215,0,0.3)'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,215,0,0.15)'}
                    title="Restablecer a 100 BPM"
                  >
                    100
                  </button>
                </div>
              </div>
              
              <input
                type="range"
                min="40"
                max="200"
                step="1"
                value={bpm}
                onChange={(e) => setBpm(parseInt(e.target.value))}
                style={{
                  width: '100%',
                  cursor: 'pointer',
                  accentColor: '#4CAF50',
                  height: '6px'
                }}
                title={`${bpm} BPM`}
              />
            </div>
            
            {/* Volume control Metrónomo */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <span style={{ 
                fontSize: '16px', 
                color: 'rgba(255,255,255,0.8)',
                minWidth: '24px'
              }}>
                {metronomeVolume === 0 ? '🔇' : metronomeVolume < 0.3 ? '🔈' : metronomeVolume < 0.7 ? '🔉' : '🔊'}
              </span>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={metronomeVolume}
                onChange={(e) => setMetronomeVolume(parseFloat(e.target.value))}
                style={{
                  flex: 1,
                  cursor: 'pointer',
                  accentColor: '#4CAF50',
                  height: '6px'
                }}
                title={`Volumen: ${Math.round(metronomeVolume * 100)}%`}
              />
              <span style={{
                fontSize: '11px',
                color: 'rgba(255,255,255,0.7)',
                minWidth: '35px',
                textAlign: 'right'
              }}>
                {Math.round(metronomeVolume * 100)}%
              </span>
            </div>
          </div>
          
          {/* TECLADO */}
          <div style={{
            padding: '12px',
            backgroundColor: 'rgba(0,0,0,0.2)',
            borderRadius: '8px'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '8px'
            }}>
              <span style={{
                fontSize: '12px',
                color: 'rgba(255,255,255,0.9)',
                fontWeight: '600'
              }}>
                🎹 Teclado
              </span>
              
              <button
                onClick={() => onNavigate && onNavigate('freeplay')}
                style={{
                  padding: '6px 12px',
                  borderRadius: '6px',
                  border: '2px solid rgba(255,215,0,0.5)',
                  backgroundColor: 'rgba(255,215,0,0.15)',
                  color: '#FFD700',
                  cursor: 'pointer',
                  fontSize: '11px',
                  fontWeight: 'bold',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,215,0,0.3)'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,215,0,0.15)'}
                title="Abrir teclado de práctica libre"
              >
                Abrir
              </button>
            </div>
            
            <div style={{
              fontSize: '10px',
              color: 'rgba(255,255,255,0.6)',
              lineHeight: '1.4'
            }}>
              Practica con cualquiera de los 10 thaats
            </div>
          </div>
        </>
      )}
    </div>
  );
}
