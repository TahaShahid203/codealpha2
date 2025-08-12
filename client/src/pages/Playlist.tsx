import { useParams } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Play, MoreHorizontal, Trash2, Plus, Music } from "lucide-react";
import type { Playlist, Track } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { TrackCard } from "@/components/TrackCard";
import { useMusic } from "@/contexts/MusicContext";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function Playlist() {
  const { id } = useParams();
  const { setQueue } = useMusic();
  const { toast } = useToast();

  const { data: playlist, isLoading } = useQuery<Playlist>({
    queryKey: ["/api/playlists", id],
    queryFn: async () => {
      const response = await fetch(`/api/playlists/${id}`);
      if (!response.ok) throw new Error('Playlist not found');
      return response.json();
    },
  });

  const { data: allTracks = [] } = useQuery<Track[]>({
    queryKey: ["/api/tracks"],
  });

  const deletePlaylistMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/playlists/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete playlist');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/playlists"] });
      toast({
        title: "Playlist deleted",
        description: "Your playlist has been removed successfully.",
      });
      // Navigate back to library
      window.history.pushState({}, '', '/library');
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete playlist. Please try again.",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-spotify-green mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading playlist...</p>
        </div>
      </div>
    );
  }

  if (!playlist) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="text-gray-400 text-6xl mb-4">🎵</div>
          <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-400 mb-2">
            Playlist not found
          </h3>
          <p className="text-gray-500 dark:text-gray-500">
            This playlist may have been deleted or doesn't exist
          </p>
        </div>
      </div>
    );
  }

  const playlistTracks = playlist.trackIds 
    ? allTracks.filter(track => playlist.trackIds!.includes(track.id))
    : [];

  const handlePlayAll = () => {
    if (playlistTracks.length > 0) {
      setQueue(playlistTracks, 0);
    }
  };

  const handleDeletePlaylist = () => {
    if (window.confirm('Are you sure you want to delete this playlist? This action cannot be undone.')) {
      deletePlaylistMutation.mutate();
    }
  };

  return (
    <main className="flex-1 flex flex-col overflow-hidden">
      {/* Playlist Header */}
      <header className="bg-gradient-to-b from-indigo-600 to-indigo-800 text-white px-6 py-8">
        <div className="flex items-end space-x-6">
          {/* Playlist Cover */}
          <div className="flex-shrink-0">
            {playlist.coverImage ? (
              <img 
                src={playlist.coverImage} 
                alt={playlist.name}
                className="w-48 h-48 rounded-lg shadow-2xl object-cover"
              />
            ) : (
              <div className="w-48 h-48 bg-gradient-to-br from-purple-500 to-pink-600 rounded-lg shadow-2xl flex items-center justify-center">
                <Music size={64} className="text-white opacity-70" />
              </div>
            )}
          </div>

          {/* Playlist Info */}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-indigo-200 mb-2">PLAYLIST</p>
            <h1 className="text-4xl md:text-6xl font-bold mb-4 truncate">{playlist.name}</h1>
            {playlist.description && (
              <p className="text-indigo-100 text-lg mb-4">{playlist.description}</p>
            )}
            <div className="flex items-center space-x-4 text-indigo-200">
              <span>{playlistTracks.length} songs</span>
              {playlistTracks.length > 0 && (
                <span>
                  {Math.floor(playlistTracks.reduce((acc, track) => acc + track.duration, 0) / 60)} min
                </span>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Controls */}
      <div className="bg-white dark:bg-dark-surface px-6 py-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center space-x-4">
          {playlistTracks.length > 0 ? (
            <Button 
              onClick={handlePlayAll}
              className="w-14 h-14 bg-spotify-green hover:bg-spotify-green/90 rounded-full flex items-center justify-center hover:scale-105 transition-transform"
            >
              <Play className="text-white ml-1" size={24} fill="currentColor" />
            </Button>
          ) : null}
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100">
                <MoreHorizontal size={20} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem onClick={handleDeletePlaylist} className="text-red-600 hover:text-red-700">
                <Trash2 className="mr-2" size={16} />
                Delete Playlist
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Track List */}
      <div className="flex-1 overflow-y-auto p-6">
        {playlistTracks.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-gray-400 text-6xl mb-6">🎵</div>
            <h3 className="text-2xl font-semibold text-gray-600 dark:text-gray-400 mb-2">
              No songs in this playlist
            </h3>
            <p className="text-gray-500 dark:text-gray-500 mb-6">
              Add some songs to get started
            </p>
            <Button className="bg-spotify-green hover:bg-spotify-green/90">
              <Plus className="mr-2" size={16} />
              Add Songs
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
            {playlistTracks.map((track) => (
              <TrackCard 
                key={track.id} 
                track={track}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}