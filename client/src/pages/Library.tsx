import { useState } from "react";
import { Library as LibraryIcon, Grid, List, Play, Upload, Plus } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { Track, Playlist } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MusicGrid } from "@/components/MusicGrid";
import { UploadModal } from "@/components/UploadModal";
import { useMusic } from "@/contexts/MusicContext";

export default function Library() {
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [showUpload, setShowUpload] = useState(false);
  const { setQueue } = useMusic();

  const { data: tracks = [], isLoading: tracksLoading } = useQuery<Track[]>({
    queryKey: ["/api/tracks"],
  });

  const { data: playlists = [], isLoading: playlistsLoading } = useQuery<Playlist[]>({
    queryKey: ["/api/playlists"],
  });

  const handlePlayAll = () => {
    if (tracks.length > 0) {
      setQueue(tracks, 0);
    }
  };

  const recentTracks = tracks.slice(0, 8);
  const genres = Array.from(new Set(tracks.map(track => track.genre)));
  
  if (tracksLoading || playlistsLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-spotify-green mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading your library...</p>
        </div>
      </div>
    );
  }

  return (
    <main className="flex-1 flex flex-col overflow-hidden">
      {/* Header */}
      <header className="bg-white dark:bg-dark-surface border-b border-gray-200 dark:border-gray-700 px-6 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <LibraryIcon size={28} className="text-spotify-green" />
            <h1 className="text-3xl font-bold">Your Library</h1>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* Upload Button */}
            <Button
              onClick={() => setShowUpload(true)}
              className="bg-spotify-green hover:bg-spotify-green/90"
            >
              <Upload className="mr-2" size={16} />
              Upload Music
            </Button>
            
            {/* View Toggle */}
            <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setViewMode("grid")}
                className={`p-2 rounded-md ${viewMode === "grid" ? "bg-white dark:bg-dark-card shadow-sm" : ""}`}
              >
                <Grid size={16} />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setViewMode("list")}
                className={`p-2 rounded-md ${viewMode === "list" ? "bg-white dark:bg-dark-card shadow-sm" : ""}`}
              >
                <List size={16} />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        <Tabs defaultValue="tracks" className="w-full">
          <TabsList className="grid w-full grid-cols-3 max-w-md">
            <TabsTrigger value="tracks">All Songs</TabsTrigger>
            <TabsTrigger value="playlists">Playlists</TabsTrigger>
            <TabsTrigger value="genres">Genres</TabsTrigger>
          </TabsList>

          {/* All Songs Tab */}
          <TabsContent value="tracks" className="space-y-6 mt-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">All Songs ({tracks.length})</h2>
              {tracks.length > 0 && (
                <Button onClick={handlePlayAll} className="bg-spotify-green hover:bg-spotify-green/90">
                  <Play className="mr-2" size={16} />
                  Play All
                </Button>
              )}
            </div>
            <MusicGrid tracks={tracks} />
          </TabsContent>

          {/* Playlists Tab */}
          <TabsContent value="playlists" className="space-y-6 mt-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">Your Playlists ({playlists.length})</h2>
              <Button className="bg-spotify-green hover:bg-spotify-green/90">
                <Plus className="mr-2" size={16} />
                Create Playlist
              </Button>
            </div>
            
            {playlists.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-gray-400 text-6xl mb-4">🎵</div>
                <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-400 mb-2">
                  No playlists yet
                </h3>
                <p className="text-gray-500 dark:text-gray-500 mb-4">
                  Create your first playlist to organize your music
                </p>
                <Button className="bg-spotify-green hover:bg-spotify-green/90">
                  <Plus className="mr-2" size={16} />
                  Create Your First Playlist
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {playlists.map((playlist) => (
                  <Card 
                    key={playlist.id} 
                    className="bg-white dark:bg-dark-card hover:shadow-md transition-all group cursor-pointer"
                    onClick={() => window.history.pushState({}, '', `/playlist/${playlist.id}`)}
                  >
                    <CardContent className="p-4">
                      <div className="relative mb-4">
                        <div className="w-full aspect-square bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
                          <div className="text-white text-4xl font-bold opacity-50">
                            {playlist.name.charAt(0).toUpperCase()}
                          </div>
                        </div>
                        
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                          <Button className="w-12 h-12 bg-spotify-green hover:bg-spotify-green/90 rounded-full flex items-center justify-center hover:scale-105 transition-transform">
                            <Play className="text-white ml-1" size={20} fill="currentColor" />
                          </Button>
                        </div>
                      </div>
                      
                      <div className="space-y-1">
                        <h3 className="font-semibold text-lg">{playlist.name}</h3>
                        {playlist.description && (
                          <p className="text-gray-600 dark:text-gray-400 text-sm">{playlist.description}</p>
                        )}
                        <p className="text-xs text-gray-500">
                          {playlist.trackIds?.length || 0} songs
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Genres Tab */}
          <TabsContent value="genres" className="space-y-6 mt-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">Browse by Genre</h2>
            </div>
            
            {genres.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-gray-400 text-6xl mb-4">🎶</div>
                <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-400 mb-2">
                  No music found
                </h3>
                <p className="text-gray-500 dark:text-gray-500">
                  Upload some music to see genres
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {genres.map((genre) => {
                  const genreTracks = tracks.filter(track => track.genre.toLowerCase() === genre.toLowerCase());
                  return (
                    <Card key={genre} className="bg-white dark:bg-dark-card hover:shadow-md transition-all group cursor-pointer">
                      <CardContent className="p-4">
                        <div className="relative mb-4">
                          <div className="w-full aspect-square bg-gradient-to-br from-green-500 to-blue-600 rounded-lg flex items-center justify-center">
                            <div className="text-white text-3xl font-bold opacity-70">
                              {genre.charAt(0).toUpperCase()}
                            </div>
                          </div>
                        </div>
                        
                        <div className="space-y-1">
                          <h3 className="font-semibold">{genre}</h3>
                          <p className="text-xs text-gray-500">
                            {genreTracks.length} songs
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Upload Modal */}
      <UploadModal open={showUpload} onOpenChange={setShowUpload} />
    </main>
  );
}