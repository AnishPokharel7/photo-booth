export interface Photo {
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
}
export interface UploadPhotoInput {
    coupleId: string;
    sessionId?: string;
    userId: string;
    dataUrl: string;
    caption?: string;
    layout?: "side_by_side";
    filter?: "natural" | "warm" | "bw";
    capturedAt: string;
}
export declare function uploadPhoto(input: UploadPhotoInput): Promise<Photo>;
export declare function getPhotosByCouple(coupleId: string, limit?: number, offset?: number): Promise<Photo[]>;
export declare function getPhoto(photoId: string): Promise<Photo | null>;
export declare function getPhotoWithSignedUrl(photoId: string, expiresIn?: number): Promise<{
    photo: Photo;
    url: string;
} | null>;
export declare function updatePhotoCaption(photoId: string, caption: string, userId: string): Promise<Photo | null>;
export declare function togglePhotoFavorite(photoId: string, userId: string): Promise<{
    favorited: boolean;
}>;
export declare function deletePhoto(photoId: string, userId: string): Promise<boolean>;
export declare const getPhotos: typeof getPhotosByCouple;
export declare const updatePhoto: typeof updatePhotoCaption;
export declare const toggleFavorite: typeof togglePhotoFavorite;
//# sourceMappingURL=photos.service.d.ts.map