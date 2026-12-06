export interface Database {
    public: {
        Tables: {
            profiles: {
                Row: {
                    id: string;
                    display_name: string;
                    avatar_path: string | null;
                    created_at: string;
                    updated_at: string;
                };
                Insert: {
                    id: string;
                    display_name: string;
                    avatar_path?: string | null;
                    created_at?: string;
                    updated_at?: string;
                };
                Update: {
                    id?: string;
                    display_name?: string;
                    avatar_path?: string | null;
                    created_at?: string;
                    updated_at?: string;
                };
            };
            couples: {
                Row: {
                    id: string;
                    partner_one_id: string;
                    partner_two_id: string | null;
                    anniversary_date: string | null;
                    created_at: string;
                    updated_at: string;
                };
                Insert: {
                    id?: string;
                    partner_one_id: string;
                    partner_two_id?: string | null;
                    anniversary_date?: string | null;
                    created_at?: string;
                    updated_at?: string;
                };
                Update: {
                    id?: string;
                    partner_one_id?: string;
                    partner_two_id?: string | null;
                    anniversary_date?: string | null;
                    created_at?: string;
                    updated_at?: string;
                };
            };
            couple_invites: {
                Row: {
                    id: string;
                    couple_id: string;
                    token_hash: string;
                    created_by: string;
                    expires_at: string;
                    accepted_at: string | null;
                    revoked_at: string | null;
                    created_at: string;
                };
                Insert: {
                    id?: string;
                    couple_id: string;
                    token_hash: string;
                    created_by: string;
                    expires_at: string;
                    accepted_at?: string | null;
                    revoked_at?: string | null;
                    created_at?: string;
                };
                Update: {
                    id?: string;
                    couple_id?: string;
                    token_hash?: string;
                    created_by?: string;
                    expires_at?: string;
                    accepted_at?: string | null;
                    revoked_at?: string | null;
                    created_at?: string;
                };
            };
            rooms: {
                Row: {
                    id: string;
                    couple_id: string | null;
                    created_by_user_id: string | null;
                    invite_token_hash: string;
                    status: "waiting" | "active" | "completed" | "closed" | "expired";
                    expires_at: string;
                    created_at: string;
                    closed_at: string | null;
                };
                Insert: {
                    id?: string;
                    couple_id?: string | null;
                    created_by_user_id?: string | null;
                    invite_token_hash: string;
                    status?: "waiting" | "active" | "completed" | "closed" | "expired";
                    expires_at: string;
                    created_at?: string;
                    closed_at?: string | null;
                };
                Update: {
                    id?: string;
                    couple_id?: string | null;
                    created_by_user_id?: string | null;
                    invite_token_hash?: string;
                    status?: "waiting" | "active" | "completed" | "closed" | "expired";
                    expires_at?: string;
                    created_at?: string;
                    closed_at?: string | null;
                };
            };
            room_participants: {
                Row: {
                    id: string;
                    room_id: string;
                    user_id: string | null;
                    guest_session_id: string | null;
                    display_name: string;
                    joined_at: string;
                    left_at: string | null;
                    last_seen_at: string;
                };
                Insert: {
                    id?: string;
                    room_id: string;
                    user_id?: string | null;
                    guest_session_id?: string | null;
                    display_name: string;
                    joined_at?: string;
                    left_at?: string | null;
                    last_seen_at?: string;
                };
                Update: {
                    id?: string;
                    room_id?: string;
                    user_id?: string | null;
                    guest_session_id?: string | null;
                    display_name?: string;
                    joined_at?: string;
                    left_at?: string | null;
                    last_seen_at?: string;
                };
            };
            sessions: {
                Row: {
                    id: string;
                    room_id: string;
                    started_at: string;
                    ended_at: string | null;
                    capture_count: number;
                    created_at: string;
                };
                Insert: {
                    id?: string;
                    room_id: string;
                    started_at?: string;
                    ended_at?: string | null;
                    capture_count?: number;
                    created_at?: string;
                };
                Update: {
                    id?: string;
                    room_id?: string;
                    started_at?: string;
                    ended_at?: string | null;
                    capture_count?: number;
                    created_at?: string;
                };
            };
            photos: {
                Row: {
                    id: string;
                    couple_id: string | null;
                    session_id: string | null;
                    created_by_user_id: string | null;
                    storage_path: string | null;
                    caption: string | null;
                    layout: string;
                    filter: string;
                    captured_at: string;
                    created_at: string;
                    deleted_at: string | null;
                };
                Insert: {
                    id?: string;
                    couple_id?: string | null;
                    session_id?: string | null;
                    created_by_user_id?: string | null;
                    storage_path?: string | null;
                    caption?: string | null;
                    layout?: string;
                    filter?: string;
                    captured_at: string;
                    created_at?: string;
                    deleted_at?: string | null;
                };
                Update: {
                    id?: string;
                    couple_id?: string | null;
                    session_id?: string | null;
                    created_by_user_id?: string | null;
                    storage_path?: string | null;
                    caption?: string | null;
                    layout?: string;
                    filter?: string;
                    captured_at?: string;
                    created_at?: string;
                    deleted_at?: string | null;
                };
            };
            albums: {
                Row: {
                    id: string;
                    couple_id: string;
                    title: string;
                    description: string | null;
                    cover_photo_id: string | null;
                    created_by_user_id: string;
                    created_at: string;
                    updated_at: string;
                };
                Insert: {
                    id?: string;
                    couple_id: string;
                    title: string;
                    description?: string | null;
                    cover_photo_id?: string | null;
                    created_by_user_id: string;
                    created_at?: string;
                    updated_at?: string;
                };
                Update: {
                    id?: string;
                    couple_id?: string;
                    title?: string;
                    description?: string | null;
                    cover_photo_id?: string | null;
                    created_by_user_id?: string;
                    created_at?: string;
                    updated_at?: string;
                };
            };
            album_photos: {
                Row: {
                    album_id: string;
                    photo_id: string;
                    added_at: string;
                };
                Insert: {
                    album_id: string;
                    photo_id: string;
                    added_at?: string;
                };
                Update: {
                    album_id?: string;
                    photo_id?: string;
                    added_at?: string;
                };
            };
            photo_favorites: {
                Row: {
                    photo_id: string;
                    user_id: string;
                    created_at: string;
                };
                Insert: {
                    photo_id: string;
                    user_id: string;
                    created_at?: string;
                };
                Update: {
                    photo_id?: string;
                    user_id?: string;
                    created_at?: string;
                };
            };
            captures: {
                Row: {
                    id: string;
                    room_id: string;
                    initiator_id: string;
                    target_time: string;
                    status: "countdown" | "completed" | "cancelled";
                    created_at: string;
                    completed_at: string | null;
                };
                Insert: {
                    id?: string;
                    room_id: string;
                    initiator_id: string;
                    target_time: string;
                    status?: "countdown" | "completed" | "cancelled";
                    created_at?: string;
                    completed_at?: string | null;
                };
                Update: {
                    id?: string;
                    room_id?: string;
                    initiator_id?: string;
                    target_time?: string;
                    status?: "countdown" | "completed" | "cancelled";
                    created_at?: string;
                    completed_at?: string | null;
                };
            };
        };
        Views: {
            [_ in never]: never;
        };
        Functions: {
            increment_capture_count: {
                Args: {
                    session_id: string;
                };
                Returns: number;
            };
        };
        Enums: {
            room_status: "waiting" | "active" | "completed" | "closed" | "expired";
            capture_status: "countdown" | "completed" | "cancelled";
            photo_layout: "side_by_side";
            photo_filter: "natural" | "warm" | "bw";
        };
        CompositeTypes: {
            [_ in never]: never;
        };
    };
}
export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Couple = Database["public"]["Tables"]["couples"]["Row"];
export type CoupleInvite = Database["public"]["Tables"]["couple_invites"]["Row"];
export type Room = Database["public"]["Tables"]["rooms"]["Row"];
export type RoomParticipant = Database["public"]["Tables"]["room_participants"]["Row"];
export type Session = Database["public"]["Tables"]["sessions"]["Row"];
export type Photo = Database["public"]["Tables"]["photos"]["Row"];
export type Album = Database["public"]["Tables"]["albums"]["Row"];
export type AlbumPhoto = Database["public"]["Tables"]["album_photos"]["Row"];
export type PhotoFavorite = Database["public"]["Tables"]["photo_favorites"]["Row"];
export type Capture = Database["public"]["Tables"]["captures"]["Row"];
//# sourceMappingURL=database.d.ts.map