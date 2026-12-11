"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Camera, Images, Heart, Plus, ExternalLink, User, Calendar, Mail } from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { useAuth } from "@/lib/auth";
import { getLocalMemories, type LocalMemory } from "@/lib/local-memory";

const filterStyles = {
  natural: "bg-gradient-to-br from-rose-light/20 via-warm-white to-stone-light/20",
  warm: "bg-gradient-to-br from-amber-100/40 via-rose-light/30 to-amber-50/40",
  bw: "bg-gradient-to-br from-gray-100 via-gray-200 to-gray-100",
};

export default function DashboardPage() {
  const { user, couple, loading } = useAuth();
  const [recentPhotos, setRecentPhotos] = useState<LocalMemory[]>([]);

  useEffect(() => {
    const timeout = window.setTimeout(() => setRecentPhotos(getLocalMemories()), 0);
    return () => window.clearTimeout(timeout);
  }, []);

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-accent border-t-transparent" aria-label="Loading" />
        </div>
      </AppLayout>
    );
  }

  if (!user) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-64">
          <p className="text-muted-foreground">Please sign in to access your dashboard.</p>
        </div>
      </AppLayout>
    );
  }

  const hasCouple = !!couple;
  const partnerInitial = couple?.partner_two_id ? "P" : null;

  return (
    <AppLayout>
      <PageHeader
        title="Dashboard"
        description="Your shared space for memories and moments"
        action={
          <Link href="/booth/new">
            <Button size="lg">
              <Camera className="h-5 w-5 mr-2" aria-hidden="true" />
              Start a booth
            </Button>
          </Link>
        }
      />

      <div className="space-y-8">
        <Card variant="outlined" padding="lg">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-4">
              <Avatar
                src={user.avatar_path || undefined}
                fallback={user.display_name}
                size="xl"
              />
              <div>
                <h2 className="font-display font-semibold text-2xl text-charcoal">
                  Welcome back, {user.display_name}
                </h2>
                <p className="text-muted-foreground">
                  {hasCouple ? "You and your partner are connected" : "Invite your partner to start sharing moments"}
                </p>
              </div>
            </div>
            {!hasCouple && (
              <Link href="/booth/new">
                <Button size="lg">
                  <Plus className="h-5 w-5 mr-2" aria-hidden="true" />
                  Create couple space
                </Button>
              </Link>
            )}
          </div>
        </Card>

        {hasCouple ? (
          <>
            <Card variant="outlined" padding="lg">
              <CardHeader>
                <CardTitle>Your shared space</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="flex items-center gap-3 p-4 bg-muted/50 rounded-lg">
                    <div className="p-3 rounded-lg bg-charcoal text-warm-white">
                      <User className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Partner</p>
                      <p className="font-medium text-charcoal">
                        {couple?.partner_two_id ? "Connected" : "Pending invitation"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-4 bg-muted/50 rounded-lg">
                    <div className="p-3 rounded-lg bg-charcoal text-warm-white">
                      <Calendar className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Anniversary</p>
                      <p className="font-medium text-charcoal">
                        {couple?.anniversary_date
                          ? new Date(couple.anniversary_date).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
                          : "Not set"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-4 bg-muted/50 rounded-lg">
                    <div className="p-3 rounded-lg bg-charcoal text-warm-white">
                      <Mail className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Your email</p>
                      <p className="font-medium text-charcoal truncate max-w-[150px]">{user.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-4 bg-muted/50 rounded-lg">
                    <div className="p-3 rounded-lg bg-charcoal text-warm-white">
                      <Heart className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Memories</p>
                      <p className="font-medium text-charcoal">{recentPhotos.length} photos</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <Card variant="outlined" padding="lg">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Quick actions</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Link href="/booth/new">
                    <Button variant="primary" className="w-full justify-start gap-3">
                      <Camera className="h-5 w-5" aria-hidden="true" />
                      <span>Start a booth</span>
                    </Button>
                  </Link>
                  <Link href="/memories">
                    <Button variant="secondary" className="w-full justify-start gap-3">
                      <Images className="h-5 w-5" aria-hidden="true" />
                      <span>View memories</span>
                    </Button>
                  </Link>
                  <Link href="/albums">
                    <Button variant="secondary" className="w-full justify-start gap-3">
                      <Heart className="h-5 w-5" aria-hidden="true" />
                      <span>Browse albums</span>
                    </Button>
                  </Link>
                </CardContent>
              </Card>

              <Card variant="outlined" padding="lg">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Recent memories</CardTitle>
                    <Link href="/memories" className="text-sm font-medium text-accent hover:underline">
                      View all
                    </Link>
                  </div>
                </CardHeader>
                <CardContent>
                  {recentPhotos.length > 0 ? (
                    <div className="grid grid-cols-1 min-[22rem]:grid-cols-2 gap-4">
                      {recentPhotos.map((photo) => (
                        <Link key={photo.id} href={`/memories/${photo.id}`} className="group">
                          <div className={`aspect-[4/5] rounded-lg overflow-hidden ${filterStyles[photo.filter as keyof typeof filterStyles]} relative`}>
                            <img src={photo.dataUrl} alt={photo.caption || "Together Booth memory"} className="absolute inset-0 h-full w-full object-cover" />
                            <div className="absolute inset-0 flex items-center justify-center">
                              <svg className="h-12 w-12 text-charcoal/10 group-hover:text-charcoal/20 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                              </svg>
                            </div>
                            <div className="absolute bottom-2 left-2 right-2 flex justify-between text-[10px] font-mono text-warm-white/80">
                              <span className="tracking-widest uppercase">{photo.filter}</span>
                              <span>Together Booth</span>
                            </div>
                          </div>
                          <p className="mt-2 text-sm font-medium text-charcoal line-clamp-1">{photo.caption}</p>
                          <p className="text-xs text-muted-foreground">{new Date(photo.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</p>
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <EmptyState
                      icon={
                        <svg className="h-12 w-12" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      }
                      title="No memories yet"
                      description="Take your first photo together to start your collection"
                      action={
                        <Link href="/booth/new">
                          <Button size="sm">Start a booth</Button>
                        </Link>
                      }
                    />
                  )}
                </CardContent>
              </Card>
            </div>
          </>
        ) : (
          <Card variant="outlined" padding="lg">
            <CardHeader>
              <CardTitle>Connect with your partner</CardTitle>
            </CardHeader>
            <CardContent>
              <EmptyState
                icon={
                  <svg className="h-12 w-12" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                }
                title="No partner connected yet"
                description="Create a couple space and invite your person to start building your shared memories together."
                action={
                  <Link href="/booth/new">
                    <Button size="lg">Create couple space</Button>
                  </Link>
                }
              />
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}