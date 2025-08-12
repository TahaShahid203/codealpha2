import { createContext, useContext, useState, useRef, useEffect } from "react";
import type { Track } from "@shared/schema";

interface MusicContextType {
  // Playback state
  currentTrack: Track | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  isLoading: boolean;

  // Playback controls
  playTrack: (track: Track) => void;
  togglePlayPause: () => void;
  seekTo: (time: number) => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;

  // Playlist state
  queue: Track[];
  currentIndex: number;
  shuffle: boolean;
  repeat: "off" | "one" | "all";

  // Playlist controls
  setQueue: (tracks: Track[], startIndex?: number) => void;
  nextTrack: () => void;
  previousTrack: () => void;
  toggleShuffle: () => void;
  toggleRepeat: () => void;
}

const MusicContext = createContext<MusicContextType | undefined>(undefined);

export function MusicProvider({ children }: { children: React.ReactNode }) {
  const audioRef = useRef<HTMLAudioElement>(new Audio());
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.7);
  const [isMuted, setIsMuted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [queue, setQueueState] = useState<Track[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState<"off" | "one" | "all">("off");

  const audio = audioRef.current;

  // Set up audio event listeners
  useEffect(() => {
    const updateTime = () => setCurrentTime(audio.currentTime);
    const updateDuration = () => setDuration(audio.duration || 0);
    const handleEnded = () => {
      if (repeat === "one") {
        audio.currentTime = 0;
        audio.play();
      } else {
        nextTrack();
      }
    };
    const handleLoadStart = () => setIsLoading(true);
    const handleCanPlay = () => setIsLoading(false);
    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);

    audio.addEventListener("timeupdate", updateTime);
    audio.addEventListener("durationchange", updateDuration);
    audio.addEventListener("ended", handleEnded);
    audio.addEventListener("loadstart", handleLoadStart);
    audio.addEventListener("canplay", handleCanPlay);
    audio.addEventListener("play", handlePlay);
    audio.addEventListener("pause", handlePause);

    return () => {
      audio.removeEventListener("timeupdate", updateTime);
      audio.removeEventListener("durationchange", updateDuration);
      audio.removeEventListener("ended", handleEnded);
      audio.removeEventListener("loadstart", handleLoadStart);
      audio.removeEventListener("canplay", handleCanPlay);
      audio.removeEventListener("play", handlePlay);
      audio.removeEventListener("pause", handlePause);
    };
  }, [audio, repeat]);

  // Update audio volume and mute state
  useEffect(() => {
    audio.volume = isMuted ? 0 : volume;
  }, [audio, volume, isMuted]);

  const playTrack = (track: Track) => {
    setCurrentTrack(track);
    
    // For demo tracks that don't have actual files, simulate playback
    if (track.id.startsWith('default-')) {
      setIsPlaying(true);
      setDuration(track.duration);
      setCurrentTime(0);
      
      // Simulate time progression for demo tracks
      const interval = setInterval(() => {
        setCurrentTime(prev => {
          if (prev >= track.duration) {
            setIsPlaying(false);
            clearInterval(interval);
            return prev;
          }
          return prev + 1;
        });
      }, 1000);
      
      return;
    }
    
    audio.src = `/api/tracks/file/${track.fileName}`;
    audio.play().catch(console.error);
  };

  const togglePlayPause = () => {
    if (!currentTrack) return;
    
    // Handle demo tracks
    if (currentTrack.id.startsWith('default-')) {
      setIsPlaying(!isPlaying);
      return;
    }
    
    if (isPlaying) {
      audio.pause();
    } else {
      audio.play().catch(console.error);
    }
  };

  const seekTo = (time: number) => {
    audio.currentTime = time;
  };

  const setVolume = (newVolume: number) => {
    setVolumeState(newVolume);
    setIsMuted(false);
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  const setQueue = (tracks: Track[], startIndex = 0) => {
    setQueueState(tracks);
    setCurrentIndex(startIndex);
    if (tracks[startIndex]) {
      playTrack(tracks[startIndex]);
    }
  };

  const getNextIndex = () => {
    if (queue.length === 0) return 0;
    
    if (shuffle) {
      let randomIndex;
      do {
        randomIndex = Math.floor(Math.random() * queue.length);
      } while (randomIndex === currentIndex && queue.length > 1);
      return randomIndex;
    }
    
    return (currentIndex + 1) % queue.length;
  };

  const getPreviousIndex = () => {
    if (queue.length === 0) return 0;
    
    if (shuffle) {
      let randomIndex;
      do {
        randomIndex = Math.floor(Math.random() * queue.length);
      } while (randomIndex === currentIndex && queue.length > 1);
      return randomIndex;
    }
    
    return currentIndex === 0 ? queue.length - 1 : currentIndex - 1;
  };

  const nextTrack = () => {
    if (queue.length === 0) return;
    
    const nextIndex = getNextIndex();
    setCurrentIndex(nextIndex);
    playTrack(queue[nextIndex]);
  };

  const previousTrack = () => {
    if (queue.length === 0) return;
    
    const prevIndex = getPreviousIndex();
    setCurrentIndex(prevIndex);
    playTrack(queue[prevIndex]);
  };

  const toggleShuffle = () => {
    setShuffle(!shuffle);
  };

  const toggleRepeat = () => {
    setRepeat((current) => {
      switch (current) {
        case "off": return "all";
        case "all": return "one";
        case "one": return "off";
        default: return "off";
      }
    });
  };

  const formatTime = (seconds: number) => {
    if (!seconds || !isFinite(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <MusicContext.Provider
      value={{
        currentTrack,
        isPlaying,
        currentTime,
        duration,
        volume,
        isMuted,
        isLoading,
        playTrack,
        togglePlayPause,
        seekTo,
        setVolume,
        toggleMute,
        queue,
        currentIndex,
        shuffle,
        repeat,
        setQueue,
        nextTrack,
        previousTrack,
        toggleShuffle,
        toggleRepeat,
      }}
    >
      {children}
    </MusicContext.Provider>
  );
}

export function useMusic() {
  const context = useContext(MusicContext);
  if (context === undefined) {
    throw new Error("useMusic must be used within a MusicProvider");
  }
  return context;
}

export const formatTime = (seconds: number) => {
  if (!seconds || !isFinite(seconds)) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
};
