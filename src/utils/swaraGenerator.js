import * as Tone from "tone";

// Array para rastrear todos los sintetizadores activos
let activeSynths = [];

// Mapa para rastrear sintetizadores con sustain (teclas presionadas)
let sustainingSynths = new Map();

// Pool de todas las frecuencias posibles (Sa = D4 / Re occidental)
const noteFrequencies = {
  D4: "D4",
  Eb4: "Eb4",
  E4: "E4",
  F4: "F4",
  "F#4": "F#4",
  G4: "G4",
  "G#4": "G#4",
  A4: "A4",
  Bb4: "Bb4",
  B4: "B4",
  C5: "C5",
  "C#5": "C#5",
  D5: "D5",
};

// Las 10 Thaats del sistema de Bhatkhande
const thaats = {
  // 1. Bilawal (todas shuddha - equivalente a escala mayor)
  Bilawal: {
    Sa: "D4",
    Re: "E4",
    Ga: "F#4",
    Ma: "G4",
    Pa: "A4",
    Dha: "B4",
    Ni: "C#5",
    SA: "D5",
  },

  // 2. Kalyan (Tivra Ma)
  Kalyan: {
    Sa: "D4",
    Re: "E4",
    Ga: "F#4",
    Ma: "G#4",    // Tivra Ma
    Pa: "A4",
    Dha: "B4",
    Ni: "C#5",
    SA: "D5",
  },

  // 3. Khamaj (Komal Ni)
  Khamaj: {
    Sa: "D4",
    Re: "E4",
    Ga: "F#4",
    Ma: "G4",
    Pa: "A4",
    Dha: "B4",
    Ni: "C5",     // Komal Ni
    SA: "D5",
  },

  // 4. Bhairav (Komal Re, Komal Dha)
  Bhairav: {
    Sa: "D4",
    Re: "Eb4",    // Komal Re
    Ga: "F#4",
    Ma: "G4",
    Pa: "A4",
    Dha: "Bb4",   // Komal Dha
    Ni: "C#5",
    SA: "D5",
  },

  // 5. Poorvi (Komal Re, Tivra Ma, Komal Dha)
  Poorvi: {
    Sa: "D4",
    Re: "Eb4",    // Komal Re
    Ga: "F#4",
    Ma: "G#4",    // Tivra Ma
    Pa: "A4",
    Dha: "Bb4",   // Komal Dha
    Ni: "C#5",
    SA: "D5",
  },

  // 6. Marwa (Komal Re, Tivra Ma)
  Marwa: {
    Sa: "D4",
    Re: "Eb4",    // Komal Re
    Ga: "F#4",
    Ma: "G#4",    // Tivra Ma
    Pa: "A4",
    Dha: "B4",
    Ni: "C#5",
    SA: "D5",
  },

  // 7. Kafi (Komal Ga, Komal Ni)
  Kafi: {
    Sa: "D4",
    Re: "E4",
    Ga: "F4",     // Komal Ga
    Ma: "G4",
    Pa: "A4",
    Dha: "B4",
    Ni: "C5",     // Komal Ni
    SA: "D5",
  },

  // 8. Asavari (Komal Ga, Komal Dha, Komal Ni)
  Asavari: {
    Sa: "D4",
    Re: "E4",
    Ga: "F4",     // Komal Ga
    Ma: "G4",
    Pa: "A4",
    Dha: "Bb4",   // Komal Dha
    Ni: "C5",     // Komal Ni
    SA: "D5",
  },

  // 9. Bhairavi (Komal Re, Komal Ga, Komal Dha, Komal Ni)
  Bhairavi: {
    Sa: "D4",
    Re: "Eb4",    // Komal Re
    Ga: "F4",     // Komal Ga
    Ma: "G4",
    Pa: "A4",
    Dha: "Bb4",   // Komal Dha
    Ni: "C5",     // Komal Ni
    SA: "D5",
  },

  // 10. Todi (Komal Re, Komal Ga, Tivra Ma, Komal Dha)
  Todi: {
    Sa: "D4",
    Re: "Eb4",    // Komal Re
    Ga: "F4",     // Komal Ga
    Ma: "G#4",    // Tivra Ma
    Pa: "A4",
    Dha: "Bb4",   // Komal Dha
    Ni: "C#5",
    SA: "D5",
  },
};

// Alteraciones de cada Thaat
const thaatAlterations = {
  Bilawal: "Ninguna (escala mayor)",
  Kalyan: "Ma tīvra",
  Khamaj: "Ni komal",
  Kafi: "Ga y Ni komal",
  Asavari: "Ga, Dha y Ni komal",
  Bhairavi: "Re, Ga, Dha y Ni komal",
  Bhairav: "Re y Dha komal",
  Todi: "Re, Ga y Dha komal + Ma tīvra",
  Poorvi: "Re komal, Dha komal + Ma tīvra",
  Marwa: "Re komal y Ma tīvra"
};

