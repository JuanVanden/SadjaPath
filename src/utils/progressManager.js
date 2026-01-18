// Sistema de gestión de progreso del usuario

const STORAGE_KEY = 'sadja_path_progress';

// Estructura de datos del progreso
const defaultProgress = {
  completedLessons: [],
  lessonsScores: {},
  totalScore: 0,
  totalXP: 0, // ← XP total acumulada (todos los intentos)
  recordXP: 0, // ← XP récord (mejores puntajes por lección)
  lastActivity: null
};

// Obtener todo el progreso
export const getProgress = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : defaultProgress;
  } catch (error) {
    console.error('Error leyendo progreso:', error);
    return defaultProgress;
  }
};

// Guardar progreso
const saveProgress = (progress) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch (error) {
    console.error('Error guardando progreso:', error);
  }
};

// Marcar lección como completada
export const completeLesson = (lessonId, score, totalExercises) => {
  const progress = getProgress();
  
  const percentage = Math.round((score / (totalExercises * 10)) * 100);
  const passed = percentage >= 70; // 70% para pasar
  
  // Solo agregar si no está ya completada O si mejoró el score
  const existingScore = progress.lessonsScores[lessonId]?.score || 0;
  
  if (!progress.completedLessons.includes(lessonId) && passed) {
    progress.completedLessons.push(lessonId);
  }
  
  // Siempre sumar a XP total (cada intento cuenta)
  progress.totalXP = (progress.totalXP || 0) + score;
  
  // Guardar score (siempre actualizar si es mejor)
  if (score > existingScore) {
    progress.lessonsScores[lessonId] = {
      score,
      totalExercises,
      percentage,
      passed,
      completedAt: new Date().toISOString()
    };
  }
  
  // Calcular récord XP (suma de mejores scores)
  progress.recordXP = Object.values(progress.lessonsScores)
    .reduce((sum, lesson) => sum + lesson.score, 0);
  
  progress.totalScore = progress.totalXP; // Por compatibilidad
  progress.lastActivity = new Date().toISOString();
  
  saveProgress(progress);
  
  return { passed, percentage, score };
};

// Agregar XP (para usar desde Practice)
export const addXP = (points) => {
  const progress = getProgress();
  progress.totalXP = (progress.totalXP || 0) + points;
  progress.totalScore = progress.totalXP;
  progress.lastActivity = new Date().toISOString();
  saveProgress(progress);
  console.log('💾 XP guardada en localStorage:', progress.totalXP);
  return progress.totalXP;
};

// Obtener XP total (acumulada)
export const getTotalXP = () => {
  const progress = getProgress();
  console.log('📖 Leyendo XP total desde localStorage:', progress.totalXP);
  return progress.totalXP || 0;
};

// Obtener XP récord (mejores puntajes)
export const getRecordXP = () => {
  const progress = getProgress();
  console.log('🏆 Leyendo récord XP desde localStorage:', progress.recordXP);
  return progress.recordXP || 0;
};

// Verificar si una lección está completada
export const isLessonCompleted = (lessonId) => {
  const progress = getProgress();
  return progress.completedLessons.includes(lessonId);
};

// Obtener score de una lección
export const getLessonScore = (lessonId) => {
  const progress = getProgress();
  return progress.lessonsScores[lessonId] || null;
};

// Verificar si una lección está desbloqueada
export const isLessonUnlocked = (lessonId, lessons) => {
  const progress = getProgress();
  
  // La primera lección siempre está desbloqueada
  if (lessonId === lessons[0]?.id) return true;
  
  // Encontrar la lección anterior
  const currentIndex = lessons.findIndex(l => l.id === lessonId);
  if (currentIndex <= 0) return true;
  
  const previousLesson = lessons[currentIndex - 1];
  
  // Desbloquear si la anterior está completada
  return progress.completedLessons.includes(previousLesson.id);
};

// Saltar a una lección (desbloquea todas las anteriores)
export const skipToLesson = (lessonId, allLessons) => {
  const progress = getProgress();
  
  // Encontrar el índice de la lección objetivo
  const targetIndex = allLessons.findIndex(l => l.id === lessonId);
  
  if (targetIndex === -1) {
    console.error('Lección no encontrada:', lessonId);
    return false;
  }
  
  // Marcar como completadas todas las lecciones anteriores (sin score)
  for (let i = 0; i < targetIndex; i++) {
    const prevLessonId = allLessons[i].id;
    
    if (!progress.completedLessons.includes(prevLessonId)) {
      progress.completedLessons.push(prevLessonId);
    }
    
    // Agregar score básico si no existe
    if (!progress.lessonsScores[prevLessonId]) {
      progress.lessonsScores[prevLessonId] = {
        score: 0,
        totalExercises: 0,
        percentage: 0,
        passed: true,
        skipped: true,
        completedAt: new Date().toISOString()
      };
    }
  }
  
  progress.lastActivity = new Date().toISOString();
  saveProgress(progress);
  
  console.log('✅ Saltado a:', lessonId, 'Desbloqueadas:', targetIndex, 'lecciones');
  return true;
};

// Resetear progreso (útil para testing)
export const resetProgress = () => {
  localStorage.removeItem(STORAGE_KEY);
};

// Exportar progreso (para backup)
export const exportProgress = () => {
  const progress = getProgress();
  const dataStr = JSON.stringify(progress, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  
  const url = URL.createObjectURL(dataBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `sadja-path-backup-${new Date().toISOString().split('T')[0]}.json`;
  link.click();
  
  URL.revokeObjectURL(url);
};

// Importar progreso
export const importProgress = (jsonData) => {
  try {
    const progress = JSON.parse(jsonData);
    saveProgress(progress);
    return true;
  } catch (error) {
    console.error('Error importando progreso:', error);
    return false;
  }
};