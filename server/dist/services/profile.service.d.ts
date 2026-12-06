export interface Profile {
    id: string;
    display_name: string;
    avatar_path: string | null;
    created_at: string;
    updated_at: string;
}
export declare function getProfile(userId: string): Promise<Profile | null>;
export declare function updateProfile(userId: string, updates: Partial<Profile>): Promise<Profile | null>;
export declare function uploadAvatar(userId: string, dataUrl: string): Promise<Profile | null>;
//# sourceMappingURL=profile.service.d.ts.map