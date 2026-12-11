"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { Camera, Video, VideoOff, X, Download, RotateCcw, Save, AlertCircle, Users, Link as LinkIcon, Copy, Settings, Share2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { useToast } from "@/components/ui/Toast";
import { saveLocalMemory } from "@/lib/local-memory";
import { getGuestSessionForRoom, clearGuestSession } from "@/lib/guest-session";
import { apiClient, ApiError } from "@/lib/api-client";

type BoothState = "waiting" | "connecting" | "ready" | "countdown" | "capturing" | "preview" | "saving" | "error" | "unauthorized";
type ConnectionStatus = "connecting" | "connected" | "disconnected" | "failed";

interface Participant {
  id: string;
  name: string;
  isLocal: boolean;
  hasCamera: boolean;
  hasPermission: boolean;
}

interface RoomData {
  room: {
    id: string;
    status: string;
    expires_at: string;
  };
  participants: Array<{
    id: string;
    room_id: string;
    user_id: string | null;
    guest_session_id: string | null;
    display_name: string;
    joined_at: string;
    left_at: string | null;
    last_seen_at: string;
  }>;
  currentParticipant?: {
    id: string;
    room_id: string;
    user_id: string | null;
    guest_session_id: string | null;
    display_name: string;
    joined_at: string;
    left_at: string | null;
    last_seen_at: string;
  };
}

const COUNTDOWN_DURATION = 3;

