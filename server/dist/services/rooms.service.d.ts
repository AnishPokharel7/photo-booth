export interface Room {
    id: string;
    couple_id: string | null;
    created_by_user_id: string | null;
    invite_token_hash: string;
    status: "waiting" | "active" | "completed" | "closed" | "expired";
    expires_at: string;
    created_at: string;
    closed_at: string | null;
}
export interface RoomParticipant {
    id: string;
    room_id: string;
    user_id: string | null;
    guest_session_id: string | null;
    display_name: string;
    joined_at: string;
    left_at: string | null;
    last_seen_at: string;
}
export interface CreateRoomInput {
    mode: "guest" | "registered";
    displayName: string;
    coupleId?: string;
    userId?: string;
}
export declare function createRoom(input: CreateRoomInput): Promise<{
    room: Room;
    token: string;
    participant: RoomParticipant;
}>;
export declare function getRoom(roomId: string): Promise<{
    status: string;
    id: string;
    couple_id: string | null;
    created_by_user_id: string | null;
    invite_token_hash: string;
    expires_at: string;
    created_at: string;
    closed_at: string | null;
} | null>;
export declare function getRoomWithParticipants(roomId: string): Promise<{
    room: Room;
    participants: RoomParticipant[];
} | null>;
export declare function findRoomByToken(token: string): Promise<{
    room: Room;
    participants: RoomParticipant[];
} | null>;
export declare function joinRoom(roomId: string, token: string, displayName: string, userId?: string): Promise<{
    participant: RoomParticipant;
    room: Room;
}>;
export declare function leaveRoom(roomId: string, userId?: string, guestSessionId?: string): Promise<void>;
export declare function updateRoomStatus(roomId: string, status: "waiting" | "active" | "completed" | "closed" | "expired"): Promise<void>;
export declare function updateParticipantLastSeen(participantId: string): Promise<void>;
export declare function getRoomParticipants(roomId: string): Promise<RoomParticipant[]>;
//# sourceMappingURL=rooms.service.d.ts.map