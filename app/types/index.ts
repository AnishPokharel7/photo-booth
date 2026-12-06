export interface User {
  id: string;
  email: string;
  display_name: string;
  avatar_path?: string | null;
  created_at: string;
  updated_at: string;
}

export interface Couple {
  id: string;
  partner_one_id: string;
  partner_two_id: string | null;
  anniversary_date?: string | null;
  created_at: string;
  updated_at: string;
}

export interface Room {
  id: string;
  couple_id?: string | null;
  created_by_user_id?: string | null;
  invite_token_hash: string;
  status: "waiting" | "active" | "closed" | "expired";
  expires_at: string;
  created_at: string;
  closed_at?: string | null;
}

export interface RoomParticipant {
  id: string;
  room_id: string;
  user_id?: string | null;
  guest_session_id?: string | null;
  display_name: string;
  joined_at: string;
  left_at?: string | null;
  last_seen_at: string;
}

export interface Photo {
  id: string;
  couple_id?: string | null;
  session_id?: string | null;
  created_by_user_id?: string | null;
  storage_path?: string | null;
  caption?: string | null;
  layout: "side_by_side";
  filter: "natural" | "warm" | "bw";
  captured_at: string;
  created_at: string;
  deleted_at?: string | null;
}

export interface Album {
  id: string;
  couple_id: string;
  title: string;
  description?: string | null;
  cover_photo_id?: string | null;
  created_by_user_id: string;
  created_at: string;
  updated_at: string;
}

export interface AlbumPhoto {
  album_id: string;
  photo_id: string;
  added_at: string;
}

export interface AuthState {
  user: User | null;
  couple: Couple | null;
  loading: boolean;
  error?: string | null;
}

export interface BoothState {
  room: Room | null;
  localParticipant: RoomParticipant | null;
  remoteParticipant: RoomParticipant | null;
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  connectionStatus: "connecting" | "connected" | "disconnected" | "failed";
  captureState: "idle" | "countdown" | "capturing" | "preview" | "saving";
  countdown: number;
  previewImage?: string;
  error?: string | null;
}