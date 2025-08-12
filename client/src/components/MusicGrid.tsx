import type { Track } from "@shared/schema";
import { TrackCard } from "./TrackCard";

interface MusicGridProps {
  tracks: Track[];
  onTrackSelect?: (track: Track) => void;
}

export function MusicGrid({ tracks, onTrackSelect }: MusicGridProps) {
  if (tracks.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-400 text-6xl mb-4">🎵</div>
        <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-400 mb-2">
          No music found
        </h3>
        <p className="text-gray-500 dark:text-gray-500">
          Upload some music files to get started
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {tracks.map((track) => (
        <TrackCard
          key={track.id}
          track={track}
          showAddToPlaylist={true}
        />
      ))}
    </div>
  );
}
