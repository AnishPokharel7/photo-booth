"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart, Plus, Image, Edit2, Trash2, MoreVertical } from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

interface Album {
  id: string;
  title: string;
  description?: string | null;
  coverPhotoId?: string | null;
  photoCount: number;
  createdAt: string;
  updatedAt: string;
}

const mockAlbums: Album[] = [
  { id: "1", title: "Our first month", description: "The beginning of our photobooth journey", coverPhotoId: "1", photoCount: 12, createdAt: "2026-10-01", updatedAt: "2026-11-28" },
  { id: "2", title: "Anniversary memories", description: "Celebrating our time together", coverPhotoId: "5", photoCount: 8, createdAt: "2026-10-15", updatedAt: "2026-10-22" },
  { id: "3", title: "Silly faces", description: "Just having fun", coverPhotoId: "3", photoCount: 15, createdAt: "2026-11-01", updatedAt: "2026-11-15" },
];

export default function AlbumsPage() {
  const { showToast } = useToast();
  const [albums, setAlbums] = useState<Album[]>(mockAlbums);
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; albumId: string | null }>({ open: false, albumId: null });
  const [createDialog, setCreateDialog] = useState<{ open: boolean; title: string; description: string }>({ open: false, title: "", description: "" });

  const handleCreateAlbum = () => {
    if (!createDialog.title.trim()) return;
    const newAlbum: Album = {
      id: Date.now().toString(),
      title: createDialog.title.trim(),
      description: createDialog.description.trim() || null,
      coverPhotoId: null,
      photoCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setAlbums((prev) => [newAlbum, ...prev]);
    setCreateDialog({ open: false, title: "", description: "" });
    showToast({ type: "success", title: "Album created", message: `"${newAlbum.title}" has been added.` });
  };

  const handleDeleteAlbum = (id: string) => {
    setDeleteDialog({ open: true, albumId: id });
  };

  const confirmDelete = () => {
    if (deleteDialog.albumId) {
      const album = albums.find((a) => a.id === deleteDialog.albumId);
      setAlbums((prev) => prev.filter((a) => a.id !== deleteDialog.albumId));
      showToast({ type: "success", title: "Album deleted", message: `"${album?.title}" has been removed.` });
    }
    setDeleteDialog({ open: false, albumId: null });
  };

  if (albums.length === 0) {
    return (
      <AppLayout>
        <PageHeader
          title="Albums"
          description="Organize your memories into collections"
          action={
            <Button onClick={() => setCreateDialog({ open: true, title: "", description: "" })} className="gap-2">
              <Plus className="h-5 w-5" aria-hidden="true" />
              Create album
            </Button>
          }
        />

        <EmptyState
          icon={
            <Heart className="h-16 w-16" aria-hidden="true" />
          }
          title="No albums yet"
          description="Create your first album to organize your shared memories."
          action={
            <Button onClick={() => setCreateDialog({ open: true, title: "", description: "" })} className="gap-2" size="lg">
              <Plus className="h-5 w-5" aria-hidden="true" />
              Create album
            </Button>
          }
        />
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <PageHeader
        title="Albums"
        description="Organize your memories into collections"
        action={
          <Button onClick={() => setCreateDialog({ open: true, title: "", description: "" })} className="gap-2">
            <Plus className="h-5 w-5" aria-hidden="true" />
            Create album
          </Button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {albums.map((album) => (
          <Link key={album.id} href={`/albums/${album.id}`} className="group">
            <Card variant="outlined" padding="none" className="overflow-hidden h-full transition-shadow hover:shadow-xl">
              <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                {album.coverPhotoId ? (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <svg className="h-20 w-20 text-charcoal/10 group-hover:text-charcoal/20 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Heart className="h-16 w-16 text-muted-foreground/20" aria-hidden="true" />
                  </div>
                )}
              </div>
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div>
                    <h3 className="font-display font-semibold text-lg text-charcoal group-hover:text-accent transition-colors">{album.title}</h3>
                    {album.description && (
                      <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{album.description}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="ghost" size="icon" onClick={(e) => { e.preventDefault(); e.stopPropagation(); }} aria-label="Edit album">
                      <Edit2 className="h-4 w-4" aria-hidden="true" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleDeleteAlbum(album.id); }} aria-label="Delete album" className="text-rose-500">
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Image className="h-4 w-4" aria-hidden="true" />
                    {album.photoCount} photos
                  </span>
                  <span>Updated {new Date(album.updatedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <ConfirmDialog
        open={deleteDialog.open}
        onOpenChange={(open) => setDeleteDialog({ open, albumId: deleteDialog.albumId })}
        title="Delete album?"
        description="This will permanently remove the album. Photos in the album will not be deleted."
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
        onConfirm={confirmDelete}
      />

      {createDialog.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => setCreateDialog({ open: false, title: "", description: "" })} role="dialog" aria-modal="true" aria-label="Create album">
          <div className="bg-card border border-border rounded-xl p-6 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-display font-semibold text-lg text-charcoal mb-4">Create album</h3>
            <div className="space-y-4">
              <div>
                <label htmlFor="album-title" className="block text-sm font-medium text-charcoal mb-1.5">Title</label>
                <input
                  id="album-title"
                  type="text"
                  value={createDialog.title}
                  onChange={(e) => setCreateDialog({ ...createDialog, title: e.target.value })}
                  className="w-full px-4 py-2.5 bg-background border border-border rounded-lg text-charcoal placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-background"
                  placeholder="Album title"
                  autoFocus
                />
              </div>
              <div>
                <label htmlFor="album-description" className="block text-sm font-medium text-charcoal mb-1.5">Description (optional)</label>
                <textarea
                  id="album-description"
                  value={createDialog.description}
                  onChange={(e) => setCreateDialog({ ...createDialog, description: e.target.value })}
                  className="w-full min-h-[80px] px-4 py-2.5 bg-background border border-border rounded-lg text-charcoal placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-background resize-y"
                  placeholder="Album description"
                />
              </div>
            </div>
            <div className="flex gap-3 justify-end mt-6">
              <Button variant="secondary" onClick={() => setCreateDialog({ open: false, title: "", description: "" })}>Cancel</Button>
              <Button variant="primary" onClick={handleCreateAlbum} disabled={!createDialog.title.trim()}>Create album</Button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}