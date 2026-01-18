import { useState, useEffect } from 'react';
import { playSwara, stopAllAudio } from '../utils/swaraGenerator';

export default function AudioPlayer({ audioFile, swara, thaat = "Bilawal" }) {
  const [isPlaying, setIsPlaying] = useState(false);

  // Detener audio al desmontar
  useEffect(() => {
    return () => {
      stopAllAudio();
    };
  }, []);

  const handlePlay = async () => {
    console.log('🔘 Botón presionado');
    console.log('📋 Swara:', swara, 'Thaat:', thaat);
    
    if (isPlaying) return;
    
    setIsPlaying(true);
    
    try {
      if (swara) {
        await playSwara(swara, 4, thaat);
      } else {
        console.error('❌ No hay swara para reproducir');
      }
    } catch (error) {
      console.error('❌ Error en handlePlay:', error);
    } finally {
      setIsPlaying(false);
    }
  };

  return (
    <div style={{ 
      backgroundColor: '#f0f0f0', 
      padding: '32px', 
      borderRadius: '12px', 
      textAlign: 'center',
      margin: '16px 0'
    }}>
      <button 
        onClick={handlePlay}
        disabled={isPlaying}
        style={{ 
          fontSize: '64px', 
          background: 'none', 
          border: 'none', 
          cursor: isPlaying ? 'wait' : 'pointer',
          transition: 'transform 0.2s',
          opacity: isPlaying ? 0.6 : 1
        }}
        onMouseEnter={(e) => !isPlaying && (e.currentTarget.style.transform = 'scale(1.1)')}
        onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
      >
        {isPlaying ? '🔊' : '▶️'}
      </button>
      <p style={{ marginTop: '16px', color: '#666', fontSize: '16px' }}>
        {isPlaying ? 'Reproduciendo...' : 'Haz clic para escuchar'}
      </p>
      {thaat !== "Bilawal" && (
        <p style={{ marginTop: '8px', color: '#FF6B35', fontSize: '12px', fontStyle: 'italic' }}>
          Thaat: {thaat}
        </p>
      )}
    </div>
  );
}