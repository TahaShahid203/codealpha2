import { useState } from "react";
import { Upload, Search, Grid, List, Play } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { Track } from "@shared/schema";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MusicGrid } from "@/components/MusicGrid";
import { UploadModal } from "@/components/UploadModal";
import { useMusic } from "@/contexts/MusicContext";

export default function Home() {
  const [showUpload, setShowUpload] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const { setQueue } = useMusic();

  const { data: tracks = [], isLoading } = useQuery<Track[]>({
    queryKey: ["/api/tracks"],
  });

  const { data: searchResults = [] } = useQuery<Track[]>({
    queryKey: ["/api/tracks/search", searchQuery],
    queryFn: async () => {
      if (!searchQuery.trim()) return [];
      const response = await fetch(`/api/tracks/search?q=${encodeURIComponent(searchQuery)}`);
      if (!response.ok) throw new Error('Search failed');
      return response.json();
    },
    enabled: !!searchQuery.trim(),
  });

  const { data: genreResults = [] } = useQuery<Track[]>({
    queryKey: ["/api/tracks/genre", selectedGenre],
    queryFn: async () => {
      const response = await fetch(`/api/tracks/genre/${selectedGenre}`);
      if (!response.ok) throw new Error('Failed to fetch tracks by genre');
      return response.json();
    },
    enabled: selectedGenre !== "all",
  });

  const getDisplayedTracks = () => {
    if (searchQuery.trim()) {
      return searchResults;
    }
    if (selectedGenre !== "all") {
      return genreResults;
    }
    return tracks;
  };

  const displayedTracks = getDisplayedTracks();
  const recentTracks = tracks.slice(0, 6);

  const genres = ["all", "rock", "pop", "jazz", "classical", "electronic", "hip hop", "folk", "country", "r&b", "blues", "alternative", "indie", "other"];

  const handlePlayAll = () => {
    if (displayedTracks.length > 0) {
      setQueue(displayedTracks, 0);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-spotify-green mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading your music...</p>
        </div>
      </div>
    );
  }

  return (
    <main className="flex-1 flex flex-col overflow-hidden">
      {/* Header */}
      <header className="bg-white dark:bg-dark-surface border-b border-gray-200 dark:border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Search Bar */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <Input
              type="text"
              placeholder="Search for songs, artists, albums..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-gray-100 dark:bg-gray-700 border-0 focus:ring-2 focus:ring-spotify-green"
            />
          </div>

          {/* Upload Button */}
          <Button
            onClick={() => setShowUpload(true)}
            className="ml-4 bg-spotify-green hover:bg-spotify-green/90 text-white"
          >
            <Upload className="mr-2" size={16} />
            Upload Music
          </Button>
        </div>
      </header>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {/* Recently Played */}
        {recentTracks.length > 0 && !searchQuery && selectedGenre === "all" && (
          <section className="mb-8">
            <h2 className="text-2xl font-bold mb-6">Recently Added</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {recentTracks.map((track) => (
                <div
                  key={track.id}
                  className="bg-white dark:bg-dark-card rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all cursor-pointer group"
                  onClick={() => setQueue([track], 0)}
                >
                  <div className="relative mb-3">
                    <div className="w-full aspect-square bg-gradient-to-br from-spotify-green to-purple-600 rounded-lg flex items-center justify-center">
                      <div className="text-white text-2xl font-bold opacity-70">
                        {track.title.charAt(0).toUpperCase()}
                      </div>
                    </div>
                    <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                      <div className="w-12 h-12 bg-spotify-green rounded-full flex items-center justify-center">
                        <Play className="text-white ml-1" size={20} fill="currentColor" />
                      </div>
                    </div>
                  </div>
                  <h3 className="font-semibold text-sm truncate">{track.title}</h3>
                  <p className="text-gray-500 dark:text-gray-400 text-xs truncate">{track.artist}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Your Music Library */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">Your Music Library</h2>
            <div className="flex items-center space-x-4">
              {/* Filter Dropdown */}
              <Select value={selectedGenre} onValueChange={setSelectedGenre}>
                <SelectTrigger className="w-40 bg-white dark:bg-dark-card">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {genres.map((genre) => (
                    <SelectItem key={genre} value={genre}>
                      {genre === "all" ? "All Music" : genre.charAt(0).toUpperCase() + genre.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Play All Button */}
              {displayedTracks.length > 0 && (
                <Button onClick={handlePlayAll} className="bg-spotify-green hover:bg-spotify-green/90">
                  Play All
                </Button>
              )}
              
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

          {/* Music Grid */}
          <MusicGrid tracks={displayedTracks} />
        </section>
      </div>

      {/* Upload Modal */}
      <UploadModal open={showUpload} onOpenChange={setShowUpload} />
    </main>
  );
}
