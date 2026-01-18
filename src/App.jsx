import { useState, useEffect } from 'react';
import Header from './components/Header';
import TampuraPlayer from './components/TampuraPlayer';
import Home from './pages/Home';
import Lessons from './pages/Lessons';
import Practice from './pages/Practice';
import TheoryReview from './pages/TheoryReview';
import FreePlay from './pages/FreePlay';
import { getTotalXP, getRecordXP, addXP } from './utils/progressManager';

function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [xp, setXp] = useState(0);
  const [recordXp, setRecordXp] = useState(0);
  const [selectedLessonId, setSelectedLessonId] = useState(null);

  // Cargar XP al iniciar y cuando cambia la página
  useEffect(() => {
    const savedXP = getTotalXP();
    const savedRecordXP = getRecordXP();
    setXp(savedXP);
    setRecordXp(savedRecordXP);
    console.log('💎 XP cargada:', savedXP, 'Récord:', savedRecordXP);
  }, [currentPage]); // ← Agregado currentPage como dependencia

  const handleAddXP = (points) => {
    const newTotal = addXP(points);
    setXp(newTotal);
    console.log('✨ XP actualizada:', newTotal);
  };

  const handleNavigate = (page) => {
    setCurrentPage(page);
    if (page !== 'practice' && page !== 'theory') {
      setSelectedLessonId(null);
    }
    // Recargar XP cuando navegamos
    const currentXP = getTotalXP();
    const currentRecordXP = getRecordXP();
    setXp(currentXP);
    setRecordXp(currentRecordXP);
    console.log('🔄 Recargando XP al navegar:', currentXP, 'Récord:', currentRecordXP);
  };

  const handleSelectLesson = (lessonId) => {
    setSelectedLessonId(lessonId);
    setCurrentPage('practice');
  };

  const handleReviewTheory = (lessonId) => {
    setSelectedLessonId(lessonId);
    setCurrentPage('theory');
  };

  return (
    <div style={{ 
      minHeight: '100vh', 
      backgroundColor: '#f5f5f5',
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', sans-serif",
      WebkitFontSmoothing: 'antialiased',
      MozOsxFontSmoothing: 'grayscale'
    }}>
      <Header currentXP={xp} recordXP={recordXp} />
      
      {/* Tampura Player flotante */}
      <TampuraPlayer onNavigate={handleNavigate} />
      
      <main>
        {currentPage === 'home' && (
          <Home onNavigate={handleNavigate} />
        )}
        {currentPage === 'lessons' && (
          <Lessons 
            onNavigate={handleNavigate} 
            onSelectLesson={handleSelectLesson}
            onReviewTheory={handleReviewTheory}
          />
        )}
        {currentPage === 'practice' && selectedLessonId && (
          <Practice 
            onNavigate={handleNavigate} 
            addXP={handleAddXP}
            lessonId={selectedLessonId}
          />
        )}
        {currentPage === 'theory' && selectedLessonId && (
          <TheoryReview 
            onNavigate={handleNavigate}
            lessonId={selectedLessonId}
          />
        )}
        {currentPage === 'freeplay' && (
          <FreePlay onNavigate={handleNavigate} />
        )}
      </main>
    </div>
  );
}

export default App;