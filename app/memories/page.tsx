"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Camera, Image, Heart, HeartOff, Download, MoreVertical, Trash2, Calendar, Filter, ChevronDown } from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/layout/PageHeader";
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

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

export default function MemoriesPage() {
  const { showToast } = useToast();
  const [photos, setPhotos] = useState<LocalMemory[]>([]);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; photoId: string | null }>({ open: false, photoId: null });
  const [filter, setFilter] = useState<"all" | "favorites" | "recent">("all");

  useEffect(() => {
    const timeout = window.setTimeout(() => setPhotos(getLocalMemories()), 0);
    return () => window.clearTimeout(timeout);
  }, []);

  const filteredPhotos = photos.filter((photo) => {
    if (filter === "favorites") return photo.favorite;
    if (filter === "recent") return photos.indexOf(photo) < 6;
    return true;
  });

  const handleFavorite = (id: string) => {
    const photo = photos.find((item) => item.id === id);
    if (!photo) return;
    updateLocalMemory(id, { favorite: !photo.favorite });
    setPhotos((prev) => prev.map((item) => item.id === id ? { ...item, favorite: !item.favorite } : item));
    showToast({
      type: "success",
      title: "Updated",
      message: `Photo ${photo.favorite ? "removed from" : "added to"} favorites`,
    });
  };

  const handleDownload = (id: string) => {
    const photo = photos.find((item) => item.id === id);
    if (!photo) return;
    const link = document.createElement("a");
    link.href = photo.dataUrl;
    link.download = `together-booth-${id}.jpg`;
    link.click();
    showToast({ type: "success", title: "Downloaded", message: "Photo saved to your device." });
  };

  const handleDelete = (id: string) => {
    setDeleteDialog({ open: true, photoId: id });
  };

  const confirmDelete = () => {
    if (deleteDialog.photoId) {
      deleteLocalMemory(deleteDialog.photoId);
      setPhotos((prev) => prev.filter((p) => p.id !== deleteDialog.photoId));
      showToast({ type: "success", title: "Deleted", message: "Photo removed from memories." });
    }
    setDeleteDialog({ open: false, photoId: null });
  };

  if (photos.length === 0) {
    return (
      <AppLayout>
        <PageHeader
          title="Memories"
          description="Your private collection of shared moments"
          action={
            <Link href="/booth/new">
              <Button size="lg" className="gap-2">
                <Camera className="h-5 w-5" aria-hidden="true" />
                Take a photo
              </Button>
            </Link>
          }
        />

        <EmptyState
          icon={
            <svg className="h-16 w-16" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          }
          title="No memories yet"
          description="Take your first photo together to start building your private collection of shared moments."
          action={
            <Link href="/booth/new">
              <Button size="lg" className="gap-2">
                <Camera className="h-5 w-5" aria-hidden="true" />
                Start a booth
              </Button>
            </Link>
          }
        />
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <PageHeader
        title="Memories"
        description="Your private collection of shared moments"
        action={
          <Link href="/booth/new">
            <Button size="lg" className="gap-2">
              <Camera className="h-5 w-5" aria-hidden="true" />
              Take a photo
            </Button>
          </Link>
        }
      />

      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter memories">
            {(["all", "favorites", "recent"] as const).map((f) => (
              <Button
                key={f}
                variant={filter === f ? "primary" : "outline"}
                size="sm"
                onClick={() => setFilter(f)}
                className="gap-1.5"
              >
                {f === "favorites" && <Heart className="h-4 w-4" aria-hidden="true" />}
                {f === "recent" && <Calendar className="h-4 w-4" aria-hidden="true" />}
                <span className="capitalize">{f}</span>
              </Button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={() => setViewMode("grid")} aria-label="Grid view" aria-pressed={viewMode === "grid"}>
              <Image className="h-5 w-5" aria-hidden="true" />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => setViewMode("list")} aria-label="List view" aria-pressed={viewMode === "list"}>
              <Filter className="h-5 w-5" aria-hidden="true" />
            </Button>
          </div>
        </div>

        {viewMode === "grid" ? (
          <div className="grid grid-cols-1 min-[22rem]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {filteredPhotos.map((photo) => (
              <Link key={photo.id} href={`/memories/${photo.id}`} className="group">
                <Card variant="outlined" padding="none" className="overflow-hidden h-full">
                  <div className={`aspect-[4/5] relative overflow-hidden ${filterStyles[photo.filter]}`}>
                    <img src={photo.dataUrl} alt={photo.caption || "Together Booth memory"} className="absolute inset-0 h-full w-full object-cover" />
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
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleFavorite(photo.id);
                        }}
                        className="p-1.5 rounded-full bg-white/80 dark:bg-charcoal/80 hover:bg-white dark:hover:bg-charcoal transition-colors"
                        aria-label={photo.favorite ? "Remove from favorites" : "Add to favorites"}
                      >
                        {photo.favorite ? (
                          <Heart className="h-4 w-4 text-rose-500 fill-current" aria-hidden="true" />
                        ) : (
                          <Heart className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                    <div className="absolute bottom-2 left-2 right-2 flex justify-between text-[10px] font-mono text-warm-white/80">
                      <span>Together Booth</span>
                      <span>{formatDate(photo.date)}</span>
                    </div>
                  </div>
                  <CardContent className="p-3">
                    {photo.caption && (
                      <p className="text-sm font-medium text-charcoal line-clamp-1 mb-1">{photo.caption}</p>
                    )}
                    <p className="text-xs text-muted-foreground">{formatDate(photo.date)}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredPhotos.map((photo) => (
              <Link key={photo.id} href={`/memories/${photo.id}`} className="group">
                <Card variant="outlined" padding="none" className="overflow-hidden">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-4">
                      <div className={`relative w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 ${filterStyles[photo.filter]}`}>
                        <img src={photo.dataUrl} alt={photo.caption || "Together Booth memory"} className="absolute inset-0 h-full w-full object-cover" />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <svg className="h-8 w-8 text-charcoal/20" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          {photo.caption && <p className="font-medium text-charcoal truncate">{photo.caption}</p>}
                          <Badge variant="outline" size="sm" className="tracking-widest uppercase ml-auto">
                            {photo.filter}
                          </Badge>
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              handleFavorite(photo.id);
                            }}
                            className="p-1 rounded-full hover:bg-muted transition-colors ml-2 flex-shrink-0"
                            aria-label={photo.favorite ? "Remove from favorites" : "Add to favorites"}
                          >
                            {photo.favorite ? (
                              <Heart className="h-4 w-4 text-rose-500 fill-current" aria-hidden="true" />
                            ) : (
                              <Heart className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                            )}
                          </button>
                        </div>
                        <p className="text-sm text-muted-foreground">{formatDate(photo.date)}</p>
                      </div>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button variant="ghost" size="icon" onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleDownload(photo.id); }} aria-label="Download">
                          <Download className="h-4 w-4" aria-hidden="true" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleDelete(photo.id); }} aria-label="Delete">
                          <Trash2 className="h-4 w-4 text-rose-500" aria-hidden="true" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}

        {filteredPhotos.length === 0 && photos.length > 0 && (
          <EmptyState
            title="No memories match this filter"
            description="Try changing your filter or view all memories."
          />
        )}
      </div>

      <ConfirmDialog
        open={deleteDialog.open}
        onOpenChange={(open) => setDeleteDialog({ open, photoId: deleteDialog.photoId })}
        title="Delete photo?"
        description="This will permanently remove the photo from your memories. This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
        onConfirm={confirmDelete}
      />
    </AppLayout>
  );
}