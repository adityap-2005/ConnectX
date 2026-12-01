import axios from "axios";

export function getApiError(error: unknown): string {
    if (axios.isAxiosError(error)) {
        if (!error.response) return "Could not reach ConnectX. Check your connection and try again.";
        if (error.response.status >= 500) return "ConnectX is temporarily unavailable. Try again.";
        return (
            error.response?.data?.message ||
            error.message ||
            "Something went wrong"
        );
    }

    if (error instanceof Error) {
        return error.message;
    }

    return "An unexpected error occurred";
}
