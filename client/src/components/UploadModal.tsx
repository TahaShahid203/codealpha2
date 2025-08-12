import { useState, useCallback } from "react";
import { Upload, X, FileAudio } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";

interface UploadModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface FileWithMetadata {
  file: File;
  title: string;
  artist: string;
  album: string;
  genre: string;
}

export function UploadModal({ open, onOpenChange }: UploadModalProps) {
  const [files, setFiles] = useState<FileWithMetadata[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const { toast } = useToast();

  const genres = [
    "Rock", "Pop", "Jazz", "Classical", "Electronic", "Hip Hop",
    "Folk", "Country", "R&B", "Blues", "Alternative", "Indie", "Other"
  ];

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const droppedFiles = Array.from(e.dataTransfer.files).filter(file => 
      file.type.startsWith('audio/')
    );
    
    const newFiles = droppedFiles.map(file => ({
      file,
      title: file.name.replace(/\.[^/.]+$/, ""), // Remove extension
      artist: "",
      album: "",
      genre: "Other"
    }));
    
    setFiles(prev => [...prev, ...newFiles]);
  }, []);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files ? Array.from(e.target.files) : [];
    const audioFiles = selectedFiles.filter(file => file.type.startsWith('audio/'));
    
    const newFiles = audioFiles.map(file => ({
      file,
      title: file.name.replace(/\.[^/.]+$/, ""),
      artist: "",
      album: "",
      genre: "Other"
    }));
    
    setFiles(prev => [...prev, ...newFiles]);
    e.target.value = "";
  }, []);

  const updateFileMetadata = (index: number, field: keyof Omit<FileWithMetadata, 'file'>, value: string) => {
    setFiles(prev => prev.map((file, i) => 
      i === index ? { ...file, [field]: value } : file
    ));
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (files.length === 0) return;

    // Validate metadata
    for (const file of files) {
      if (!file.title.trim() || !file.artist.trim()) {
        toast({
          title: "Error",
          description: "Please fill in title and artist for all files",
          variant: "destructive",
        });
        return;
      }
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      let completed = 0;
      
      for (const fileData of files) {
        const formData = new FormData();
        formData.append('audio', fileData.file);
        formData.append('title', fileData.title);
        formData.append('artist', fileData.artist);
        formData.append('album', fileData.album || 'Unknown Album');
        formData.append('genre', fileData.genre);
        
        // Get duration from audio file
        const duration = await getAudioDuration(fileData.file);
        formData.append('duration', Math.floor(duration).toString());

        const response = await fetch('/api/tracks/upload', {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.message || 'Upload failed');
        }

        completed++;
        setUploadProgress((completed / files.length) * 100);
      }

      queryClient.invalidateQueries({ queryKey: ["/api/tracks"] });
      
      toast({
        title: "Success",
        description: `${files.length} track(s) uploaded successfully`,
      });
      
      setFiles([]);
      onOpenChange(false);
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Upload failed",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const getAudioDuration = (file: File): Promise<number> => {
    return new Promise((resolve) => {
      const audio = new Audio();
      audio.onloadedmetadata = () => {
        resolve(audio.duration || 0);
      };
      audio.onerror = () => resolve(0);
      audio.src = URL.createObjectURL(file);
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <Upload className="mr-2" size={20} />
            Upload Music
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Drop Zone */}
          <div
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            onDragEnter={(e) => e.preventDefault()}
            className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center hover:border-spotify-green transition-colors cursor-pointer"
          >
            <FileAudio className="mx-auto text-gray-400 mb-4" size={48} />
            <p className="text-lg font-medium mb-2">Drop your music files here</p>
            <p className="text-gray-500 text-sm mb-4">Supports MP3, WAV, FLAC, M4A</p>
            <Button
              type="button"
              onClick={() => document.getElementById('file-input')?.click()}
              className="bg-spotify-green hover:bg-spotify-green/90"
            >
              Select Files
            </Button>
            <input
              id="file-input"
              type="file"
              multiple
              accept="audio/*"
              onChange={handleFileSelect}
              className="hidden"
            />
          </div>

          {/* File List */}
          {files.length > 0 && (
            <div className="space-y-4">
              <h3 className="font-semibold">Files to Upload</h3>
              {files.map((fileData, index) => (
                <div key={index} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-medium truncate">{fileData.file.name}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeFile(index)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <X size={16} />
                    </Button>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor={`title-${index}`}>Title *</Label>
                      <Input
                        id={`title-${index}`}
                        value={fileData.title}
                        onChange={(e) => updateFileMetadata(index, 'title', e.target.value)}
                        placeholder="Song title"
                      />
                    </div>
                    <div>
                      <Label htmlFor={`artist-${index}`}>Artist *</Label>
                      <Input
                        id={`artist-${index}`}
                        value={fileData.artist}
                        onChange={(e) => updateFileMetadata(index, 'artist', e.target.value)}
                        placeholder="Artist name"
                      />
                    </div>
                    <div>
                      <Label htmlFor={`album-${index}`}>Album</Label>
                      <Input
                        id={`album-${index}`}
                        value={fileData.album}
                        onChange={(e) => updateFileMetadata(index, 'album', e.target.value)}
                        placeholder="Album name"
                      />
                    </div>
                    <div>
                      <Label htmlFor={`genre-${index}`}>Genre</Label>
                      <Select
                        value={fileData.genre}
                        onValueChange={(value) => updateFileMetadata(index, 'genre', value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {genres.map((genre) => (
                            <SelectItem key={genre} value={genre}>
                              {genre}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Upload Progress */}
          {uploading && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">Uploading...</span>
                <span className="text-sm text-gray-600 dark:text-gray-400">{Math.round(uploadProgress)}%</span>
              </div>
              <Progress value={uploadProgress} />
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => onOpenChange(false)} disabled={uploading}>
              Cancel
            </Button>
            <Button 
              onClick={handleUpload} 
              disabled={files.length === 0 || uploading}
              className="bg-spotify-green hover:bg-spotify-green/90"
            >
              {uploading ? "Uploading..." : `Upload ${files.length} file(s)`}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
