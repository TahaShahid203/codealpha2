import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Music, Home, Search, Library, Plus } from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";
import { useQuery } from "@tanstack/react-query";
import type { Playlist } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";

export function Sidebar() {
  const [location] = useLocation();
  const { theme, toggleTheme } = useTheme();
  const { toast } = useToast();
  const [showCreatePlaylist, setShowCreatePlaylist] = useState(false);
  const [playlistName, setPlaylistName] = useState("");
  const [playlistDescription, setPlaylistDescription] = useState("");

  const { data: playlists = [] } = useQuery<Playlist[]>({
    queryKey: ["/api/playlists"],
  });

  const handleCreatePlaylist = async () => {
    if (!playlistName.trim()) {
      toast({
        title: "Error",
        description: "Playlist name is required",
        variant: "destructive",
      });
      return;
    }

    try {
      await apiRequest("POST", "/api/playlists", {
        name: playlistName.trim(),
        description: playlistDescription.trim() || null,
      });

      queryClient.invalidateQueries({ queryKey: ["/api/playlists"] });
      setShowCreatePlaylist(false);
      setPlaylistName("");
      setPlaylistDescription("");
      
      toast({
        title: "Success",
        description: "Playlist created successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create playlist",
        variant: "destructive",
      });
    }
  };

  return (
    <aside className="w-64 bg-white dark:bg-dark-surface border-r border-gray-200 dark:border-gray-700 flex flex-col">
      {/* Logo & Title */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <h1 className="text-2xl font-bold text-spotify-green flex items-center">
          <Music className="mr-3" size={24} />
          HarmonyPlayer
        </h1>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 px-4 py-6 space-y-2">
        <Link href="/">
          <a className={`flex items-center px-4 py-3 rounded-lg font-medium transition-colors ${
            location === "/" 
              ? "bg-spotify-green/10 text-spotify-green" 
              : "hover:bg-gray-100 dark:hover:bg-gray-700"
          }`}>
            <Home className="mr-3" size={20} />
            Home
          </a>
        </Link>
        <Link href="/search">
          <a className={`flex items-center px-4 py-3 rounded-lg font-medium transition-colors ${
            location === "/search" 
              ? "bg-spotify-green/10 text-spotify-green" 
              : "hover:bg-gray-100 dark:hover:bg-gray-700"
          }`}>
            <Search className="mr-3" size={20} />
            Search
          </a>
        </Link>
        <Link href="/library">
          <a className={`flex items-center px-4 py-3 rounded-lg font-medium transition-colors ${
            location === "/library" 
              ? "bg-spotify-green/10 text-spotify-green" 
              : "hover:bg-gray-100 dark:hover:bg-gray-700"
          }`}>
            <Library className="mr-3" size={20} />
            Your Library
          </a>
        </Link>
        
        {/* Playlists Section */}
        <div className="pt-6">
          <div className="flex items-center justify-between px-4 mb-4">
            <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
              Playlists
            </h3>
            <Dialog open={showCreatePlaylist} onOpenChange={setShowCreatePlaylist}>
              <DialogTrigger asChild>
                <Button variant="ghost" size="sm" className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 p-1">
                  <Plus size={16} />
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Playlist</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Playlist Name
                    </label>
                    <Input
                      value={playlistName}
                      onChange={(e) => setPlaylistName(e.target.value)}
                      placeholder="Enter playlist name"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Description (Optional)
                    </label>
                    <Textarea
                      value={playlistDescription}
                      onChange={(e) => setPlaylistDescription(e.target.value)}
                      placeholder="Enter playlist description"
                      className="mt-1"
                      rows={3}
                    />
                  </div>
                  <div className="flex justify-end space-x-2">
                    <Button variant="outline" onClick={() => setShowCreatePlaylist(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleCreatePlaylist}>
                      Create
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
          
          <div className="space-y-1">
            {playlists.map((playlist) => (
              <Link key={playlist.id} href={`/playlist/${playlist.id}`}>
                <a className="block px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
                  {playlist.name}
                </a>
              </Link>
            ))}
          </div>
        </div>
      </nav>

      {/* Theme Toggle */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600 dark:text-gray-400">Dark Mode</span>
          <button
            onClick={toggleTheme}
            className={`relative w-12 h-6 rounded-full transition-colors ${
              theme === "dark" ? "bg-spotify-green" : "bg-gray-300"
            }`}
          >
            <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
              theme === "dark" ? "translate-x-6 left-1" : "left-1"
            }`} />
          </button>
        </div>
      </div>
    </aside>
  );
}
