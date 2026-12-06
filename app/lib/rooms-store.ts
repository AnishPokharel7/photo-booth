import { createHash, randomBytes } from "crypto";

export interface GuestParticipant {
  id: string;
  name: string;
  joinedAt: string;
  leftAt?: string;
}

export interface RoomRecord {
  id: string;
  inviteTokenHash: string;
  mode: "guest" | "registered";
  creatorName: string;
  coupleId?: string;
  status: "waiting" | "active" | "closed" | "expired";
  expiresAt: string;
  createdAt: string;
  participants: GuestParticipant[];
}

const rooms = new Map<string, RoomRecord>();

export function createRoom(input: {
  mode: "guest" | "registered";
  displayName: string;
  coupleId?: string;
}) {
  const token = randomBytes(32).toString("base64url");
  const roomId = randomBytes(16).toString("base64url");
  const now = Date.now();
  const room: RoomRecord = {
    id: roomId,
    inviteTokenHash: hashToken(token),
    mode: input.mode,
    creatorName: input.displayName,
    coupleId: input.coupleId,
    status: "waiting",
    expiresAt: new Date(now + 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(now).toISOString(),
    participants: [],
  };

  rooms.set(roomId, room);
  return { room, token };
}

export function getRoom(roomId: string) {
  const room = rooms.get(roomId);
  if (!room) return null;
  if (new Date(room.expiresAt).getTime() <= Date.now() && room.status !== "expired") {
    room.status = "expired";
  }
  return room;
}

export function findRoomByToken(token: string) {
  const hash = hashToken(token);
  for (const room of rooms.values()) {
    if (room.inviteTokenHash === hash) return room;
  }
  return null;
}

export function joinRoom(roomId: string, token: string, displayName: string) {
  const room = getRoom(roomId);
  if (!room) return { error: "Invalid invitation", status: 404 };
  if (room.status === "expired" || new Date(room.expiresAt).getTime() <= Date.now()) {
    return { error: "Invitation expired", status: 410 };
  }
  if (room.inviteTokenHash !== hashToken(token)) {
    return { error: "Invalid invitation", status: 404 };
  }
  const activeParticipants = room.participants.filter((participant) => !participant.leftAt);
  if (activeParticipants.length >= 2) {
    return { error: "Booth is full", status: 409 };
  }

  const participant: GuestParticipant = {
    id: randomBytes(16).toString("base64url"),
    name: displayName,
    joinedAt: new Date().toISOString(),
  };
  room.participants.push(participant);
  room.status = "active";
  return { participant, room };
}

export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}
