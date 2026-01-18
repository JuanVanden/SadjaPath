import { useState, useEffect } from 'react';
import { getThaatDetails, startSwara, stopSwara } from '../utils/swaraGenerator';

export default function KeyboardSwara({ onKeyPress, highlightKeys = [], disabled = false, thaat = "Bilawal", externalPressedKey = null, extended = false }) {
  const [pressedKey, setPressedKey] = useState(null);
  const [sustainingKey, setSustainingKey] = useState(null);
  
  // Usar la tecla presionada externa si está disponible
  const activePressed = externalPressedKey !== null ? externalPressedKey : pressedKey;
  
  // Obtener las notas del thaat (getThaatDetails devuelve el objeto de notas directamente)
  const thaatNotes = getThaatDetails(thaat) || {};
  
  // Determinar si una nota es tecla negra (tiene # o b)
  const isBlackKey = (noteName) => {
    // Normalizar nombre (SA -> Sa para buscar en thaatNotes)
    const normalizedName = noteName === 'SA' ? 'Sa' : noteName;
    const note = thaatNotes[normalizedName] || '';
    const result = note.includes('#') || note.includes('b');
    console.log(`🎹 ${normalizedName}: ${note} -> ${result ? 'NEGRA' : 'blanca'}`);
    return result;
  };
  
  const basicSwaras = [
    { name: 'Pa', key: '1', isBlack: isBlackKey('Pa'), note: 4, octave: -1 },
    { name: 'Dha', key: '2', isBlack: isBlackKey('Dha'), note: 5, octave: -1 },
    { name: 'Ni', key: '3', isBlack: isBlackKey('Ni'), note: 6, octave: -1 },
    { name: 'Sa', key: '4', isBlack: isBlackKey('Sa'), note: 0, octave: 0 },
    { name: 'Re', key: '5', isBlack: isBlackKey('Re'), note: 1, octave: 0 },
    { name: 'Ga', key: '6', isBlack: isBlackKey('Ga'), note: 2, octave: 0 },
    { name: 'Ma', key: '7', isBlack: isBlackKey('Ma'), note: 3, octave: 0 }
  ];
  
  const extendedSwaras = [
    { name: 'Pa', key: '1', isBlack: isBlackKey('Pa'), note: 4, octave: -1 },
    { name: 'Dha', key: '2', isBlack: isBlackKey('Dha'), note: 5, octave: -1 },
    { name: 'Ni', key: '3', isBlack: isBlackKey('Ni'), note: 6, octave: -1 },
    { name: 'Sa', key: '4', isBlack: isBlackKey('Sa'), note: 0, octave: 0 },
    { name: 'Re', key: '5', isBlack: isBlackKey('Re'), note: 1, octave: 0 },
    { name: 'Ga', key: '6', isBlack: isBlackKey('Ga'), note: 2, octave: 0 },
    { name: 'Ma', key: '7', isBlack: isBlackKey('Ma'), note: 3, octave: 0 },
    { name: 'Pa', key: '8', isBlack: isBlackKey('Pa'), note: 4, octave: 0 },
    { name: 'Dha', key: '9', isBlack: isBlackKey('Dha'), note: 5, octave: 0 },
    { name: 'Ni', key: '0', isBlack: isBlackKey('Ni'), note: 6, octave: 0 },
    { name: 'Sa', key: '\'', isBlack: isBlackKey('Sa'), note: 0, octave: 1 }
  ];
  
  const swaras = extended ? extendedSwaras : basicSwaras;
  
  // Debug: mostrar teclas negras detectadas
  console.log('🎹 Teclas negras en', thaat, ':', swaras.filter(s => s.isBlack).map(s => s.name).join(', '));

  const handleKeyDown = (swara, idx) => {
    console.log('🎹 KEY DOWN:', swara.name, idx);
    if (disabled) return;
    
    setPressedKey(idx);
    setSustainingKey(idx);
    
    // Iniciar sonido con sustain
    startSwara(swara.name, thaat, swara.octave, idx);
  };

  const handleKeyUp = (idx) => {
    console.log('🎹 KEY UP:', idx, 'sustaining:', sustainingKey);
    if (sustainingKey === idx) {
      const swara = swaras[idx];
      setSustainingKey(null);
      stopSwara(idx);
      
      // Notificar al componente padre después de soltar (sin reproducir audio)
      if (onKeyPress && swara) {
        onKeyPress(swara.name, idx, swara.octave, true); // true = ya se reprodujo con sustain
      }
    }
    setPressedKey(null);
  };

  const handleKeyClick = (swara, idx) => {
    // Este método ya no se usa pero lo mantengo por compatibilidad
    setPressedKey(idx);
    
    if (!disabled) {
      onKeyPress(swara.name, idx, swara.octave);
    }
    
    setTimeout(() => setPressedKey(null), 200);
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '16px',
      padding: '24px',
      backgroundColor: '#2c2c2c',
      borderRadius: '16px',
      boxShadow: '0 8px 24px rgba(0,0,0,0.3)'
    }}>
      {/* Teclado */}
      <div style={{
        display: 'flex',
        gap: '6px',
        padding: '20px',
        backgroundColor: '#1a1a1a',
        borderRadius: '12px',
        boxShadow: 'inset 0 4px 12px rgba(0,0,0,0.5)'
      }}>
        {swaras.map((swara, idx) => {
          const isHighlighted = highlightKeys.includes(idx);
          const isPressed = activePressed === idx;
          const isBlack = swara.isBlack;
          
          return (
            <button
              key={idx}
              onMouseDown={() => handleKeyDown(swara, idx)}
              onMouseUp={() => handleKeyUp(idx)}
              onMouseLeave={() => handleKeyUp(idx)}
              onTouchStart={(e) => {
                e.preventDefault();
                handleKeyDown(swara, idx);
              }}
              onTouchEnd={(e) => {
                e.preventDefault();
                handleKeyUp(idx);
              }}
              style={{
                width: '60px',
                height: '200px',
                backgroundColor: isBlack 
                  ? (isHighlighted ? '#2E7D32' : isPressed ? '#444' : '#1a1a1a')
                  : (isHighlighted ? '#4CAF50' : isPressed ? '#e0e0e0' : 'white'),
                border: isBlack ? '2px solid #000' : '3px solid #333',
                borderRadius: '0 0 8px 8px',
                cursor: disabled ? 'not-allowed' : 'pointer',
                fontSize: '18px',
                fontWeight: 'bold',
                color: isBlack ? 'white' : '#333',
                transition: 'all 0.1s',
                boxShadow: isPressed 
                  ? '0 2px 4px rgba(0,0,0,0.2)' 
                  : isBlack ? '0 4px 8px rgba(0,0,0,0.9)' : '0 6px 12px rgba(0,0,0,0.4)',
                transform: isPressed ? 'translateY(4px)' : 'translateY(0)',
                opacity: disabled ? 0.6 : 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'flex-end',
                paddingBottom: '16px'
              }}
            >
              <div style={{ fontSize: '20px', marginBottom: '8px' }}>
                {swara.name}
              </div>
              <div style={{ 
                fontSize: '12px', 
                color: isBlack ? '#aaa' : '#666',
                fontWeight: 'normal'
              }}>
                {swara.key}
              </div>
            </button>
          );
        })}
      </div>
      
      {/* Instrucciones de teclado */}
      <div style={{
        fontSize: '12px',
        color: '#999',
        textAlign: 'center'
      }}>
        Usa las teclas 1-8 o haz clic en las teclas
      </div>
    </div>
  );
}
