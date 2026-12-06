"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, Heart, HeartOff, Download, Trash2, Edit2, Share2, Calendar, Tag, Image as ImageIcon } from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import {
  deleteLocalMemory,
  getLocalMemories,
  updateLocalMemory,
  type LocalMemory,
} from "@/lib/local-memory";

const filterStyles = {
  natural: "bg-gradient-to-br from-rose-light/20 via-warm-white to-stone-light/20",
  warm: "bg-gradient-to-br from-amber-100/40 via-rose-light/30 to-amber-50/40",
  bw: "bg-gradient-to-br from-gray-100 via-gray-200 to-gray-100",
};

export default function PhotoDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { showToast } = useToast();
  const photoId = params.photoId as string;
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean }>({ open: false });
  const [editDialog, setEditDialog] = useState<{ open: boolean; caption: string }>({ open: false, caption: "" });
  const [photo, setPhoto] = useState<LocalMemory | null>(null);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setPhoto(getLocalMemories().find((memory) => memory.id === photoId) || null);
    }, 0);
    return () => window.clearTimeout(timeout);
  }, [photoId]);

  const handleFavorite = () => {
    if (!photo) return;
    updateLocalMemory(photo.id, { favorite: !photo.favorite });
    setPhoto({ ...photo, favorite: !photo.favorite });
    showToast({
      type: "success",
      title: "Updated",
      message: `Photo ${photo.favorite ? "removed from" : "added to"} favorites`,
    });
  };

  const handleDownload = () => {
    if (!photo) return;
    const link = document.createElement("a");
    link.href = photo.dataUrl;
    link.download = `together-booth-${photo.id}.jpg`;
    link.click();
    showToast({ type: "success", title: "Downloaded", message: "Photo saved to your device." });
  };

  const handleDelete = () => {
    setDeleteDialog({ open: true });
  };

  const confirmDelete = () => {
    if (photo) deleteLocalMemory(photo.id);
    showToast({ type: "success", title: "Deleted", message: "Photo removed from memories." });
    setDeleteDialog({ open: false });
    router.push("/memories");
  };

  const handleSaveCaption = () => {
    if (photo) {
      updateLocalMemory(photo.id, { caption: editDialog.caption.trim() });
      setPhoto({ ...photo, caption: editDialog.caption.trim() });
    }
    showToast({ type: "success", title: "Saved", message: "Caption updated." });
    setEditDialog({ open: false, caption: "" });
  };

  if (!photo) {
    return (
      <AppLayout>
        <EmptyState
          icon={<ImageIcon className="h-16 w-16" aria-hidden="true" />}
          title="Memory not found"
          description="This photo is no longer available in this browser."
          action={<Link href="/memories"><Button>Back to memories</Button></Link>}
        />
      </AppLayout>
    );
  }

  const formattedDate = new Date(photo.date).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <AppLayout>
      <div className="flex items-center gap-3 mb-6">
        <Link href="/memories" className="p-2 rounded-lg hover:bg-muted transition-colors" aria-label="Back to memories">
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </Link>
        <div>
          <h1 className="font-display font-semibold text-2xl text-charcoal">Photo detail</h1>
          <p className="text-sm text-muted-foreground">View and manage your memory</p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto space-y-6">
        <Card variant="outlined" padding="none" className="overflow-hidden">
          <div className={`aspect-[4/3] relative ${filterStyles[photo.filter]}`}>
            <img src={photo.dataUrl} alt={photo.caption || "Together Booth memory"} className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 flex items-center justify-center">
              <svg className="h-24 w-24 text-charcoal/10" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <div className="absolute bottom-4 left-4 right-4 flex justify-between text-[10px] font-mono text-warm-white/80">
              <span className="flex items-center gap-1">
                <ImageIcon className="h-3 w-3" aria-hidden="true" />
                Together Booth
              </span>
              <span>{formattedDate}</span>
            </div>
          </div>
        </Card>

        <Card variant="outlined" padding="lg">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
            <div className="flex items-center gap-2 flex-wrap">
              {photo.caption && (
                <div className="flex items-center gap-1.5">
                  <Tag className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                  <span className="text-sm text-muted-foreground">Caption</span>
                </div>
              )}
              <Badge variant="outline" size="sm" className="tracking-widest uppercase">
                {photo.filter}
              </Badge>
              {photo.albumId && (
                <Badge variant="secondary" size="sm">
                  Saved album
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" onClick={handleFavorite} aria-label={photo.favorite ? "Remove from favorites" : "Add to favorites"}>
                {photo.favorite ? <Heart className="h-5 w-5 text-rose-500 fill-current" /> : <HeartOff className="h-5 w-5" />}
              </Button>
              <Button variant="ghost" size="icon" onClick={handleDownload} aria-label="Download">
                <Download className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => setEditDialog({ open: true, caption: photo.caption || "" })} aria-label="Edit caption">
                <Edit2 className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="icon" onClick={handleDelete} aria-label="Delete" className="text-rose-500 hover:bg-rose-500/10">
                <Trash2 className="h-5 w-5" />
              </Button>
            </div>
          </div>

          {photo.caption && (
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Caption</p>
              <p className="text-lg text-charcoal">{photo.caption}</p>
            </div>
          )}

          <div className="pt-4 border-t border-border space-y-3">
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <Calendar className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
              <span>Captured on {formattedDate}</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <ImageIcon className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
              <span>Filter: {photo.filter}</span>
            </div>
            {photo.albumId && (
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <Tag className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
                <span>Saved album</span>
              </div>
            )}
          </div>
        </Card>

        <Card variant="outlined" padding="lg">
          <h3 className="font-display font-medium text-lg text-charcoal mb-4">Actions</h3>
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" onClick={handleDownload} className="gap-2">
              <Download className="h-4 w-4" aria-hidden="true" />
              Download
            </Button>
            <Button variant="secondary" onClick={() => navigator.share({ title: photo.caption || "Together Booth memory", url: window.location.href }).catch(() => handleDownload())} className="gap-2">
              <Share2 className="h-4 w-4" aria-hidden="true" />
              Share
            </Button>
            <Button variant="outline" onClick={() => setEditDialog({ open: true, caption: photo.caption || "" })} className="gap-2">
              <Edit2 className="h-4 w-4" aria-hidden="true" />
              Edit caption
            </Button>
            <Button variant="outline" onClick={handleFavorite} className="gap-2">
              {photo.favorite ? <HeartOff className="h-4 w-4" /> : <Heart className="h-4 w-4" />}
              {photo.favorite ? "Remove from favorites" : "Add to favorites"}
            </Button>
            <Button variant="danger" onClick={handleDelete} className="gap-2">
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Delete
            </Button>
          </div>
        </Card>
      </div>

      <ConfirmDialog
        open={deleteDialog.open}
        onOpenChange={(open) => setDeleteDialog({ open })}
        title="Delete photo?"
        description="This will permanently remove the photo from your memories. This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
        onConfirm={confirmDelete}
      />

      {editDialog.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => setEditDialog({ open: false, caption: "" })} role="dialog" aria-modal="true" aria-label="Edit caption">
          <div className="bg-card border border-border rounded-xl p-6 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-display font-semibold text-lg text-charcoal mb-4">Edit caption</h3>
            <textarea
              value={editDialog.caption}
              onChange={(e) => setEditDialog({ open: true, caption: e.target.value })}
              className="w-full min-h-[100px] px-4 py-3 bg-muted border border-border rounded-lg text-charcoal placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-background resize-y mb-4"
              placeholder="Add a caption..."
              autoFocus
            />
            <div className="flex gap-3 justify-end">
              <Button variant="secondary" onClick={() => setEditDialog({ open: false, caption: "" })}>Cancel</Button>
              <Button variant="primary" onClick={handleSaveCaption}>Save</Button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}