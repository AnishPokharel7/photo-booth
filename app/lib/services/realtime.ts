import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface SignalingMessage {
  type: "offer" | "answer" | "ice" | "camera-ready" | "capture-start" | "capture-complete" | "capture-cancel" | "hello" | "goodbye";
  peerId: string;
  offer?: RTCSessionDescriptionInit;
  answer?: RTCSessionDescriptionInit;
  candidate?: RTCIceCandidateInit;
  targetTime?: number;
  photoData?: string;
}

export interface RoomPresence {
  userId?: string;
  guestSessionId?: string;
  displayName: string;
  hasCamera: boolean;
  hasPermission: boolean;
  joinedAt: string;
  lastSeenAt: string;
}

class RealtimeService {
  private client: ReturnType<typeof createSupabaseBrowserClient> | null = null;
  private channels: Map<string, any> = new Map();
  private messageHandlers: Map<string, (message: SignalingMessage, peerId: string) => void> = new Map();
  private presenceHandlers: Map<string, (presence: RoomPresence[]) => void> = new Map();

  getClient() {
    if (!this.client) {
      this.client = createSupabaseBrowserClient();
    }
    return this.client;
  }

  async joinRoom(roomId: string, userId?: string, guestSessionId?: string) {
    const supabase = this.getClient();
    if (!supabase) throw new Error("Supabase client not available");

    const channel = supabase.channel(`room:${roomId}`, {
      config: {
        presence: {
          key: userId || guestSessionId || "anonymous",
        },
      },
    });

    // Track presence
    channel.on("presence", { event: "sync" }, () => {
      const state = channel.presenceState();
      const presences: RoomPresence[] = [];
      
      for (const [key, presencesList] of Object.entries(state)) {
        for (const presence of presencesList as any[]) {
          presences.push({
            userId: presence.userId,
            guestSessionId: presence.guestSessionId,
            displayName: presence.displayName,
            hasCamera: presence.hasCamera,
            hasPermission: presence.hasPermission,
            joinedAt: presence.joinedAt,
            lastSeenAt: presence.lastSeenAt,
          });
        }
      }
      
      const handler = this.presenceHandlers.get(roomId);
      if (handler) handler(presences);
    });

    channel.on("presence", { event: "join" }, ({ key, newPresences }) => {
      console.log("User joined:", key, newPresences);
    });

    channel.on("presence", { event: "leave" }, ({ key, leftPresences }) => {
      console.log("User left:", key, leftPresences);
    });

    // Listen for signaling messages
    channel.on("broadcast", { event: "signal" }, ({ payload }) => {
      const handler = this.messageHandlers.get(roomId);
      if (handler) {
        handler(payload as SignalingMessage, payload.peerId);
      }
    });

    // Subscribe to channel
    const { error } = await channel.subscribe(async (status) => {
      if (status === "SUBSCRIBED") {
        // Track our own presence
        await channel.track({
          userId,
          guestSessionId,
          displayName: "User", // Will be updated by component
          hasCamera: false,
          hasPermission: false,
          joinedAt: new Date().toISOString(),
          lastSeenAt: new Date().toISOString(),
        });
      }
    });

    if (error) throw error;

    this.channels.set(roomId, channel);
    return channel;
  }

  async leaveRoom(roomId: string) {
    const channel = this.channels.get(roomId);
    if (channel) {
      await channel.unsubscribe();
      this.channels.delete(roomId);
      this.messageHandlers.delete(roomId);
      this.presenceHandlers.delete(roomId);
    }
  }

  onMessage(roomId: string, handler: (message: SignalingMessage, peerId: string) => void) {
    this.messageHandlers.set(roomId, handler);
  }

  offMessage(roomId: string) {
    this.messageHandlers.delete(roomId);
  }

  onPresenceChange(roomId: string, handler: (presences: RoomPresence[]) => void) {
    this.presenceHandlers.set(roomId, handler);
  }

  offPresenceChange(roomId: string) {
    this.presenceHandlers.delete(roomId);
  }

  async sendMessage(roomId: string, message: SignalingMessage) {
    const channel = this.channels.get(roomId);
    if (!channel) throw new Error("Not joined to room");

    await channel.send({
      type: "broadcast",
      event: "signal",
      payload: message,
    });
  }

  async updatePresence(roomId: string, presence: Partial<RoomPresence>) {
    const channel = this.channels.get(roomId);
    if (!channel) return;

    await channel.track(presence);
  }
}

export const realtimeService = new RealtimeService();

// Server-side realtime functions for broadcast to all room participants
export async function broadcastToRoom(roomId: string, event: string, payload: any) {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.channel(`room:${roomId}`).send({
    type: "broadcast",
    event,
    payload,
  });
  if (error) throw error;
}

export async function broadcastCaptureStart(roomId: string, targetTime: number, initiatorId: string) {
  await broadcastToRoom(roomId, "capture-start", {
    type: "capture-start",
    targetTime,
    initiatorId,
  });
}

export async function broadcastCaptureComplete(roomId: string, photoData: string, peerId: string) {
  await broadcastToRoom(roomId, "capture-complete", {
    type: "capture-complete",
    photoData,
    peerId,
  });
}

export async function broadcastCaptureCancel(roomId: string, initiatorId: string) {
  await broadcastToRoom(roomId, "capture-cancel", {
    type: "capture-cancel",
    initiatorId,
  });
}