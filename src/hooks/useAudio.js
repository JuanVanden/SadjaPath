export default function useAudio() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrack, setCurrentTrack] = useState(null);
  const audioRef = useRef(new Audio());

  const play = (track) => {
    if (currentTrack !== track) {
      audioRef.current.src = track;
      setCurrentTrack(track);
    }
    audioRef.current.play();
    setIsPlaying(true);
  };

  const pause = () => {
    audioRef.current.pause();
    setIsPlaying(false);
  };

  const togglePlayPause = (track) => {
    if (isPlaying) {
      pause();
    } else {
      play(track);
    }
  };

  useEffect(() => {
    return () => {
      audioRef.current.pause();
      audioRef.current.src = '';
    };
  }, []);

  return {
    isPlaying,
    play,
    pause,
    togglePlayPause,
  };
}