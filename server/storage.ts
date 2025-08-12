import { type User, type InsertUser, type Track, type InsertTrack, type Playlist, type InsertPlaylist } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getTracks(): Promise<Track[]>;
  getTrack(id: string): Promise<Track | undefined>;
  createTrack(track: InsertTrack): Promise<Track>;
  deleteTrack(id: string): Promise<boolean>;
  searchTracks(query: string): Promise<Track[]>;
  getTracksByGenre(genre: string): Promise<Track[]>;
  
  getPlaylists(): Promise<Playlist[]>;
  getPlaylist(id: string): Promise<Playlist | undefined>;
  createPlaylist(playlist: InsertPlaylist): Promise<Playlist>;
  updatePlaylist(id: string, playlist: Partial<Playlist>): Promise<Playlist | undefined>;
  deletePlaylist(id: string): Promise<boolean>;
  addTrackToPlaylist(playlistId: string, trackId: string): Promise<boolean>;
  removeTrackFromPlaylist(playlistId: string, trackId: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private tracks: Map<string, Track>;
  private playlists: Map<string, Playlist>;

  constructor() {
    this.users = new Map();
    this.tracks = new Map();
    this.playlists = new Map();
    
    // Add three default tracks
    this.initializeDefaultTracks();
  }
  
  private initializeDefaultTracks() {
    const defaultTracks = [
      {
        id: "default-1",
        title: "Sunrise Melody",
        artist: "Morning Echoes",
        album: "Dawn Chronicles",
        genre: "Pop",
        year: 2024,
        duration: 240,
        fileName: "sunrise-melody.mp3",
        filePath: "uploads/default-1.mp3",
        fileSize: 3840000,
        albumArt: "/api/placeholder-art/1",
        uploadedAt: new Date("2024-01-15T08:30:00Z")
      },
      {
        id: "default-2", 
        title: "Ocean Waves",
        artist: "Blue Horizon",
        album: "Coastal Dreams",
        genre: "Electronic",
        year: 2023,
        duration: 195,
        fileName: "ocean-waves.mp3",
        filePath: "uploads/default-2.mp3",
        fileSize: 3120000,
        albumArt: "/api/placeholder-art/2",
        uploadedAt: new Date("2024-01-14T14:20:00Z")
      },
      {
        id: "default-3",
        title: "Mountain High",
        artist: "Alpine Sound",
        album: "Peak Experience",
        genre: "Rock",
        year: 2024,
        duration: 285,
        fileName: "mountain-high.mp3",
        filePath: "uploads/default-3.mp3", 
        fileSize: 4560000,
        albumArt: "/api/placeholder-art/3",
        uploadedAt: new Date("2024-01-13T19:45:00Z")
      }
    ];
    
    defaultTracks.forEach(track => {
      this.tracks.set(track.id, track);
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getTracks(): Promise<Track[]> {
    return Array.from(this.tracks.values()).sort((a, b) => 
      new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
    );
  }

  async getTrack(id: string): Promise<Track | undefined> {
    return this.tracks.get(id);
  }

  async createTrack(insertTrack: InsertTrack): Promise<Track> {
    const id = randomUUID();
    const track: Track = { 
      ...insertTrack, 
      id,
      year: insertTrack.year ?? null,
      albumArt: insertTrack.albumArt ?? null,
      uploadedAt: new Date() 
    };
    this.tracks.set(id, track);
    return track;
  }

  async deleteTrack(id: string): Promise<boolean> {
    return this.tracks.delete(id);
  }

  async searchTracks(query: string): Promise<Track[]> {
    const lowerQuery = query.toLowerCase();
    return Array.from(this.tracks.values()).filter(track =>
      track.title.toLowerCase().includes(lowerQuery) ||
      track.artist.toLowerCase().includes(lowerQuery) ||
      track.album.toLowerCase().includes(lowerQuery)
    );
  }

  async getTracksByGenre(genre: string): Promise<Track[]> {
    if (genre === 'all') {
      return this.getTracks();
    }
    return Array.from(this.tracks.values()).filter(track =>
      track.genre.toLowerCase() === genre.toLowerCase()
    );
  }

  async getPlaylists(): Promise<Playlist[]> {
    return Array.from(this.playlists.values()).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getPlaylist(id: string): Promise<Playlist | undefined> {
    return this.playlists.get(id);
  }

  async createPlaylist(insertPlaylist: InsertPlaylist): Promise<Playlist> {
    const id = randomUUID();
    const playlist: Playlist = { 
      ...insertPlaylist, 
      id, 
      createdAt: new Date(),
      trackIds: insertPlaylist.trackIds || [],
      description: insertPlaylist.description || null,
      coverImage: insertPlaylist.coverImage ?? null
    };
    this.playlists.set(id, playlist);
    return playlist;
  }

  async updatePlaylist(id: string, updateData: Partial<Playlist>): Promise<Playlist | undefined> {
    const playlist = this.playlists.get(id);
    if (!playlist) return undefined;
    
    const updated = { ...playlist, ...updateData };
    this.playlists.set(id, updated);
    return updated;
  }

  async deletePlaylist(id: string): Promise<boolean> {
    return this.playlists.delete(id);
  }

  async addTrackToPlaylist(playlistId: string, trackId: string): Promise<boolean> {
    const playlist = this.playlists.get(playlistId);
    if (!playlist || !this.tracks.has(trackId)) return false;
    
    const trackIds = playlist.trackIds || [];
    if (!trackIds.includes(trackId)) {
      playlist.trackIds = [...trackIds, trackId];
    }
    return true;
  }

  async removeTrackFromPlaylist(playlistId: string, trackId: string): Promise<boolean> {
    const playlist = this.playlists.get(playlistId);
    if (!playlist) return false;
    
    playlist.trackIds = (playlist.trackIds || []).filter(id => id !== trackId);
    return true;
  }
}

export const storage = new MemStorage();