export default function BoothRoomPage() {
  const params = useParams();
  const router = useRouter();
  const { showToast } = useToast();
  const roomId = params.roomId as string;

  const [state, setState] = useState<BoothState>("waiting");
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>("connecting");
  const [localParticipant, setLocalParticipant] = useState<Participant>({
    id: "",
    name: "You",
    isLocal: true,
    hasCamera: false,
    hasPermission: false,
  });
  const [remoteParticipant, setRemoteParticipant] = useState<Participant | null>(null);
  const [countdown, setCountdown] = useState(COUNTDOWN_DURATION);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [previewCaption, setPreviewCaption] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [localCameraEnabled, setLocalCameraEnabled] = useState(true);
  const [permissionRequested, setPermissionRequested] = useState(false);
  const [localVideoSrc, setLocalVideoSrc] = useState<MediaStream | null>(null);
  const [remoteVideoSrc, setRemoteVideoSrc] = useState<MediaStream | null>(null);
  const [guestSessionValidated, setGuestSessionValidated] = useState(false);

  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const countdownRef = useRef<NodeJS.Timeout | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const channelRef = useRef<BroadcastChannel | null>(null);
  const localPeerIdRef = useRef<string>(crypto.randomUUID());
  const guestSessionRef = useRef<{ guestSessionId: string; displayName: string } | null>(null);

  const cleanup = useCallback(() => {
    if (countdownRef.current) {
      clearInterval(countdownRef.current);
      countdownRef.current = null;
    }
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => track.stop());
      localStreamRef.current = null;
    }
    if (localVideoRef.current) {
      localVideoRef.current.srcObject = null;
    }
    if (remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = null;
    }
    peerConnectionRef.current?.close();
    peerConnectionRef.current = null;
    channelRef.current?.close();
    channelRef.current = null;
  }, []);

  const validateGuestSession = async () => {
    const guestSession = getGuestSessionForRoom(roomId);
    if (!guestSession) {
      setState("unauthorized");
      setError("No guest session found. Please join using an invitation link.");
      return false;
    }

    try {
      const data = await apiClient.getRoomAsGuest(roomId, guestSession.guestSessionId) as RoomData;
      guestSessionRef.current = {
        guestSessionId: guestSession.guestSessionId,
        displayName: guestSession.displayName,
      };
      setLocalParticipant((prev) => ({ ...prev, name: guestSession.displayName, id: guestSession.guestSessionId }));
      
      // Find remote participant
      const remote = data.participants.find(p => p.guest_session_id !== guestSession.guestSessionId && p.user_id === null) ||
                     data.participants.find(p => p.user_id !== null);
      if (remote) {
        setRemoteParticipant({
          id: remote.id,
          name: remote.display_name,
          isLocal: false,
          hasCamera: false,
          hasPermission: false,
        });
      }
      
      setGuestSessionValidated(true);
      return true;
    } catch (err) {
      if (err instanceof ApiError && (err.status === 403 || err.status === 410)) {
        clearGuestSession();
        setState("unauthorized");
        setError(err.message);
      } else {
        setState("error");
        setError("Failed to validate guest session. Please try joining again.");
      }
      return false;
    }
  };

  useEffect(() => {
    let mounted = true;
    const validate = async () => {
      const result = await validateGuestSession();
      if (mounted && result) {
        // Validation successful, state updated inside validateGuestSession
      }
    };
    validate();
    return () => {
      mounted = false;
    };
  }, [roomId]);

  const requestCameraPermission = async () => {
    if (permissionRequested) return;
    setPermissionRequested(true);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      localStreamRef.current = stream;
      setLocalVideoSrc(stream);
      setLocalParticipant((prev) => ({ ...prev, hasCamera: true, hasPermission: true }));
      channelRef.current?.postMessage({ type: "camera-ready", peerId: localPeerIdRef.current });
      setState("ready");
      setConnectionStatus("connected");
      setError(null);
      return stream;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Camera access denied";
      setError(message);
      setLocalParticipant((prev) => ({ ...prev, hasCamera: false, hasPermission: false }));
      if (err instanceof DOMException && err.name === "NotAllowedError") {
        setError("Camera permission denied. Please allow camera access in your browser settings.");
      } else if (err instanceof DOMException && err.name === "NotFoundError") {
        setError("No camera found. Please connect a camera and try again.");
      }
      throw err;
    }
  };

  const startSyncedCountdown = (targetTime: number) => {
    if (countdownRef.current) clearInterval(countdownRef.current);
    setState("countdown");

    countdownRef.current = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((targetTime - Date.now()) / 800));
      setCountdown(remaining);
      if (remaining === 0) {
        if (countdownRef.current) {
          clearInterval(countdownRef.current);
          countdownRef.current = null;
        }
        capturePhoto();
      }
    }, 100);
  };

  const handleStartCapture = () => {
    if (state !== "ready") return;
    if (!localParticipant.hasCamera || !remoteParticipant?.hasCamera) {
      setError("Both cameras must be ready to capture");
      return;
    }
    // Date.now is intentionally used at event time for synchronized countdown targets.
    // eslint-disable-next-line react-hooks/purity
    const targetTime = Date.now() + (COUNTDOWN_DURATION + 1) * 800;
    channelRef.current?.postMessage({ type: "capture-start", targetTime });
    startSyncedCountdown(targetTime);
  };

  const capturePhoto = () => {
    setState("capturing");
    setError(null);

    try {
      if (!canvasRef.current || !localVideoRef.current || !remoteVideoRef.current) {
        throw new Error("Video elements not ready");
      }

      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas context not available");

      const localVideo = localVideoRef.current;
      const remoteVideo = remoteVideoRef.current;

      canvas.width = 1280;
      canvas.height = 720;

      const drawVideo = (video: HTMLVideoElement, x: number, width: number) => {
        const aspectRatio = video.videoWidth / video.videoHeight;
        const drawHeight = canvas.height;
        const drawWidth = drawHeight * aspectRatio;
        const offsetX = x + (width - drawWidth) / 2;
        ctx.drawImage(video, offsetX, 0, drawWidth, drawHeight);
      };

      ctx.fillStyle = "#1a1a18";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      drawVideo(localVideo, 0, canvas.width / 2);
      drawVideo(remoteVideo, canvas.width / 2, canvas.width / 2);

      const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
      setPreviewImage(dataUrl);
      setState("preview");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to capture photo";
      setError(message);
      setState("ready");
    }
  };

  const handleRetake = () => {
    setPreviewImage(null);
    setState("ready");
    setError(null);
  };

  const handleDownload = () => {
    if (!previewImage) return;
    const link = document.createElement("a");
    link.href = previewImage;
    link.download = `together-booth-${Date.now()}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast({ type: "success", title: "Downloaded", message: "Photo saved to your device." });
  };

  const handleSave = async () => {
    if (!previewImage) return;
    setState("saving");
    try {
      saveLocalMemory({
        id: crypto.randomUUID(),
        dataUrl: previewImage,
        caption: previewCaption.trim(),
        date: new Date().toISOString(),
        filter: "natural",
        favorite: false,
        albumId: null,
        createdAt: new Date().toISOString(),
      });
      showToast({ type: "success", title: "Saved!", message: "Photo added to your memories." });
      setState("ready");
      setPreviewImage(null);
      setPreviewCaption("");
    } catch {
      showToast({ type: "error", title: "Save failed", message: "Please try again." });
      setState("preview");
    }
  };

  const handleLeave = () => {
    cleanup();
    router.push("/dashboard");
  };

  const toggleLocalCamera = () => {
    if (localStreamRef.current) {
      const tracks = localStreamRef.current.getVideoTracks();
      if (tracks.length > 0) {
        const newEnabled = !tracks[0].enabled;
        tracks[0].enabled = newEnabled;
        setLocalCameraEnabled(newEnabled);
      }
    }
  };

  useEffect(() => {
    return () => {
      cleanup();
    };
  }, [cleanup]);

  useEffect(() => {
    if (!("BroadcastChannel" in window) || !guestSessionValidated) return;

    const channel = new BroadcastChannel(`together-booth:${roomId}`);
    channelRef.current = channel;

    const createPeerConnection = () => {
      if (peerConnectionRef.current) return peerConnectionRef.current;
      const connection = new RTCPeerConnection({
        iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
      });
      peerConnectionRef.current = connection;
      localStreamRef.current?.getTracks().forEach((track) => connection.addTrack(track, localStreamRef.current!));
      connection.ontrack = (event) => {
        const stream = event.streams[0];
        if (!stream) return;
        setRemoteVideoSrc(stream);
        setRemoteParticipant((prev) => prev ? { ...prev, hasCamera: true, hasPermission: true } : {
          id: "partner",
          name: "Partner",
          isLocal: false,
          hasCamera: true,
          hasPermission: true,
        });
        setConnectionStatus("connected");
      };
      connection.onicecandidate = (event) => {
        if (event.candidate) {
          channel.postMessage({ type: "ice", candidate: event.candidate, peerId: localPeerIdRef.current });
        }
      };
      connection.onconnectionstatechange = () => {
        if (connection.connectionState === "connected") setConnectionStatus("connected");
        if (connection.connectionState === "disconnected" || connection.connectionState === "failed") {
          setConnectionStatus("disconnected");
        }
      };
      return connection;
    };

    channel.onmessage = async (event) => {
      const message = event.data as {
        type: string;
        peerId?: string;
        candidate?: RTCIceCandidateInit;
        offer?: RTCSessionDescriptionInit;
        answer?: RTCSessionDescriptionInit;
        targetTime?: number;
      };
      if (!message.peerId || message.peerId === localPeerIdRef.current) return;

      if (message.type === "hello") {
        setRemoteParticipant({
          id: message.peerId,
          name: "Partner",
          isLocal: false,
          hasCamera: false,
          hasPermission: false,
        });
        if (localPeerIdRef.current < message.peerId) {
          const connection = createPeerConnection();
          const offer = await connection.createOffer();
          await connection.setLocalDescription(offer);
          channel.postMessage({ type: "offer", offer, peerId: localPeerIdRef.current });
        }
      }
      if (message.type === "camera-ready") {
        setRemoteParticipant((prev) => prev ? { ...prev, hasCamera: true, hasPermission: true } : {
          id: message.peerId || "partner",
          name: "Partner",
          isLocal: false,
          hasCamera: true,
          hasPermission: true,
        });
      }
      if (message.type === "offer" && message.offer) {
        const connection = createPeerConnection();
        await connection.setRemoteDescription(message.offer);
        const answer = await connection.createAnswer();
        await connection.setLocalDescription(answer);
        channel.postMessage({ type: "answer", answer, peerId: localPeerIdRef.current });
      }
      if (message.type === "answer" && message.answer) {
        await peerConnectionRef.current?.setRemoteDescription(message.answer);
      }
      if (message.type === "ice" && message.candidate) {
        await peerConnectionRef.current?.addIceCandidate(message.candidate);
      }
      if (message.type === "capture-start" && message.targetTime) {
        startSyncedCountdown(message.targetTime);
      }
    };

    channel.postMessage({ type: "hello", peerId: localPeerIdRef.current });
    return () => channel.close();
  }, [roomId, guestSessionValidated]);

  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (localVideoRef.current && localVideoSrc) {
      localVideoRef.current.srcObject = localVideoSrc;
    }
  }, [localVideoSrc]);

  useEffect(() => {
    if (remoteVideoRef.current && remoteVideoSrc) {
      remoteVideoRef.current.srcObject = remoteVideoSrc;
    }
  }, [remoteVideoSrc]);

  const getStateMessage = () => {
    switch (state) {
      case "waiting":
        return "Setting up your booth...";
      case "connecting":
        return "Connecting to your partner...";
      case "ready":
        return remoteParticipant ? "Ready to capture" : "Waiting for your partner...";
      case "countdown":
        return `Capturing in ${countdown}...`;
      case "capturing":
        return "Capturing...";
      case "preview":
        return "Your photo is ready";
      case "saving":
        return "Saving to memories...";
      case "error":
        return error || "Something went wrong";
      case "unauthorized":
        return error || "Session expired or invalid";
      default:
        return "";
    }
  };

  if (!guestSessionValidated && state !== "unauthorized" && state !== "error") {
    return (
      <div className="min-h-screen bg-charcoal text-warm-white">
        <div className="flex items-center justify-center h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-3 border-accent border-t-transparent" aria-label="Validating session" />
        </div>
      </div>
    );
  }

  if (state === "unauthorized") {
    return (
      <div className="min-h-screen bg-charcoal text-warm-white">
        <div className="container-page flex items-center justify-center h-screen px-4">
          <Card variant="outlined" padding="lg" className="max-w-md w-full text-center">
            <div className="mx-auto mb-6 p-3 rounded-full bg-rose-light text-rose w-16 h-16 flex items-center justify-center">
              <AlertCircle className="h-8 w-8" aria-hidden="true" />
            </div>
            <h1 className="font-display font-semibold text-2xl text-charcoal mb-2">Session Expired</h1>
            <p className="text-muted-foreground mb-6">{error || "Your guest session has expired or is invalid."}</p>
            <Button variant="primary" className="w-full" onClick={() => router.push("/")}>
              Back to Home
            </Button>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-charcoal text-warm-white">
      <header className="sticky top-0 z-40 bg-charcoal/95 backdrop-blur-sm border-b border-border py-3">
        <div className="container-page flex flex-wrap items-center justify-between gap-2 max-[20rem]:flex-col max-[20rem]:items-start">
          <div className="flex min-w-0 items-center gap-2">
            <LinkIcon className="h-5 w-5 shrink-0 text-accent sm:h-6 sm:w-6" aria-hidden="true" />
            <span className="font-display font-medium text-[clamp(1rem,4vw,1.25rem)]">Together Booth</span>
          </div>
          <div className="flex max-w-full flex-wrap items-center justify-end gap-1 max-[20rem]:w-full max-[20rem]:justify-between">
            <div className="flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-mono bg-charcoal border border-border sm:gap-2 sm:px-3">
              <span className={`w-2 h-2 rounded-full ${connectionStatus === "connected" ? "bg-green-500" : connectionStatus === "connecting" ? "bg-amber-500 animate-pulse" : "bg-rose-500"}`} aria-hidden="true" />
              <span className="capitalize">{connectionStatus}</span>
            </div>
            <Button variant="ghost" size="icon" onClick={() => setShowSettings(true)} aria-label="Settings">
              <Settings className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon" onClick={handleLeave} aria-label="Leave booth">
              <X className="h-5 w-5" />
            </Button>
          </div>
        </div>
        <div className="container-page mt-2 text-center text-sm text-muted-foreground">
          {getStateMessage()}
        </div>
      </header>

      <main className="pt-6 pb-24">
        <div className="container-page">
          {state === "preview" && previewImage && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95" role="dialog" aria-modal="true" aria-label="Photo preview">
              <div className="relative w-full max-w-4xl">
                <div className="aspect-[16/9] rounded-lg overflow-hidden shadow-2xl border border-border">
                  <img src={previewImage} alt="Captured photo preview" className="w-full h-full object-cover" />
                </div>
                <div className="mt-4">
                  <label htmlFor="memory-caption" className="block text-sm text-warm-white mb-2">Caption</label>
                  <input
                    id="memory-caption"
                    value={previewCaption}
                    onChange={(event) => setPreviewCaption(event.target.value)}
                    maxLength={120}
                    placeholder="A moment worth keeping..."
                    className="w-full rounded-lg border border-border bg-charcoal px-4 py-3 text-warm-white placeholder:text-muted-foreground"
                  />
                </div>
                <div className="flex flex-col sm:flex-row gap-3 justify-center mt-4">
                  <Button variant="secondary" onClick={handleRetake} className="w-full sm:w-auto gap-2">
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    Retake
                  </Button>
                  <Button variant="secondary" onClick={handleDownload} className="w-full sm:w-auto gap-2">
                    <Download className="h-4 w-4" aria-hidden="true" />
                    Download
                  </Button>
                  <Button variant="primary" onClick={handleSave} className="w-full sm:w-auto gap-2">
                    <Save className="h-4 w-4" aria-hidden="true" />
                    Save to memories
                  </Button>
                </div>
              </div>
            </div>
          )}

            <div className={`grid md:grid-cols-2 gap-4 ${state === "preview" ? "opacity-50 pointer-events-none" : ""}`}>
            <div className="relative aspect-[16/9] rounded-lg overflow-hidden bg-charcoal border border-border">
              {localVideoSrc ? (
                <video
                  ref={localVideoRef}
                  className="w-full h-full object-cover"
                  autoPlay
                  muted
                  playsInline
                  aria-label="Your camera"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-4 p-6 text-center text-muted-foreground">
                  <Camera className="h-16 w-16 text-muted-foreground/30" aria-hidden="true" />
                  <div>
                    <p className="font-medium text-charcoal">Your camera</p>
                    <p className="text-sm">
                      {localParticipant.hasPermission
                        ? "Camera ready"
                        : localParticipant.hasCamera
                        ? "Starting camera..."
                        : "Requesting permission..."}
                    </p>
                  </div>
                  {!localParticipant.hasPermission && !localParticipant.hasCamera && (
                    <Button variant="outline" onClick={requestCameraPermission} className="gap-2">
                      <Camera className="h-4 w-4" aria-hidden="true" />
                      Allow camera
                    </Button>
                  )}
                </div>
              )}
              <div className="absolute bottom-3 left-3 right-3 flex justify-between">
                <span className="px-2 py-1 text-[10px] font-mono bg-charcoal/80 text-warm-white/80 rounded backdrop-blur-sm">
                  YOU
                </span>
                <div className="flex items-center gap-1.5">
                  <Button variant="ghost" size="icon" onClick={toggleLocalCamera} aria-label={localCameraEnabled ? "Disable camera" : "Enable camera"}>
                    {localCameraEnabled ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
                  </Button>
                </div>
              </div>
            </div>

            <div className="relative aspect-[16/9] rounded-lg overflow-hidden bg-charcoal border border-border">
              {remoteVideoSrc ? (
                <video
                  ref={remoteVideoRef}
                  className="w-full h-full object-cover"
                  autoPlay
                  playsInline
                  aria-label="Partner's camera"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-4 p-6 text-center text-muted-foreground">
                  <Users className="h-16 w-16 text-muted-foreground/30" aria-hidden="true" />
                  <div>
                    <p className="font-medium text-charcoal">Partner&apos;s camera</p>
                    <p className="text-sm">
                      {remoteParticipant?.hasCamera
                        ? "Connecting..."
                        : "Waiting for partner to join..."}
                    </p>
                  </div>
                </div>
              )}
              <div className="absolute bottom-3 left-3 right-3 flex justify-between">
                <span className="px-2 py-1 text-[10px] font-mono bg-charcoal/80 text-warm-white/80 rounded backdrop-blur-sm">
                  PARTNER
                </span>
                <div className="flex items-center gap-1.5 justify-end">
                  {remoteParticipant?.hasCamera && (
                    <span className="px-2 py-1 text-[10px] font-mono bg-green-500/20 text-green-400 rounded backdrop-blur-sm flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" aria-hidden="true" />
                      LIVE
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-4">
            {state === "ready" && (
              <Button
                variant="primary"
                size="lg"
                className="w-full min-w-0 gap-3 sm:w-auto sm:min-w-[200px]"
                onClick={handleStartCapture}
                disabled={!localParticipant.hasCamera || !remoteParticipant?.hasCamera}
              >
                <Camera className="h-6 w-6" aria-hidden="true" />
                <span>Capture</span>
              </Button>
            )}

            {state === "countdown" && (
              <div className="flex items-center justify-center gap-4 w-full sm:w-auto">
                <div className="relative w-20 h-20">
                  <svg className="w-full h-full transform -rotate-90 text-accent" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="45" fill="none" strokeWidth="8" strokeLinecap="round" className="text-charcoal/30" />
                    <circle
                      cx="50"
                      cy="50"
                      r="45"
                      fill="none"
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeDasharray={283}
                      strokeDashoffset={283 * (1 - countdown / COUNTDOWN_DURATION)}
                      className="transition-all duration-700 ease-out"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-4xl font-display font-bold text-warm-white">{countdown}</span>
                  </div>
                </div>
              </div>
            )}

            {state === "error" && (
              <div className="w-full sm:w-auto flex items-center gap-3 p-4 bg-rose-500/20 border border-rose-500/30 rounded-lg">
                <AlertCircle className="h-5 w-5 text-rose-400 flex-shrink-0" aria-hidden="true" />
                <p className="text-rose-100">{error}</p>
                <Button variant="ghost" size="sm" onClick={() => setState("ready")}>
                  Dismiss
                </Button>
              </div>
            )}
          </div>

          {!remoteParticipant && state !== "waiting" && state !== "connecting" && (
            <div className="mt-8 text-center">
              <Card variant="outlined" padding="lg" className="max-w-md mx-auto">
                <CardContent className="flex flex-col items-center gap-4">
                  <LinkIcon className="h-12 w-12 text-muted-foreground/30" aria-hidden="true" />
                  <div className="text-center">
                    <p className="font-medium text-charcoal">Waiting for your partner</p>
                    <p className="text-sm text-muted-foreground mt-1">Share the invitation link so they can join</p>
                  </div>
                  <div className="flex flex-wrap gap-3 justify-center">
                    <Button variant="outline" onClick={() => navigator.clipboard.writeText(window.location.href)} className="gap-2">
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      Copy link
                    </Button>
                    <Button variant="secondary" onClick={() => navigator.share({ url: window.location.href }).catch(() => navigator.clipboard.writeText(window.location.href))} className="gap-2">
                      <Share2 className="h-4 w-4" aria-hidden="true" />
                      Share
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </main>

      {showSettings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => setShowSettings(false)} role="dialog" aria-modal="true" aria-label="Settings">
          <div className="bg-card border border-border rounded-xl p-6 w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-display font-semibold text-lg text-charcoal mb-4">Camera Settings</h3>
            <div className="space-y-4">
              <div>
                <label className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Camera</span>
                  <select className="px-3 py-1.5 bg-muted border border-border rounded-lg text-sm text-charcoal" disabled>
                    <option>Default camera</option>
                  </select>
                </label>
              </div>
              <div>
                <label className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Microphone</span>
                  <select className="px-3 py-1.5 bg-muted border border-border rounded-lg text-sm text-charcoal" disabled>
                    <option>Default microphone</option>
                  </select>
                </label>
              </div>
            </div>
            <Button className="w-full mt-6" onClick={() => setShowSettings(false)}>Close</Button>
          </div>
        </div>
      )}
    </div>
  );
}