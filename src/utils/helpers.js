export function formatLessonTitle(title) {
  return title.charAt(0).toUpperCase() + title.slice(1);
}

export function calculateProgress(currentLesson, totalLessons) {
  return ((currentLesson / totalLessons) * 100).toFixed(2);
}

export function getAudioFilePath(lesson) {
  return lesson.audioFilePath || 'default-audio.mp3';
}