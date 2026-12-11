"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, Heart, Plus, Image, Edit2, Trash2, MoreVertical, Calendar, Tag } from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

const filterStyles = {
  natural: "bg-gradient-to-br from-rose-light/20 via-warm-white to-stone-light/20",
  warm: "bg-gradient-to-br from-amber-100/40 via-rose-light/30 to-amber-50/40",
  bw: "bg-gradient-to-br from-gray-100 via-gray-200 to-gray-100",
};

const mockAlbum = {
  id: "1",
  title: "Our first month",
  description: "The beginning of our photobooth journey",
  coverPhotoId: "1",
  photoCount: 3,
  createdAt: "2026-10-01",
  updatedAt: "2026-11-28",
};

const mockPhotos = [
  { id: "1", caption: "First booth together 💛", date: "Dec 6, 2026", filter: "natural" as const, favorite: true },
  { id: "5", caption: "Anniversary #3", date: "Oct 22, 2026", filter: "warm" as const, favorite: true },
  { id: "6", caption: "Just a random Tuesday", date: "Oct 8, 2026", filter: "natural" as const, favorite: false },
];

export default function AlbumDetailPage() {
  const params = useParams();
  const { showToast } = useToast();
  const albumId = params.albumId as string;
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; photoId: string | null }>({ open: false, photoId: null });
  const [editDialog, setEditDialog] = useState<{ open: boolean; title: string; description: string }>({ open: false, title: mockAlbum.title, description: mockAlbum.description || "" });

  const album = mockAlbum;
  const photos = mockPhotos;

  const handleFavorite = (id: string) => {
    showToast({ type: "success", title: "Updated", message: "Favorite status updated." });
  };

  const handleDownload = (id: string) => {
    showToast({ type: "success", title: "Downloaded", message: "Photo saved to your device." });
  };

  const handleRemoveFromAlbum = (id: string) => {
    setDeleteDialog({ open: true, photoId: id });
  };

  const confirmRemove = () => {
    if (deleteDialog.photoId) {
      showToast({ type: "success", title: "Removed", message: "Photo removed from album." });
    }
    setDeleteDialog({ open: false, photoId: null });
  };

  const handleSaveAlbum = () => {
    showToast({ type: "success", title: "Saved", message: "Album updated." });
    setEditDialog({ open: false, title: "", description: "" });
  };

  const handleDeleteAlbum = () => {
    showToast({ type: "success", title: "Deleted", message: "Album deleted." });
  };

  return (
    <AppLayout>
      <div className="flex items-center gap-3 mb-6">
        <Link href="/albums" className="p-2 rounded-lg hover:bg-muted transition-colors" aria-label="Back to albums">
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </Link>
        <div>
          <h1 className="font-display font-semibold text-2xl text-charcoal">Album detail</h1>
          <p className="text-sm text-muted-foreground">Manage your album and photos</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto space-y-6">
        <Card variant="outlined" padding="lg">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap mb-2">
                <Tag className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                <span className="text-sm text-muted-foreground">Album</span>
              </div>
              <h2 className="font-display font-semibold text-2xl text-charcoal">{album.title}</h2>
              {album.description && <p className="text-muted-foreground mt-1">{album.description}</p>}
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Button variant="ghost" size="icon" onClick={() => setEditDialog({ open: true, title: album.title, description: album.description || "" })} aria-label="Edit album">
                <Edit2 className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="icon" onClick={handleDeleteAlbum} aria-label="Delete album" className="text-rose-500 hover:bg-rose-500/10">
                <Trash2 className="h-5 w-5" />
              </Button>
            </div>
          </div>

          <div className="pt-4 border-t border-border space-y-3 text-sm text-muted-foreground">
            <div className="flex items-center gap-3">
              <Image className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
              <span>{album.photoCount} photos</span>
            </div>
            <div className="flex items-center gap-3">
              <Calendar className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
              <span>Created {new Date(album.createdAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</span>
            </div>
            <div className="flex items-center gap-3">
              <Calendar className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
              <span>Updated {new Date(album.updatedAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</span>
            </div>
          </div>
        </Card>

        <div className="flex items-center justify-between">
          <h3 className="font-display font-semibold text-lg text-charcoal">Photos in this album</h3>
          <Button variant="secondary" className="gap-2" size="sm">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add photos
          </Button>
        </div>

        {photos.length > 0 ? (
          <div className="grid grid-cols-1 min-[22rem]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {photos.map((photo) => (
              <Link key={photo.id} href={`/memories/${photo.id}`} className="group">
                <Card variant="outlined" padding="none" className="overflow-hidden h-full">
                  <div className={`aspect-[4/5] relative overflow-hidden ${filterStyles[photo.filter]}`}>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <svg className="h-16 w-16 text-charcoal/10 group-hover:text-charcoal/20 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    </div>
                    <div className="absolute top-2 left-2 right-2 flex justify-between">
                      <Badge variant="outline" size="sm" className="tracking-widest uppercase">
                        {photo.filter}
                      </Badge>
                      <button
                        onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleFavorite(photo.id); }}
                        className="p-1.5 rounded-full bg-white/80 dark:bg-charcoal/80 hover:bg-white dark:hover:bg-charcoal transition-colors"
                        aria-label={photo.favorite ? "Remove from favorites" : "Add to favorites"}
                      >
                        {photo.favorite ? <Heart className="h-4 w-4 text-rose-500 fill-current" /> : <Heart className="h-4 w-4 text-muted-foreground" />}
                      </button>
                    </div>
                    <div className="absolute bottom-2 left-2 right-2 flex justify-between text-[10px] font-mono text-warm-white/80">
                      <span>Together Booth</span>
                      <span>{photo.date}</span>
                    </div>
                  </div>
                  <CardContent className="p-3">
                    {photo.caption && <p className="text-sm font-medium text-charcoal line-clamp-1 mb-1">{photo.caption}</p>}
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="ghost" size="icon" onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleDownload(photo.id); }} aria-label="Download">
                        <Image className="h-4 w-4" aria-hidden="true" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleRemoveFromAlbum(photo.id); }} aria-label="Remove from album" className="text-rose-500">
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={
              <Image className="h-16 w-16" aria-hidden="true" />
            }
            title="No photos in this album"
            description="Add photos from your memories to start building this collection."
            action={
              <Button variant="secondary" className="gap-2">
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add photos
              </Button>
            }
          />
        )}
      </div>

      <ConfirmDialog
        open={deleteDialog.open}
        onOpenChange={(open) => setDeleteDialog({ open, photoId: deleteDialog.photoId })}
        title="Remove from album?"
        description="This will remove the photo from this album. The photo will remain in your memories."
        confirmText="Remove"
        cancelText="Cancel"
        variant="danger"
        onConfirm={confirmRemove}
      />

      {editDialog.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => setEditDialog({ open: false, title: "", description: "" })} role="dialog" aria-modal="true" aria-label="Edit album">
          <div className="bg-card border border-border rounded-xl p-6 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-display font-semibold text-lg text-charcoal mb-4">Edit album</h3>
            <div className="space-y-4">
              <div>
                <label htmlFor="album-title" className="block text-sm font-medium text-charcoal mb-1.5">Title</label>
                <input
                  id="album-title"
                  type="text"
                  value={editDialog.title}
                  onChange={(e) => setEditDialog({ ...editDialog, title: e.target.value })}
                  className="w-full px-4 py-2.5 bg-background border border-border rounded-lg text-charcoal placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-background"
                  placeholder="Album title"
                  autoFocus
                />
              </div>
              <div>
                <label htmlFor="album-description" className="block text-sm font-medium text-charcoal mb-1.5">Description (optional)</label>
                <textarea
                  id="album-description"
                  value={editDialog.description}
                  onChange={(e) => setEditDialog({ ...editDialog, description: e.target.value })}
                  className="w-full min-h-[80px] px-4 py-2.5 bg-background border border-border rounded-lg text-charcoal placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-background resize-y"
                  placeholder="Album description"
                />
              </div>
            </div>
            <div className="flex gap-3 justify-end mt-6">
              <Button variant="secondary" onClick={() => setEditDialog({ open: false, title: "", description: "" })}>Cancel</Button>
              <Button variant="primary" onClick={handleSaveAlbum} disabled={!editDialog.title.trim()}>Save</Button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}