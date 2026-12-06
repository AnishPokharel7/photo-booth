export interface Couple {
    id: string;
    partner_one_id: string;
    partner_two_id: string | null;
    anniversary_date: string | null;
    created_at: string;
    updated_at: string;
}
export declare function createCouple(partnerOneId: string): Promise<Couple>;
export declare function getCoupleByUserId(userId: string): Promise<Couple | null>;
export declare function getCouple(coupleId: string, userId: string): Promise<Couple | null>;
export declare function createCoupleInvite(coupleId: string, createdBy: string, expiresInHours?: number): Promise<{
    token: string;
    invite: any;
}>;
export declare function validateCoupleInvite(token: string): Promise<any>;
export declare function acceptCoupleInvite(token: string, userId: string): Promise<{
    success: boolean;
}>;
export declare function updateCouple(coupleId: string, updates: Partial<{
    anniversary_date: string | null;
}>): Promise<Couple>;
//# sourceMappingURL=couples.service.d.ts.map