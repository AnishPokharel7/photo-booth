export interface Album {
    id: string;
    couple_id: string;
    title: string;
    description: string | null;
    cover_photo_id: string | null;
    created_by_user_id: string;
    created_at: string;
    updated_at: string;
}
export interface AlbumPhoto {
    album_id: string;
    photo_id: string;
    added_at: string;
}
export declare function createAlbum(coupleId: string, userId: string, title: string, description?: string): Promise<Album>;
export declare function getAlbums(coupleId: string): Promise<Album[]>;
export declare function getAlbum(albumId: string): Promise<Album | null>;
export declare function updateAlbum(albumId: string, updates: Partial<Album>): Promise<Album | null>;
export declare function deleteAlbum(albumId: string): Promise<boolean>;
export declare function addPhotoToAlbum(albumId: string, photoId: string): Promise<AlbumPhoto | null>;
export declare function removePhotoFromAlbum(albumId: string, photoId: string): Promise<boolean>;
export declare function getAlbumPhotos(albumId: string): Promise<any[]>;
export declare function setAlbumCover(albumId: string, photoId: string): Promise<Album | null>;
//# sourceMappingURL=albums.service.d.ts.map