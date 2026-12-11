"use client";

import { createBrowserClient } from "@supabase/ssr";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";

class ApiClient {
  private baseUrl: string;
  private supabaseClient: ReturnType<typeof createBrowserClient> | null = null;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  private getSupabaseClient() {
    if (!this.supabaseClient) {
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      if (url && anonKey) {
        this.supabaseClient = createBrowserClient(url, anonKey);
      }
    }
    return this.supabaseClient;
  }

  private async getAuthHeaders(): Promise<Record<string, string>> {
    const supabase = this.getSupabaseClient();
    if (!supabase) return {};

    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.access_token) return {};

    return {
      "Authorization": `Bearer ${session.access_token}`,
      "Content-Type": "application/json",
    };
  }

  private async request<T>(
    method: string,
    endpoint: string,
    data?: unknown,
    options: RequestInit = {}
  ): Promise<T> {
    const headers = await this.getAuthHeaders();
    const url = `${this.baseUrl}${endpoint}`;

    const response = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...headers,
        ...options.headers,
      },
      body: data ? JSON.stringify(data) : undefined,
      ...options,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new ApiError(
        response.status,
        errorData.error?.code || "API_ERROR",
        errorData.error?.message || "Request failed",
        errorData.error?.details
      );
    }

    return response.json();
  }

  async get<T>(endpoint: string, params?: Record<string, string>): Promise<T> {
    const url = new URL(`${this.baseUrl}${endpoint}`, window.location.origin);
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        url.searchParams.append(key, value);
      });
    }
    return this.request<T>("GET", url.pathname + url.search);
  }

  async post<T>(endpoint: string, data?: unknown): Promise<T> {
    return this.request<T>("POST", endpoint, data);
  }

  async patch<T>(endpoint: string, data?: unknown): Promise<T> {
    return this.request<T>("PATCH", endpoint, data);
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>("DELETE", endpoint);
  }

  // Auth endpoints
  async signIn(email: string, password: string) {
    return this.post("/auth/sign-in", { email, password });
  }

  async signUp(email: string, password: string, displayName: string) {
    return this.post("/auth/sign-up", { email, password, displayName });
  }

  async signOut() {
    return this.post("/auth/sign-out");
  }

  async getSession() {
    return this.get("/auth/session");
  }

  // Profile endpoints
  async getProfile() {
    return this.get("/profile");
  }

  async updateProfile(data: { display_name?: string }) {
    return this.patch("/profile", data);
  }

  async uploadAvatar(avatarDataUrl: string) {
    return this.post("/profile/avatar", { avatar_data_url: avatarDataUrl });
  }

  // Rooms endpoints
  async createRoom(data: { mode: "guest" | "registered"; displayName: string; coupleId?: string }) {
    return this.post("/rooms", data);
  }

  async getRoom(roomId: string) {
    return this.get(`/rooms/${roomId}`);
  }

  async joinRoom(roomId: string, displayName: string, token: string) {
    return this.post(`/rooms/${roomId}/join`, { displayName, token });
  }

  async leaveRoom(roomId: string, guestSessionId?: string) {
    return this.post(`/rooms/${roomId}/leave`, { guestSessionId });
  }

  async getRoomParticipants(roomId: string) {
    return this.get(`/rooms/${roomId}/participants`);
  }

  // Guest endpoint for fetching room data
  async getRoomAsGuest(roomId: string, guestSessionId: string) {
    return this.get(`/rooms/${roomId}/guest`, { guestSessionId });
  }

  // Invitations
  async validateInvite(token: string) {
    return this.get(`/invites/${token}`);
  }

  async joinInvite(token: string, displayName: string) {
    return this.post(`/invites/${token}/join`, { displayName });
  }

  // Photos
  async uploadPhoto(data: { coupleId: string; sessionId?: string; dataUrl: string; caption?: string; layout?: string; filter?: string; capturedAt: string }) {
    return this.post("/photos", data);
  }

  async getPhotos(coupleId: string, limit = 50, offset = 0) {
    return this.get("/photos", { coupleId, limit: limit.toString(), offset: offset.toString() });
  }

  async getPhoto(photoId: string) {
    return this.get(`/photos/${photoId}`);
  }

  async updatePhoto(photoId: string, data: { caption?: string; favorite?: boolean }) {
    return this.patch(`/photos/${photoId}`, data);
  }

  async deletePhoto(photoId: string) {
    return this.delete(`/photos/${photoId}`);
  }

  async toggleFavorite(photoId: string) {
    return this.post(`/photos/${photoId}/favorite`, { favorite: true });
  }

  // Albums
  async createAlbum(data: { coupleId: string; title: string; description?: string }) {
    return this.post("/albums", data);
  }

  async getAlbums(coupleId: string) {
    return this.get("/albums", { coupleId });
  }

  async getAlbum(albumId: string) {
    return this.get(`/albums/${albumId}`);
  }

  async updateAlbum(albumId: string, data: { title?: string; description?: string; coverPhotoId?: string }) {
    return this.patch(`/albums/${albumId}`, data);
  }

  async deleteAlbum(albumId: string) {
    return this.delete(`/albums/${albumId}`);
  }

  async addPhotoToAlbum(albumId: string, photoId: string) {
    return this.post(`/albums/${albumId}/photos`, { photoId });
  }

  async removePhotoFromAlbum(albumId: string, photoId: string) {
    return this.delete(`/albums/${albumId}/photos/${photoId}`);
  }

  // Couples
  async createCouple() {
    return this.post("/couples", { action: "create" });
  }

  async getCouple(coupleId?: string) {
    return this.get("/couples", coupleId ? { coupleId } : undefined);
  }

  async updateCouple(coupleId: string, data: { anniversary_date?: string }) {
    return this.patch(`/couples/${coupleId}`, data);
  }

  async createCoupleInvite(coupleId: string) {
    return this.post("/couples/invites", { coupleId, action: "invite" });
  }

  async acceptCoupleInvite(token: string) {
    return this.post(`/couples/invites/${token}/accept`, { token });
  }

  // Health check
  async healthCheck() {
    return this.get("/health");
  }
}

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    public message: string,
    public details?: unknown
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export const apiClient = new ApiClient();