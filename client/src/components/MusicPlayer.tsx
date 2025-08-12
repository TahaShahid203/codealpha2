import { Heart, Shuffle, SkipBack, Play, Pause, SkipForward, Repeat, List, Volume2, VolumeX } from "lucide-react";
import { useMusic, formatTime } from "@/contexts/MusicContext";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Card } from "@/components/ui/card";

export function MusicPlayer() {
  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    togglePlayPause,
    seekTo,
    setVolume,
    toggleMute,
    nextTrack,
    previousTrack,
    shuffle,
    repeat,
    toggleShuffle,
    toggleRepeat,
  } = useMusic();

  if (!currentTrack) {
    return null;
  }

  const handleSeek = (value: number[]) => {
    seekTo((value[0] / 100) * duration);
  };

  const handleVolumeChange = (value: number[]) => {
    setVolume(value[0] / 100);
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <Card className="fixed bottom-0 left-0 right-0 bg-white dark:bg-dark-surface border-t border-gray-200 dark:border-gray-700 px-4 py-3 z-50">
      <div className="flex items-center justify-between max-w-screen-xl mx-auto">
        {/* Current Track Info */}
        <div className="flex items-center space-x-3 flex-1 min-w-0">
          {currentTrack.albumArt ? (
            <img 
              src={currentTrack.albumArt} 
              alt={`${currentTrack.album} cover`}
              className="w-14 h-14 rounded-lg object-cover"
            />
          ) : (
            <div className="w-14 h-14 bg-gradient-to-br from-spotify-green to-purple-600 rounded-lg flex items-center justify-center">
              <div className="text-white text-lg font-bold">
                {currentTrack.title.charAt(0).toUpperCase()}
              </div>
            </div>
          )}
          <div className="min-w-0 flex-1">
            <h4 className="font-semibold text-sm truncate text-spotify-green">
              {currentTrack.title}
            </h4>
            <p className="text-gray-500 dark:text-gray-400 text-xs truncate">
              {currentTrack.artist}
            </p>
          </div>
          <Button variant="ghost" size="sm" className="text-gray-400 hover:text-red-500">
            <Heart size={20} />
          </Button>
        </div>

        {/* Player Controls */}
        <div className="flex items-center space-x-6 flex-1 justify-center">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleShuffle}
              className={`transition-colors ${
                shuffle ? "text-spotify-green" : "text-gray-400 hover:text-white"
              }`}
            >
              <Shuffle size={16} />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={previousTrack}
              className="text-gray-400 hover:text-white"
            >
              <SkipBack size={20} />
            </Button>
            <Button
              onClick={togglePlayPause}
              className="w-12 h-12 bg-spotify-green hover:bg-spotify-green/90 rounded-full flex items-center justify-center hover:scale-105 transition-transform"
            >
              {isPlaying ? (
                <Pause className="text-white" size={20} />
              ) : (
                <Play className="text-white ml-1" size={20} fill="currentColor" />
              )}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={nextTrack}
              className="text-gray-400 hover:text-white"
            >
              <SkipForward size={20} />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleRepeat}
              className={`transition-colors ${
                repeat !== "off" ? "text-spotify-green" : "text-gray-400 hover:text-white"
              }`}
            >
              <Repeat size={16} />
              {repeat === "one" && (
                <span className="absolute -top-1 -right-1 w-2 h-2 bg-spotify-green rounded-full" />
              )}
            </Button>
          </div>

          {/* Progress Bar */}
          <div className="flex items-center space-x-3 w-full max-w-md">
            <span className="text-xs text-gray-500 w-10 text-right">
              {formatTime(currentTime)}
            </span>
            <div className="flex-1">
              <Slider
                value={[progress]}
                onValueChange={handleSeek}
                max={100}
                step={0.1}
                className="cursor-pointer"
              />
            </div>
            <span className="text-xs text-gray-500 w-10">
              {formatTime(duration)}
            </span>
          </div>
        </div>

        {/* Volume & Additional Controls */}
        <div className="flex items-center space-x-3 flex-1 justify-end">
          <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white">
            <List size={16} />
          </Button>
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleMute}
              className="text-gray-400 hover:text-white"
            >
              {isMuted || volume === 0 ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </Button>
            <div className="w-20">
              <Slider
                value={[isMuted ? 0 : volume * 100]}
                onValueChange={handleVolumeChange}
                max={100}
                step={1}
                className="cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