// Función para reproducir swara según el thaat
export const playSwara = async (swaraName, duration = 2, thaat = "Bilawal", octaveOffset = 0) => {
  console.log(`🎵 Reproduciendo: ${swaraName} en ${thaat} (octava ${octaveOffset})`);
  
  try {
    await Tone.start();

    const selectedThaat = thaats[thaat];
    
    if (!selectedThaat) {
      console.error(`❌ Thaat ${thaat} no encontrado`);
      return;
    }

    let note = selectedThaat[swaraName];
    
    if (!note) {
      console.error(`❌ Swara ${swaraName} no existe en ${thaat}`);
      return;
    }

    // Ajustar octava si es necesario
    if (octaveOffset !== 0) {
      // Extraer la nota base y el número de octava
      const noteMatch = note.match(/([A-G]#?)(\d)/);
      if (noteMatch) {
        const noteName = noteMatch[1];
        const currentOctave = parseInt(noteMatch[2]);
        const newOctave = currentOctave + octaveOffset;
        note = `${noteName}${newOctave}`;
        console.log(`   Ajustado a: ${note}`);
      }
    }

    // Sintetizador principal limpio
    const synth = new Tone.Synth({
      oscillator: {
        type: "sine",
      },
      envelope: {
        attack: 0.3,
        decay: 0.2,
        sustain: 0.6,
        release: 0.8,
      },
      volume: -10,
    }).toDestination();

    // Armónico (octava arriba, volumen bajo)
    const noteMatch = note.match(/([A-G]#?b?)(\d)/);
    let harmonicNote = note;
    if (noteMatch) {
      const noteName = noteMatch[1];
      const octave = parseInt(noteMatch[2]);
      harmonicNote = `${noteName}${octave + 1}`;
    }
    const harmonicSynth = new Tone.Synth({
      oscillator: {
        type: "sine",
      },
      envelope: {
        attack: 0.3,
        decay: 0.2,
        sustain: 0.6,
        release: 0.8,
      },
      volume: -34,
    }).toDestination();

    activeSynths.push(synth);
    activeSynths.push(harmonicSynth);

    synth.triggerAttackRelease(note, duration);
    harmonicSynth.triggerAttackRelease(harmonicNote, duration);

    return new Promise((resolve) => {
      setTimeout(() => {
        synth.dispose();
        harmonicSynth.dispose();
        activeSynths = activeSynths.filter(s => s !== synth && s !== harmonicSynth);
        resolve();
      }, (duration + 1) * 1000); // 1s extra para asegurar release completo
    });
  } catch (error) {
    console.error("❌ Error:", error);
  }
};

// Reproducir secuencia en un thaat específico
export const playSwaraSequence = async (swaraNames, tempo = 80, thaat = "Bilawal") => {
  await Tone.start();

  // Duración: negra + 1 segundo, sin espacio entre notas
  const negra = 60 / tempo + 1;

  for (const swara of swaraNames) {
    await playSwara(swara, negra, thaat);
  }
};

// Obtener todas las swaras disponibles en un thaat
export const getSwarasForThaat = (thaat = "Bilawal") => {
  return Object.keys(thaats[thaat] || {});
};

// Obtener todos los thaats disponibles
export const getAvailableThaats = () => {
  return Object.keys(thaats);
};

// Obtener el mapeo completo de un thaat (para mostrar en lecciones)
export const getThaatDetails = (thaat = "Bilawal") => {
  return thaats[thaat];
};

// Obtener las alteraciones de un thaat
export const getThaatAlterations = (thaat = "Bilawal") => {
  return thaatAlterations[thaat] || "Desconocido";
};

export const startTampura = async () => {
  console.log("Tampura no implementado");
};

export const stopTampura = () => {
  console.log("Tampura no implementado");
};

// Iniciar una nota con sustain (mantener mientras está presionada)
export const startSwara = async (swaraName, thaat = "Bilawal", octaveOffset = 0, keyId = null) => {
  console.log(`🎹 Iniciando sustain: ${swaraName} en ${thaat}`);
  
  try {
    await Tone.start();

    const selectedThaat = thaats[thaat];
    
    if (!selectedThaat) {
      console.error(`❌ Thaat ${thaat} no encontrado`);
      return null;
    }

    let note = selectedThaat[swaraName];
    
    if (!note) {
      console.error(`❌ Swara ${swaraName} no existe en ${thaat}`);
      return null;
    }

    // Ajustar octava si es necesario usando semitonos
    if (octaveOffset !== 0) {
      // Parsear la nota base
      const noteMatch = note.match(/([A-G]#?b?)(\d)/);
      if (noteMatch) {
        const noteWithAccidental = noteMatch[1];
        const currentOctave = parseInt(noteMatch[2]);
        
        // Mapa de notas a números (0-11)
        const noteToSemitone = {
          'C': 0, 'C#': 1, 'Db': 1,
          'D': 2, 'D#': 3, 'Eb': 3,
          'E': 4,
          'F': 5, 'F#': 6, 'Gb': 6,
          'G': 7, 'G#': 8, 'Ab': 8,
          'A': 9, 'A#': 10, 'Bb': 10,
          'B': 11
        };
        
        const semitoneToNote = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'];
        
        // Obtener semitono de la nota actual
        const baseSemitone = noteToSemitone[noteWithAccidental];
        
        // Calcular el número MIDI total
        const currentMidi = (currentOctave + 1) * 12 + baseSemitone;
        
        // Aplicar offset de octava (12 semitonos por octava)
        const newMidi = currentMidi + (octaveOffset * 12);
        
        // Convertir de vuelta a nota
        const newOctave = Math.floor(newMidi / 12) - 1;
        const newSemitone = newMidi % 12;
        const newNoteName = semitoneToNote[newSemitone];
        
        note = `${newNoteName}${newOctave}`;
        console.log(`   Ajustado de ${noteWithAccidental}${currentOctave} a ${note} (offset: ${octaveOffset})`);
      }
    }

    // IMPORTANTE: Si ya existe un synth con este keyId, limpiarlo primero
    if (keyId !== null && sustainingSynths.has(keyId)) {
      console.log(`⚠️ Ya existe synth para ${keyId}, limpiando...`);
      const oldSynths = sustainingSynths.get(keyId);
      try {
        oldSynths.main.triggerRelease();
        oldSynths.harmonic.triggerRelease();
        setTimeout(() => {
          if (oldSynths.main && !oldSynths.main.disposed) {
            oldSynths.main.dispose();
          }
          if (oldSynths.harmonic && !oldSynths.harmonic.disposed) {
            oldSynths.harmonic.dispose();
          }
        }, 50);
      } catch (e) {
        console.warn('Error limpiando synth anterior:', e);
      }
      sustainingSynths.delete(keyId);
      activeSynths = activeSynths.filter(s => s !== oldSynths.main && s !== oldSynths.harmonic);
    }

    // Synth principal limpio
    const synth = new Tone.Synth({
      oscillator: {
        type: "sine",
      },
      envelope: {
        attack: 0.05,
        decay: 0.1,
        sustain: 1.0,
        release: 0.3,
      },
      volume: -10,
    }).toDestination();

    // Synth armónico (octava arriba, volumen bajo)
    const noteMatch = note.match(/([A-G]#?b?)(\d)/);
    let harmonicNote = note;
    if (noteMatch) {
      const noteName = noteMatch[1];
      const octave = parseInt(noteMatch[2]);
      harmonicNote = `${noteName}${octave + 1}`;
    }
    const harmonicSynth = new Tone.Synth({
      oscillator: {
        type: "sine",
      },
      envelope: {
        attack: 0.05,
        decay: 0.1,
        sustain: 1.0,
        release: 0.3,
      },
      volume: -34,
    }).toDestination();

    activeSynths.push(synth);
    activeSynths.push(harmonicSynth);

    if (keyId !== null) {
      sustainingSynths.set(keyId, { main: synth, harmonic: harmonicSynth });
    }

    synth.triggerAttack(note);
    harmonicSynth.triggerAttack(harmonicNote);

    setTimeout(() => {
      synth.triggerRelease();
      harmonicSynth.triggerRelease();
    }, duration * 1000);

    return new Promise((resolve) => {
      setTimeout(() => {
        synth.dispose();
        harmonicSynth.dispose();
        activeSynths = activeSynths.filter(s => s !== synth && s !== harmonicSynth);
        resolve();
      }, (duration + 0.4) * 1000); // 0.4s extra para el release
    });
  } catch (error) {
    console.error("❌ Error:", error);
    return null;
  }
};

// Detener una nota con sustain
export const stopSwara = (keyId) => {
  const synths = sustainingSynths.get(keyId);
  if (synths) {
    try {
      // Detener ambos synths con release natural
      synths.main.triggerRelease();
      synths.harmonic.triggerRelease();
      sustainingSynths.delete(keyId);
      setTimeout(() => {
        if (synths.main && !synths.main.disposed) {
          synths.main.dispose();
        }
        if (synths.harmonic && !synths.harmonic.disposed) {
          synths.harmonic.dispose();
        }
        activeSynths = activeSynths.filter(s => s !== synths.main && s !== synths.harmonic);
      }, 350);
    } catch (e) {
      sustainingSynths.delete(keyId);
      activeSynths = activeSynths.filter(s => s !== synths.main && s !== synths.harmonic);
      try {
        if (synths.main && !synths.main.disposed) {
          synths.main.dispose();
        }
        if (synths.harmonic && !synths.harmonic.disposed) {
          synths.harmonic.dispose();
        }
      } catch (e2) {}
    }
  }
};

// Detener todos los sonidos activos
export const stopAllAudio = () => {
  console.log('🔇 Deteniendo todos los audios activos...');
  
  // Disponer de todos los sintetizadores activos
  activeSynths.forEach(synth => {
    try {
      synth.dispose();
    } catch (e) {
      console.warn('Error disposing synth:', e);
    }
  });
  
  // Limpiar el array y el mapa
  activeSynths = [];
  sustainingSynths.clear();
  
  // Limpiar el contexto de Tone.js
  try {
    if (Tone.Transport) {
      Tone.Transport.stop();
      Tone.Transport.cancel();
    }
  } catch (e) {
    console.warn('Error stopping Tone.Transport:', e);
  }
};
