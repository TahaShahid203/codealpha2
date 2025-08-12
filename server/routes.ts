import type { Express } from "express";
import express from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import path from "path";
import { promises as fs } from "fs";
import { storage } from "./storage";
import { insertTrackSchema, insertPlaylistSchema } from "@shared/schema";

const upload = multer({
  dest: 'uploads/',
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedMimes = [
      'audio/mpeg',
      'audio/wav',
      'audio/flac',
      'audio/mp4',
      'audio/m4a',
    ];
    
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only audio files are allowed.'));
    }
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Ensure uploads directory exists
  await fs.mkdir('uploads', { recursive: true });

  // Serve uploaded files
  app.use('/api/tracks/file', express.static('uploads'));

  // Get all tracks
  app.get('/api/tracks', async (req, res) => {
    try {
      const tracks = await storage.getTracks();
      res.json(tracks);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch tracks' });
    }
  });

  // Search tracks
  app.get('/api/tracks/search', async (req, res) => {
    try {
      const { q } = req.query;
      if (!q || typeof q !== 'string') {
        return res.status(400).json({ message: 'Search query is required' });
      }
      
      const tracks = await storage.searchTracks(q);
      res.json(tracks);
    } catch (error) {
      res.status(500).json({ message: 'Failed to search tracks' });
    }
  });

  // Get tracks by genre
  app.get('/api/tracks/genre/:genre', async (req, res) => {
    try {
      const { genre } = req.params;
      const tracks = await storage.getTracksByGenre(genre);
      res.json(tracks);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch tracks by genre' });
    }
  });

  // Upload track
  app.post('/api/tracks/upload', upload.single('audio'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: 'No audio file provided' });
      }

      const { title, artist, album, genre, duration } = req.body;
      
      const trackData = insertTrackSchema.parse({
        title,
        artist,
        album,
        genre,
        duration: parseInt(duration),
        fileName: req.file.originalname,
        filePath: req.file.path,
        fileSize: req.file.size,
      });

      const track = await storage.createTrack(trackData);
      res.status(201).json(track);
    } catch (error) {
      // Clean up uploaded file on error
      if (req.file) {
        await fs.unlink(req.file.path).catch(() => {});
      }
      
      if (error instanceof Error) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: 'Failed to upload track' });
      }
    }
  });

  // Delete track
  app.delete('/api/tracks/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const track = await storage.getTrack(id);
      
      if (!track) {
        return res.status(404).json({ message: 'Track not found' });
      }

      // Delete file from filesystem
      await fs.unlink(track.filePath).catch(() => {});
      
      const deleted = await storage.deleteTrack(id);
      if (deleted) {
        res.json({ message: 'Track deleted successfully' });
      } else {
        res.status(404).json({ message: 'Track not found' });
      }
    } catch (error) {
      res.status(500).json({ message: 'Failed to delete track' });
    }
  });

  // Get all playlists
  app.get('/api/playlists', async (req, res) => {
    try {
      const playlists = await storage.getPlaylists();
      res.json(playlists);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch playlists' });
    }
  });

  // Get playlist by ID with tracks
  app.get('/api/playlists/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const playlist = await storage.getPlaylist(id);
      
      if (!playlist) {
        return res.status(404).json({ message: 'Playlist not found' });
      }

      // Get tracks for this playlist
      const tracks = await Promise.all(
        (playlist.trackIds || []).map(trackId => storage.getTrack(trackId))
      );
      
      const validTracks = tracks.filter(track => track !== undefined);
      
      res.json({ ...playlist, tracks: validTracks });
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch playlist' });
    }
  });

  // Create playlist
  app.post('/api/playlists', async (req, res) => {
    try {
      const playlistData = insertPlaylistSchema.parse(req.body);
      const playlist = await storage.createPlaylist(playlistData);
      res.status(201).json(playlist);
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: 'Failed to create playlist' });
      }
    }
  });

  // Update playlist
  app.patch('/api/playlists/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      const playlist = await storage.updatePlaylist(id, updates);
      if (playlist) {
        res.json(playlist);
      } else {
        res.status(404).json({ message: 'Playlist not found' });
      }
    } catch (error) {
      res.status(500).json({ message: 'Failed to update playlist' });
    }
  });

  // Delete playlist
  app.delete('/api/playlists/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deletePlaylist(id);
      
      if (deleted) {
        res.json({ message: 'Playlist deleted successfully' });
      } else {
        res.status(404).json({ message: 'Playlist not found' });
      }
    } catch (error) {
      res.status(500).json({ message: 'Failed to delete playlist' });
    }
  });

  // Add track to playlist
  app.post('/api/playlists/:id/tracks/:trackId', async (req, res) => {
    try {
      const { id, trackId } = req.params;
      const success = await storage.addTrackToPlaylist(id, trackId);
      
      if (success) {
        res.json({ message: 'Track added to playlist' });
      } else {
        res.status(400).json({ message: 'Failed to add track to playlist' });
      }
    } catch (error) {
      res.status(500).json({ message: 'Failed to add track to playlist' });
    }
  });

  // Remove track from playlist
  app.delete('/api/playlists/:id/tracks/:trackId', async (req, res) => {
    try {
      const { id, trackId } = req.params;
      const success = await storage.removeTrackFromPlaylist(id, trackId);
      
      if (success) {
        res.json({ message: 'Track removed from playlist' });
      } else {
        res.status(400).json({ message: 'Failed to remove track from playlist' });
      }
    } catch (error) {
      res.status(500).json({ message: 'Failed to remove track from playlist' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
