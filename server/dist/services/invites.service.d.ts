export interface InviteData {
    roomId: string;
    creatorName: string;
    status: "valid" | "invalid" | "expired" | "full" | "joined";
    isRegistered: boolean;
}
export declare function validateInvite(token: string): Promise<{
    roomId: string;
    creatorName: string;
    status: string;
    isRegistered: boolean;
} | null>;
export declare function joinInvite(token: string, displayName: string, roomId: string): Promise<{
    success: boolean;
    roomId: string;
}>;
//# sourceMappingURL=invites.service.d.ts.map