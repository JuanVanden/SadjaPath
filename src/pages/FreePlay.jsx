import { useState, useEffect, useRef } from 'react';
import KeyboardSwara from '../components/KeyboardSwara';
import { getAvailableThaats, getThaatDetails, getThaatAlterations, startSwara, stopSwara } from '../utils/swaraGenerator';

export default function FreePlay({ onNavigate }) {
  const [selectedThaat, setSelectedThaat] = useState('Bilawal');
  const [keyboardSustainingKey, setKeyboardSustainingKey] = useState(null);
  const pressedKeysRef = useRef(new Set());
  const availableThaats = getAvailableThaats();

  const handleKeyPress = (swaraName, idx, octave, alreadyPlayed) => {
    // En modo libre, no hacemos nada especial, solo dejamos que suene
    console.log('Tocada:', swaraName);
  };

  const thaatDetails = getThaatDetails(selectedThaat);
  const thaatAlterations = getThaatAlterations(selectedThaat);

  // Keyboard listener para teclas 1-0 y '
  useEffect(() => {
    const keyMap = {
      '1': 0, '2': 1, '3': 2, '4': 3, '5': 4, '6': 5, '7': 6,
      '8': 7, '9': 8, '0': 9, '\'': 10
    };

    const swaraNames = ['Pa', 'Dha', 'Ni', 'Sa', 'Re', 'Ga', 'Ma', 'Pa', 'Dha', 'Ni', 'Sa'];
    const octaves = [-1, -1, -1, 0, 0, 0, 0, 0, 0, 0, 1];

    const handleKeyDown = (e) => {
      if (e.repeat) return; // Evitar auto-repeat
      
      const idx = keyMap[e.key];
      if (idx !== undefined) {
        const swaraName = swaraNames[idx];
        const octave = octaves[idx];
        
        console.log('Teclado presionado:', e.key, swaraName);
        startSwara(swaraName, selectedThaat, octave, `keyboard-${idx}`);
        setKeyboardSustainingKey(idx);
        
        // Agregar a las teclas presionadas
        pressedKeysRef.current.add(idx);
      }
    };

    const handleKeyUp = (e) => {
      const idx = keyMap[e.key];
      if (idx !== undefined) {
        console.log('Teclado liberado:', e.key, 'idx:', idx);
        stopSwara(`keyboard-${idx}`);
        
        // Remover de las teclas presionadas
        pressedKeysRef.current.delete(idx);
        
        // Siempre resetear la tecla visual cuando se suelta cualquier tecla
        setKeyboardSustainingKey(null);
        
        // Notificar al handler con alreadyPlayed=true
        const swaraName = swaraNames[idx];
        const octave = octaves[idx];
        handleKeyPress(swaraName, idx, octave, true);
      }
    };

    // Limpiar todas las notas cuando se pierde el foco
    const handleBlur = () => {
      console.log('🧹 Ventana perdió foco, limpiando notas...');
      pressedKeysRef.current.forEach(idx => {
        stopSwara(`keyboard-${idx}`);
      });
      pressedKeysRef.current.clear();
      setKeyboardSustainingKey(null);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);

    // Timer de seguridad: verificar cada 500ms si hay notas atoradas
    const cleanupInterval = setInterval(() => {
      if (pressedKeysRef.current.size === 0 && keyboardSustainingKey !== null) {
        console.log('🧹 Limpieza preventiva: tecla visual sin teclas presionadas');
        setKeyboardSustainingKey(null);
      }
    }, 500);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
      clearInterval(cleanupInterval);
    };
  }, [selectedThaat]);

  // Cleanup cuando se desmonta el componente
  useEffect(() => {
    return () => {
      // Limpiar todas las notas cuando se sale de la página
      pressedKeysRef.current.forEach(idx => {
        stopSwara(`keyboard-${idx}`);
      });
      pressedKeysRef.current.clear();
    };
  }, []);

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#f5f5f5',
      padding: '32px 16px'
    }}>
      <div style={{
        maxWidth: '1000px',
        margin: '0 auto'
      }}>
        {/* Botón volver */}
        <button
          onClick={() => onNavigate && onNavigate('home')}
          style={{
            marginBottom: '24px',
            padding: '10px 20px',
            fontSize: '14px',
            backgroundColor: '#FFD700',
            color: '#333',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: 'bold',
            transition: 'all 0.2s'
          }}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#FFC700'}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#FFD700'}
        >
          ← Volver
        </button>

        {/* Header */}
        <div style={{
          textAlign: 'center',
          marginBottom: '32px'
        }}>
          <h1 style={{
            fontSize: '32px',
            color: '#333',
            marginBottom: '8px'
          }}>
            🎹 Teclado Libre
          </h1>
          <p style={{
            fontSize: '16px',
            color: '#666'
          }}>
            Practica con cualquier thaat - Mantén presionadas las teclas para sustain
          </p>
        </div>

        {/* Selector de Thaat */}
        <div style={{
          backgroundColor: 'white',
          padding: '24px',
          borderRadius: '16px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
          marginBottom: '24px'
        }}>
          <h3 style={{
            fontSize: '18px',
            color: '#333',
            marginBottom: '16px'
          }}>
            🎼 Selecciona un Thaat
          </h3>
          
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: '12px'
          }}>
            {availableThaats.map(thaat => (
              <button
                key={thaat}
                onClick={() => setSelectedThaat(thaat)}
                style={{
                  padding: '12px 16px',
                  backgroundColor: selectedThaat === thaat ? '#4CAF50' : 'white',
                  color: selectedThaat === thaat ? 'white' : '#333',
                  border: `2px solid ${selectedThaat === thaat ? '#4CAF50' : '#ddd'}`,
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: selectedThaat === thaat ? 'bold' : 'normal',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                  if (selectedThaat !== thaat) {
                    e.currentTarget.style.backgroundColor = '#f0f0f0';
                  }
                }}
                onMouseLeave={(e) => {
                  if (selectedThaat !== thaat) {
                    e.currentTarget.style.backgroundColor = 'white';
                  }
                }}
              >
                {thaat}
              </button>
            ))}
          </div>
        </div>

        {/* Información del Thaat seleccionado */}
        <div style={{
          backgroundColor: 'white',
          padding: '20px',
          borderRadius: '16px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
          marginBottom: '24px'
        }}>
          <h4 style={{
            fontSize: '16px',
            color: '#333',
            marginBottom: '8px'
          }}>
            📝 Notas en {selectedThaat}:
          </h4>
          
          {/* Alteraciones */}
          <div style={{
            fontSize: '13px',
            color: '#666',
            marginBottom: '16px',
            padding: '8px 12px',
            backgroundColor: '#f0f9ff',
            borderRadius: '6px',
            borderLeft: '3px solid #4CAF50'
          }}>
            <span style={{ fontWeight: 'bold', color: '#333' }}>Alteraciones: </span>
            <span style={{ fontStyle: 'italic' }}>{thaatAlterations}</span>
          </div>
          
          <div style={{
            display: 'flex',
            gap: '16px',
            flexWrap: 'wrap',
            fontSize: '14px',
            color: '#666'
          }}>
            {Object.entries(thaatDetails).map(([swara, note]) => (
              <div key={swara} style={{
                padding: '8px 12px',
                backgroundColor: '#f5f5f5',
                borderRadius: '6px',
                fontFamily: 'monospace'
              }}>
                <span style={{ fontWeight: 'bold', color: '#4CAF50' }}>{swara}</span>
                {' → '}
                <span>{note}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Teclado */}
        <div style={{
          display: 'flex',
          justifyContent: 'center'
        }}>
          <KeyboardSwara
            onKeyPress={handleKeyPress}
            thaat={selectedThaat}
            disabled={false}
            extended={true}
            externalPressedKey={keyboardSustainingKey}
          />
        </div>

        {/* Instrucciones */}
        <div style={{
          marginTop: '32px',
          backgroundColor: 'white',
          padding: '20px',
          borderRadius: '16px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
        }}>
          <h4 style={{
            fontSize: '16px',
            color: '#333',
            marginBottom: '12px'
          }}>
            💡 Consejos:
          </h4>
          <ul style={{
            fontSize: '14px',
            color: '#666',
            lineHeight: '1.8',
            paddingLeft: '20px'
          }}>
            <li>Mantén presionadas las teclas (mouse o teclado) para sustain continuo</li>
            <li>Usa las teclas 1-9, 0 y ' del teclado para tocar las notas (Pa grave a Sa agudo)</li>
            <li>Prueba cantar sobre las notas para entrenar tu voz</li>
            <li>Experimenta con diferentes thaats para escuchar sus colores únicos</li>
            <li>Combina con el tampura de las herramientas para crear un ambiente completo</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
