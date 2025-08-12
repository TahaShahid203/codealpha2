import { useState } from "react";
import { Play, Plus, MoreHorizontal } from "lucide-react";
import type { Track } from "@shared/schema";
import { useMusic } from "@/contexts/MusicContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useQuery } from "@tanstack/react-query";
import type { Playlist } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface TrackCardProps {
  track: Track;
  showAddToPlaylist?: boolean;
}

export function TrackCard({ track, showAddToPlaylist = true }: TrackCardProps) {
  const { playTrack, currentTrack } = useMusic();
  const { toast } = useToast();
  const [showPlaylistModal, setShowPlaylistModal] = useState(false);

  const { data: playlists = [] } = useQuery<Playlist[]>({
    queryKey: ["/api/playlists"],
  });

  const isCurrentTrack = currentTrack?.id === track.id;

  const handlePlay = () => {
    playTrack(track);
  };

  const addToPlaylist = async (playlistId: string) => {
    try {
      await apiRequest("POST", `/api/playlists/${playlistId}/tracks/${track.id}`, {});
      queryClient.invalidateQueries({ queryKey: ["/api/playlists"] });
      setShowPlaylistModal(false);
      
      toast({
        title: "Success",
        description: "Track added to playlist",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add track to playlist",
        variant: "destructive",
      });
    }
  };

  return (
    <>
      <Card className="bg-white dark:bg-dark-card hover:shadow-md transition-all group cursor-pointer">
        <CardContent className="p-4">
          <div className="relative mb-4">
            {track.albumArt ? (
              <img 
                src={track.albumArt} 
                alt={`${track.album} cover`}
                className="w-full aspect-square rounded-lg object-cover"
              />
            ) : (
              <div className="w-full aspect-square bg-gradient-to-br from-spotify-green to-purple-600 rounded-lg flex items-center justify-center">
                <div className="text-white text-4xl font-bold opacity-50">
                  {track.title.charAt(0).toUpperCase()}
                </div>
              </div>
            )}
            
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
              <div className="flex items-center space-x-3">
                <Button
                  onClick={handlePlay}
                  className="w-12 h-12 bg-spotify-green hover:bg-spotify-green/90 rounded-full flex items-center justify-center hover:scale-105 transition-transform"
                >
                  <Play className="text-white ml-1" size={20} fill="currentColor" />
                </Button>
              </div>
            </div>
            
            {showAddToPlaylist && (
              <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-8 h-8 bg-black/50 hover:bg-black/70 rounded-full text-white p-0"
                    >
                      <MoreHorizontal size={16} />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onClick={() => setShowPlaylistModal(true)}>
                      <Plus className="mr-2" size={16} />
                      Add to Playlist
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            )}
          </div>
          
          <div className="space-y-1">
            <h3 className={`font-semibold text-lg ${isCurrentTrack ? 'text-spotify-green' : ''}`}>
              {track.title}
            </h3>
            <p className="text-gray-600 dark:text-gray-400">{track.artist}</p>
            <p className="text-sm text-gray-500 dark:text-gray-500">{track.album}</p>
            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-gray-500 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded-full">
                {track.genre}
              </span>
              <span className="text-xs text-gray-500">
                {Math.floor(track.duration / 60)}:{String(track.duration % 60).padStart(2, '0')}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={showPlaylistModal} onOpenChange={setShowPlaylistModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add to Playlist</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            {playlists.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No playlists available</p>
            ) : (
              playlists.map((playlist) => (
                <Button
                  key={playlist.id}
                  variant="ghost"
                  onClick={() => addToPlaylist(playlist.id)}
                  className="w-full justify-start"
                >
                  {playlist.name}
                </Button>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
