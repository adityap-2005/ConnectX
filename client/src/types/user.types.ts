import type { User } from "./auth.types";

export interface UserSearchResult {
    id: string;
    name: string;
    createdAt: string;
}

export interface UserProfile extends User {
    lastSeenAt: string | null;
    createdAt: string;
    updatedAt?: string;
}
