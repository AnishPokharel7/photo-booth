"use client";

import { useState } from "react";
import { User, Mail, Calendar, Heart, Shield, LogOut, Bell, Eye, EyeOff, Download } from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Separator } from "@/components/ui/Separator";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/components/ui/Toast";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

export default function SettingsPage() {
  const { user, couple, signOut } = useAuth();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<"profile" | "couple" | "notifications" | "privacy" | "danger">("profile");
  const [displayName, setDisplayName] = useState(user?.display_name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [anniversary, setAnniversary] = useState(couple?.anniversary_date ? couple.anniversary_date.split("T")[0] : "");
  const [notifications, setNotifications] = useState({ email: true, push: true, weekly: false });
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [deleteAccountDialog, setDeleteAccountDialog] = useState(false);

  const tabs = [
    { id: "profile", label: "Profile", icon: User },
    { id: "couple", label: "Couple", icon: Heart },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "privacy", label: "Privacy & Security", icon: Shield },
    { id: "danger", label: "Danger Zone", icon: AlertTriangle },
  ];

  const handleSaveProfile = () => {
    showToast({ type: "success", title: "Saved", message: "Profile updated successfully." });
  };

  const handleSaveCouple = () => {
    showToast({ type: "success", title: "Saved", message: "Couple settings updated." });
  };

  const handleSaveNotifications = () => {
    showToast({ type: "success", title: "Saved", message: "Notification preferences updated." });
  };

  const handleChangePassword = () => {
    if (newPassword !== confirmPassword) {
      showToast({ type: "error", title: "Error", message: "Passwords do not match." });
      return;
    }
    if (newPassword.length < 8) {
      showToast({ type: "error", title: "Error", message: "New password must be at least 8 characters." });
      return;
    }
    showToast({ type: "success", title: "Password changed", message: "Your password has been updated." });
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  };

  const handleSignOut = async () => {
    await signOut();
    showToast({ type: "success", title: "Signed out", message: "You have been signed out." });
  };

  const handleDeleteAccount = () => {
    showToast({ type: "success", title: "Account deleted", message: "Your account has been permanently deleted." });
  };

  return (
    <AppLayout>
      <PageHeader title="Settings" description="Manage your account, couple space, and preferences" />

      <div className="max-w-3xl mx-auto">
        <div className="flex flex-wrap gap-2 mb-8 border-b border-border pb-4" role="tablist" aria-label="Settings tabs">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={isActive}
                aria-controls={`panel-${tab.id}`}
                id={`tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {activeTab === "profile" && (
          <Card variant="outlined" padding="lg" id="panel-profile" role="tabpanel" aria-labelledby="tab-profile">
            <CardHeader>
              <CardTitle>Profile</CardTitle>
              <CardDescription>Manage your personal information and account settings.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-6">
                <Avatar src={user?.avatar_path || undefined} fallback={user?.display_name} size="xl" />
                <div>
                  <Button variant="outline" size="sm">Change avatar</Button>
                  <p className="text-sm text-muted-foreground mt-2">JPG, PNG up to 2MB</p>
                </div>
              </div>

              <Separator />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Display name"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Your name"
                  leftIcon={<User className="h-5 w-5 text-muted-foreground" aria-hidden="true" />}
                />
                <Input
                  label="Email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  disabled
                  leftIcon={<Mail className="h-5 w-5 text-muted-foreground" aria-hidden="true" />}
                />
              </div>

              <div className="space-y-3">
                <label className="block text-sm font-medium text-charcoal">Change password</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <Input
                    label="Current password"
                    type={showCurrentPassword ? "text" : "password"}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="••••••••"
                    leftIcon={<Lock className="h-5 w-5 text-muted-foreground" aria-hidden="true" />}
                    rightIcon={
                      <button type="button" onClick={() => setShowCurrentPassword(!showCurrentPassword)} className="text-muted-foreground hover:text-foreground" aria-label={showCurrentPassword ? "Hide" : "Show"}>
                        {showCurrentPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    }
                  />
                  <Input
                    label="New password"
                    type={showNewPassword ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••"
                    leftIcon={<Lock className="h-5 w-5 text-muted-foreground" aria-hidden="true" />}
                    rightIcon={
                      <button type="button" onClick={() => setShowNewPassword(!showNewPassword)} className="text-muted-foreground hover:text-foreground" aria-label={showNewPassword ? "Hide" : "Show"}>
                        {showNewPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    }
                  />
                  <Input
                    label="Confirm password"
                    type={showNewPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    leftIcon={<Lock className="h-5 w-5 text-muted-foreground" aria-hidden="true" />}
                  />
                </div>
              </div>

              <div className="flex justify-end pt-4 border-t border-border">
                <Button onClick={handleSaveProfile} className="gap-2">
                  <Save className="h-4 w-4" aria-hidden="true" />
                  Save changes
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {activeTab === "couple" && (
          <Card variant="outlined" padding="lg" id="panel-couple" role="tabpanel" aria-labelledby="tab-couple">
            <CardHeader>
              <CardTitle>Couple space</CardTitle>
              <CardDescription>Manage your shared space with your partner.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {couple ? (
                <>
                  <div className="space-y-4">
                    <h3 className="font-medium text-charcoal">Anniversary</h3>
                    <Input
                      label="Anniversary date"
                      type="date"
                      value={anniversary}
                      onChange={(e) => setAnniversary(e.target.value)}
                      leftIcon={<Calendar className="h-5 w-5 text-muted-foreground" aria-hidden="true" />}
                    />
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <h3 className="font-medium text-charcoal">Partner</h3>
                    <div className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg">
                      <Avatar fallback="Partner" size="lg" />
                      <div>
                        <p className="font-medium text-charcoal">Partner</p>
                        <p className="text-sm text-muted-foreground">Connected since {couple.created_at ? new Date(couple.created_at).toLocaleDateString() : "recently"}</p>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <h3 className="font-medium text-charcoal">Invite partner</h3>
                    <p className="text-muted-foreground">Your partner hasn&apos;t joined yet. Send them an invitation link.</p>
                    <div className="flex flex-wrap gap-3">
                      <Button variant="primary" className="gap-2">
                        <LinkIcon className="h-4 w-4" aria-hidden="true" />
                        Copy invite link
                      </Button>
                      <Button variant="secondary" className="gap-2">
                        <Share2 className="h-4 w-4" aria-hidden="true" />
                        Share
                      </Button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center py-8">
                  <Heart className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" aria-hidden="true" />
                  <h3 className="font-display font-semibold text-xl text-charcoal mb-2">No couple space yet</h3>
                  <p className="text-muted-foreground mb-6">Create a couple space to share memories with your partner.</p>
                  <Button variant="primary" className="gap-2">
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Create couple space
                  </Button>
                </div>
              )}

              {couple && (
                <div className="flex justify-end pt-4 border-t border-border">
                  <Button onClick={handleSaveCouple} className="gap-2">
                    <Save className="h-4 w-4" aria-hidden="true" />
                    Save changes
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {activeTab === "notifications" && (
          <Card variant="outlined" padding="lg" id="panel-notifications" role="tabpanel" aria-labelledby="tab-notifications">
            <CardHeader>
              <CardTitle>Notifications</CardTitle>
              <CardDescription>Choose how you want to be notified about activity.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <label className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-charcoal">Email notifications</p>
                    <p className="text-sm text-muted-foreground">Receive emails for new memories and invitations</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifications.email}
                    onChange={(e) => setNotifications({ ...notifications, email: e.target.checked })}
                    className="w-5 h-5 rounded border-border text-accent focus:ring-accent"
                  />
                </label>
                <label className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-charcoal">Push notifications</p>
                    <p className="text-sm text-muted-foreground">Receive browser notifications when your partner joins a booth</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifications.push}
                    onChange={(e) => setNotifications({ ...notifications, push: e.target.checked })}
                    className="w-5 h-5 rounded border-border text-accent focus:ring-accent"
                  />
                </label>
                <label className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-charcoal">Weekly digest</p>
                    <p className="text-sm text-muted-foreground">Get a weekly summary of your memories</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifications.weekly}
                    onChange={(e) => setNotifications({ ...notifications, weekly: e.target.checked })}
                    className="w-5 h-5 rounded border-border text-accent focus:ring-accent"
                  />
                </label>
              </div>

              <div className="flex justify-end pt-4 border-t border-border">
                <Button onClick={handleSaveNotifications} className="gap-2">
                  <Save className="h-4 w-4" aria-hidden="true" />
                  Save preferences
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {activeTab === "privacy" && (
          <Card variant="outlined" padding="lg" id="panel-privacy" role="tabpanel" aria-labelledby="tab-privacy">
            <CardHeader>
              <CardTitle>Privacy & Security</CardTitle>
              <CardDescription>Control your data and privacy settings.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <h3 className="font-medium text-charcoal">Data & Storage</h3>
                <p className="text-muted-foreground">
                  Your photos and memories are stored privately. Only you and your partner can access them.
                  We use encrypted storage and never share your content with third parties.
                </p>
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="font-medium text-charcoal">Account data</h3>
                <div className="flex flex-wrap gap-3">
                  <Button variant="outline" className="gap-2">
                    <Download className="h-4 w-4" aria-hidden="true" />
                    Download my data
                  </Button>
                  <Button variant="outline" className="gap-2">
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    Delete my data
                  </Button>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="font-medium text-charcoal">Session management</h3>
                <Button variant="outline" onClick={handleSignOut} className="gap-2 w-full justify-start">
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Sign out of all devices
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {activeTab === "danger" && (
          <Card variant="outlined" padding="lg" id="panel-danger" role="tabpanel" aria-labelledby="tab-danger">
            <CardHeader>
              <CardTitle>Danger Zone</CardTitle>
              <CardDescription>Irreversible actions. Please be careful.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">
              <div className="p-4 bg-rose-50 border border-rose-200 rounded-lg">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="h-5 w-5 text-rose-600 flex-shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <h4 className="font-medium text-rose-900">Delete account</h4>
                    <p className="text-sm text-rose-700 mt-1">
                      Permanently delete your account and all associated data. This action cannot be undone.
                      Your partner will lose access to the shared couple space and all memories.
                    </p>
                  </div>
                </div>
              </div>

              <ConfirmDialog
                open={deleteAccountDialog}
                onOpenChange={setDeleteAccountDialog}
                title="Delete account?"
                description="This will permanently delete your account, all your photos, memories, albums, and couple space. This action cannot be undone."
                confirmText="Delete my account"
                cancelText="Cancel"
                variant="danger"
                onConfirm={handleDeleteAccount}
              />

              <Button
                variant="danger"
                onClick={() => setDeleteAccountDialog(true)}
                className="w-full gap-2"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Delete account
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}

function AlertTriangle({ className, ...props }: { className?: string } & React.SVGProps<SVGSVGElement>) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
    </svg>
  );
}

function Lock({ className, ...props }: { className?: string } & React.SVGProps<SVGSVGElement>) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
    </svg>
  );
}

function LinkIcon({ className, ...props }: { className?: string } & React.SVGProps<SVGSVGElement>) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
    </svg>
  );
}

function Share2({ className, ...props }: { className?: string } & React.SVGProps<SVGSVGElement>) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
    </svg>
  );
}

function Save({ className, ...props }: { className?: string } & React.SVGProps<SVGSVGElement>) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
    </svg>
  );
}

function Trash2({ className, ...props }: { className?: string } & React.SVGProps<SVGSVGElement>) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
  );
}

function Plus({ className, ...props }: { className?: string } & React.SVGProps<SVGSVGElement>) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
    </svg>
  );
}

function Image({ className, ...props }: { className?: string } & React.SVGProps<SVGSVGElement>) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );
}