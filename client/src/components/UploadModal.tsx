import { useState } from "react";
import { Upload, X, Music, Image } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const uploadSchema = z.object({
  title: z.string().min(1, "Title is required"),
  artist: z.string().min(1, "Artist is required"),
  album: z.string().min(1, "Album is required"),
  genre: z.string().min(1, "Genre is required"),
  year: z.number().int().min(1900).max(new Date().getFullYear()).optional(),
});

type UploadFormData = z.infer<typeof uploadSchema>;

interface UploadModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const genres = [
  "rock", "pop", "jazz", "classical", "electronic", "hip hop", 
  "folk", "country", "r&b", "blues", "alternative", "indie", "other"
];

export function UploadModal({ open, onOpenChange }: UploadModalProps) {
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [artworkFile, setArtworkFile] = useState<File | null>(null);
  const [artworkPreview, setArtworkPreview] = useState<string | null>(null);
  const { toast } = useToast();

  const form = useForm<UploadFormData>({
    resolver: zodResolver(uploadSchema),
    defaultValues: {
      title: "",
      artist: "",
      album: "",
      genre: "",
    },
  });

  const uploadMutation = useMutation({
    mutationFn: async (data: UploadFormData & { audioFile: File; artworkFile?: File }) => {
      const formData = new FormData();
      formData.append("audio", data.audioFile);
      if (data.artworkFile) {
        formData.append("artwork", data.artworkFile);
      }
      formData.append("title", data.title);
      formData.append("artist", data.artist);
      formData.append("album", data.album);
      formData.append("genre", data.genre);
      if (data.year) {
        formData.append("year", data.year.toString());
      }

      const response = await fetch("/api/tracks/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(error || "Upload failed");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tracks"] });
      toast({
        title: "Success!",
        description: "Your music has been uploaded successfully.",
      });
      handleClose();
    },
    onError: (error) => {
      toast({
        title: "Upload failed",
        description: error.message || "There was an error uploading your music.",
        variant: "destructive",
      });
    },
  });

  const handleAudioFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("audio/")) {
        toast({
          title: "Invalid file type",
          description: "Please select an audio file.",
          variant: "destructive",
        });
        return;
      }
      setAudioFile(file);

      // Auto-populate form fields from filename if empty
      const filename = file.name.replace(/\.[^/.]+$/, ""); // Remove extension
      const parts = filename.split(" - ");
      if (parts.length >= 2 && !form.getValues("title")) {
        form.setValue("artist", parts[0].trim());
        form.setValue("title", parts[1].trim());
      } else if (!form.getValues("title")) {
        form.setValue("title", filename);
      }
    }
  };

  const handleArtworkFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        toast({
          title: "Invalid file type",
          description: "Please select an image file for album artwork.",
          variant: "destructive",
        });
        return;
      }
      setArtworkFile(file);

      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setArtworkPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeArtwork = () => {
    setArtworkFile(null);
    setArtworkPreview(null);
  };

  const handleClose = () => {
    form.reset();
    setAudioFile(null);
    setArtworkFile(null);
    setArtworkPreview(null);
    onOpenChange(false);
  };

  const onSubmit = (data: UploadFormData) => {
    if (!audioFile) {
      toast({
        title: "Missing audio file",
        description: "Please select an audio file to upload.",
        variant: "destructive",
      });
      return;
    }

    uploadMutation.mutate({
      ...data,
      audioFile,
      artworkFile: artworkFile || undefined,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Upload size={24} className="text-spotify-green" />
            <span>Upload Music</span>
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Audio File Upload */}
            <div className="space-y-2">
              <Label>Audio File *</Label>
              <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6">
                {audioFile ? (
                  <div className="flex items-center space-x-3">
                    <Music className="text-spotify-green" size={24} />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{audioFile.name}</p>
                      <p className="text-sm text-gray-500">
                        {(audioFile.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setAudioFile(null)}
                    >
                      <X size={16} />
                    </Button>
                  </div>
                ) : (
                  <div className="text-center">
                    <Music className="mx-auto text-gray-400 mb-2" size={48} />
                    <p className="text-gray-600 dark:text-gray-400 mb-2">
                      Choose an audio file to upload
                    </p>
                    <Input
                      type="file"
                      accept="audio/*"
                      onChange={handleAudioFileChange}
                      className="max-w-xs mx-auto"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Album Artwork Upload */}
            <div className="space-y-2">
              <Label>Album Artwork (Optional)</Label>
              <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-4">
                {artworkPreview ? (
                  <div className="flex items-center space-x-4">
                    <img 
                      src={artworkPreview} 
                      alt="Album artwork preview" 
                      className="w-20 h-20 rounded-lg object-cover"
                    />
                    <div className="flex-1">
                      <p className="font-medium">{artworkFile?.name}</p>
                      <p className="text-sm text-gray-500">
                        {artworkFile && (artworkFile.size / 1024).toFixed(1)} KB
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={removeArtwork}
                    >
                      <X size={16} />
                    </Button>
                  </div>
                ) : (
                  <div className="text-center">
                    <Image className="mx-auto text-gray-400 mb-2" size={32} />
                    <p className="text-gray-600 dark:text-gray-400 mb-2 text-sm">
                      Add album artwork
                    </p>
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={handleArtworkFileChange}
                      className="max-w-xs mx-auto"
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Title */}
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title *</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Song title" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Artist */}
              <FormField
                control={form.control}
                name="artist"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Artist *</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Artist name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Album */}
              <FormField
                control={form.control}
                name="album"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Album *</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Album name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Year */}
              <FormField
                control={form.control}
                name="year"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Release Year</FormLabel>
                    <FormControl>
                      <Input 
                        {...field} 
                        type="number" 
                        min="1900" 
                        max={new Date().getFullYear()}
                        placeholder="e.g. 2024"
                        onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                        value={field.value || ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Genre */}
            <FormField
              control={form.control}
              name="genre"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Genre *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a genre" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {genres.map((genre) => (
                        <SelectItem key={genre} value={genre}>
                          {genre.charAt(0).toUpperCase() + genre.slice(1)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end space-x-3 pt-4">
              <Button type="button" variant="outline" onClick={handleClose}>
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={uploadMutation.isPending}
                className="bg-spotify-green hover:bg-spotify-green/90"
              >
                {uploadMutation.isPending ? "Uploading..." : "Upload Music"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}