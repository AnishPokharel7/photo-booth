export interface ICEServer {
  urls: string | string[];
  username?: string;
  credential?: string;
}

export function getICEServers(): ICEServer[] {
  const servers: ICEServer[] = [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
    { urls: "stun:stun2.l.google.com:19302" },
  ];

  // Add TURN servers if configured
  const turnUrl = process.env.NEXT_PUBLIC_TURN_URL;
  const turnUsername = process.env.NEXT_PUBLIC_TURN_USERNAME;
  const turnCredential = process.env.NEXT_PUBLIC_TURN_CREDENTIAL;

  if (turnUrl && turnUsername && turnCredential) {
    servers.push({
      urls: turnUrl,
      username: turnUsername,
      credential: turnCredential,
    });
  }

  return servers;
}

export interface RTCConfiguration {
  iceServers: ICEServer[];
  iceCandidatePoolSize?: number;
  bundlePolicy?: "max-bundle" | "max-compat" | "balanced";
  rtcpMuxPolicy?: "require" | "negotiate";
}

export function getRTCConfiguration(): RTCConfiguration {
  return {
    iceServers: getICEServers(),
    iceCandidatePoolSize: 10,
    bundlePolicy: "max-bundle",
    rtcpMuxPolicy: "require",
  };
}

export async function createPeerConnection(config?: RTCConfiguration): Promise<RTCPeerConnection> {
  const configuration = config || getRTCConfiguration();
  return new RTCPeerConnection(configuration);
}

export interface MediaConstraints {
  video: {
    facingMode: "user" | "environment";
    width: { ideal: number; max?: number };
    height: { ideal: number; max?: number };
    frameRate?: { ideal: number; max?: number };
  };
  audio: boolean;
}

export function getMediaConstraints(facingMode: "user" | "environment" = "user"): MediaConstraints {
  return {
    video: {
      facingMode,
      width: { ideal: 1280, max: 1920 },
      height: { ideal: 720, max: 1080 },
      frameRate: { ideal: 30, max: 60 },
    },
    audio: false,
  };
}

export async function getLocalStream(constraints?: MediaConstraints): Promise<MediaStream> {
  const mediaConstraints = constraints || getMediaConstraints();
  return navigator.mediaDevices.getUserMedia(mediaConstraints);
}

export function stopStream(stream: MediaStream | null) {
  if (stream) {
    stream.getTracks().forEach(track => track.stop());
  }
}

export async function captureFrame(video: HTMLVideoElement, quality = 0.9): Promise<string> {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas context not available");

  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  ctx.drawImage(video, 0, 0);
  return canvas.toDataURL("image/jpeg", quality);
}

export async function captureSideBySideFrame(
  localVideo: HTMLVideoElement,
  remoteVideo: HTMLVideoElement,
  quality = 0.9
): Promise<string> {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas context not available");

  const width = 1280;
  const height = 720;

  canvas.width = width;
  canvas.height = height;

  const drawVideo = (video: HTMLVideoElement, x: number, w: number) => {
    const aspectRatio = video.videoWidth / video.videoHeight;
    const drawHeight = height;
    const drawWidth = drawHeight * aspectRatio;
    const offsetX = x + (w - drawWidth) / 2;
    ctx.drawImage(video, offsetX, 0, drawWidth, drawHeight);
  };

  ctx.fillStyle = "#1a1a18";
  ctx.fillRect(0, 0, width, height);

  drawVideo(localVideo, 0, width / 2);
  drawVideo(remoteVideo, width / 2, width / 2);

  return canvas.toDataURL("image/jpeg", quality);
}

export function createDataChannel(pc: RTCPeerConnection, label: string): RTCDataChannel {
  return pc.createDataChannel(label, {
    ordered: true,
    maxRetransmits: 3,
  });
}

export function setupDataChannel(
  channel: RTCDataChannel,
  onMessage: (data: any) => void,
  onOpen?: () => void,
  onClose?: () => void,
  onError?: (error: Error) => void
) {
  channel.binaryType = "arraybuffer";

  channel.onopen = () => onOpen?.();
  channel.onclose = () => onClose?.();
  channel.onerror = (error) => onError?.(error as any);
  channel.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      onMessage(data);
    } catch {
      // Handle binary data if needed
      onMessage(event.data);
    }
  };
}

export function sendDataChannelMessage(channel: RTCDataChannel | null, message: any) {
  if (channel && channel.readyState === "open") {
    channel.send(JSON.stringify(message));
  }
}

export function isConnectionConnected(pc: RTCPeerConnection | null): boolean {
  return pc?.connectionState === "connected";
}

export function isConnectionConnecting(pc: RTCPeerConnection | null): boolean {
  return pc?.connectionState === "connecting";
}

export function isConnectionFailed(pc: RTCPeerConnection | null): boolean {
  return pc?.connectionState === "failed" || pc?.connectionState === "disconnected";
}