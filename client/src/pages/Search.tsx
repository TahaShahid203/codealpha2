import { useState, useEffect } from "react";
import { Search as SearchIcon, Filter } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { Track } from "@shared/schema";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MusicGrid } from "@/components/MusicGrid";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function Search() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("all");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const { data: allTracks = [] } = useQuery<Track[]>({
    queryKey: ["/api/tracks"],
  });

  const { data: searchResults = [] } = useQuery<Track[]>({
    queryKey: ["/api/tracks/search", debouncedQuery],
    queryFn: async () => {
      if (!debouncedQuery.trim()) return [];
      const response = await fetch(`/api/tracks/search?q=${encodeURIComponent(debouncedQuery)}`);
      if (!response.ok) throw new Error('Search failed');
      return response.json();
    },
    enabled: !!debouncedQuery.trim(),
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
    if (debouncedQuery.trim()) {
      return searchResults;
    }
    if (selectedGenre !== "all") {
      return genreResults;
    }
    return allTracks;
  };

  const displayedTracks = getDisplayedTracks();
  const genres = ["all", "rock", "pop", "jazz", "classical", "electronic", "hip hop", "folk", "country", "r&b", "blues", "alternative", "indie", "other"];

  // Get unique artists and albums for suggestions
  const uniqueArtists = Array.from(new Set(allTracks.map(track => track.artist))).slice(0, 8);
  const uniqueAlbums = Array.from(new Set(allTracks.map(track => track.album))).slice(0, 6);

  return (
    <main className="flex-1 flex flex-col overflow-hidden">
      {/* Header */}
      <header className="bg-white dark:bg-dark-surface border-b border-gray-200 dark:border-gray-700 px-6 py-6">
        <div className="max-w-4xl">
          <h1 className="text-3xl font-bold mb-4">Search</h1>
          
          {/* Search Bar */}
          <div className="relative mb-4">
            <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <Input
              type="text"
              placeholder="What do you want to listen to?"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 text-lg h-12 bg-white dark:bg-dark-card border-gray-200 dark:border-gray-600 focus:ring-2 focus:ring-spotify-green"
            />
          </div>

          {/* Filters */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Filter size={16} className="text-gray-500" />
              <span className="text-sm text-gray-600 dark:text-gray-400">Filter by genre:</span>
            </div>
            <Select value={selectedGenre} onValueChange={setSelectedGenre}>
              <SelectTrigger className="w-40 bg-white dark:bg-dark-card">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {genres.map((genre) => (
                  <SelectItem key={genre} value={genre}>
                    {genre === "all" ? "All Genres" : genre.charAt(0).toUpperCase() + genre.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {/* Search Results */}
        {debouncedQuery.trim() && (
          <section className="mb-8">
            <h2 className="text-xl font-bold mb-4">
              Search Results for "{debouncedQuery}" ({displayedTracks.length})
            </h2>
            <MusicGrid tracks={displayedTracks} />
          </section>
        )}

        {/* Genre Filter Results */}
        {!debouncedQuery.trim() && selectedGenre !== "all" && (
          <section className="mb-8">
            <h2 className="text-xl font-bold mb-4">
              {selectedGenre.charAt(0).toUpperCase() + selectedGenre.slice(1)} Music ({displayedTracks.length})
            </h2>
            <MusicGrid tracks={displayedTracks} />
          </section>
        )}

        {/* Browse Categories - Show when no active search */}
        {!debouncedQuery.trim() && selectedGenre === "all" && (
          <div className="space-y-8">
            {/* Recent Searches - Placeholder for now */}
            <section>
              <h2 className="text-xl font-bold mb-4">Browse All</h2>
              <MusicGrid tracks={displayedTracks} />
            </section>

            {/* Browse by Artist */}
            {uniqueArtists.length > 0 && (
              <section>
                <h2 className="text-xl font-bold mb-4">Browse by Artist</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4">
                  {uniqueArtists.map((artist) => (
                    <Card key={artist} className="cursor-pointer hover:shadow-md transition-all">
                      <CardContent className="p-4">
                        <div className="w-full aspect-square bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center mb-3">
                          <div className="text-white text-2xl font-bold">
                            {artist.charAt(0).toUpperCase()}
                          </div>
                        </div>
                        <h3 className="font-semibold text-sm truncate">{artist}</h3>
                        <p className="text-gray-500 dark:text-gray-400 text-xs">Artist</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </section>
            )}

            {/* Browse by Album */}
            {uniqueAlbums.length > 0 && (
              <section>
                <h2 className="text-xl font-bold mb-4">Browse by Album</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
                  {uniqueAlbums.map((album) => (
                    <Card key={album} className="cursor-pointer hover:shadow-md transition-all">
                      <CardContent className="p-4">
                        <div className="w-full aspect-square bg-gradient-to-br from-blue-500 to-teal-500 rounded-lg flex items-center justify-center mb-3">
                          <div className="text-white text-2xl font-bold">
                            {album.charAt(0).toUpperCase()}
                          </div>
                        </div>
                        <h3 className="font-semibold text-sm truncate">{album}</h3>
                        <p className="text-gray-500 dark:text-gray-400 text-xs">Album</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {/* No Results */}
        {debouncedQuery.trim() && displayedTracks.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-400 mb-2">
              No results found
            </h3>
            <p className="text-gray-500 dark:text-gray-500">
              Try searching for something else or browse all music
            </p>
          </div>
        )}
      </div>
    </main>
  );
}