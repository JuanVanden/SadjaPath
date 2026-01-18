import React from 'react';

export default function Profile({ score }) {
  const stats = {
    streak: 7,
    points: score,
    lessonsCompleted: 3,
    totalLessons: 12
  };

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', padding: '24px' }}>
      <h2 style={{ color: '#8B4513', marginBottom: '24px', fontSize: '32px' }}>Tu Perfil</h2>
      
      <div style={{ backgroundColor: 'white', padding: '32px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', textAlign: 'center' }}>
        <div style={{ fontSize: '80px', marginBottom: '16px' }}>👤</div>
        <h3 style={{ fontSize: '24px', marginBottom: '8px' }}>Estudiante de Música India</h3>
        <p style={{ color: '#666', marginBottom: '32px' }}>Nivel: Principiante</p>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px', marginBottom: '32px' }}>
          <div style={{ padding: '20px', backgroundColor: '#fff3e0', borderRadius: '8px' }}>
            <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#FF6B35' }}>{stats.streak}</div>
            <div style={{ color: '#666', marginTop: '4px' }}>días de racha 🔥</div>
          </div>
          <div style={{ padding: '20px', backgroundColor: '#e8f5e9', borderRadius: '8px' }}>
            <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#4CAF50' }}>{stats.points}</div>
            <div style={{ color: '#666', marginTop: '4px' }}>puntos totales ⭐</div>
          </div>
          <div style={{ padding: '20px', backgroundColor: '#e3f2fd', borderRadius: '8px' }}>
            <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#2196F3' }}>{stats.lessonsCompleted}</div>
            <div style={{ color: '#666', marginTop: '4px' }}>lecciones completas 📚</div>
          </div>
          <div style={{ padding: '20px', backgroundColor: '#f3e5f5', borderRadius: '8px' }}>
            <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#9C27B0' }}>{Math.round((stats.lessonsCompleted / stats.totalLessons) * 100)}%</div>
            <div style={{ color: '#666', marginTop: '4px' }}>progreso total 🎯</div>
          </div>
        </div>

        <div style={{ textAlign: 'left', padding: '20px', backgroundColor: '#f5f5f5', borderRadius: '8px' }}>
          <h4 style={{ marginBottom: '12px', color: '#333' }}>Logros Recientes 🏆</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ padding: '8px', backgroundColor: 'white', borderRadius: '4px', fontSize: '14px' }}>
              ✅ Primera lección completada
            </div>
            <div style={{ padding: '8px', backgroundColor: 'white', borderRadius: '4px', fontSize: '14px' }}>
              🔥 Racha de 7 días
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}