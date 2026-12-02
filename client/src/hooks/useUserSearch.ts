import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { userService } from "../services/user.service";
import { useDebounce } from "./useDebounce";

export function useUserSearch(input: string) {
    const term = input.trim().toLowerCase();
    const debouncedTerm = useDebounce(term);
    const isDebouncing = term.length >= 2 && term !== debouncedTerm;
    const activeTerm = term.length >= 2 && !isDebouncing ? debouncedTerm : "";

    const query = useQuery({
        queryKey: ["users", "search", activeTerm],
        queryFn: ({ signal }) => userService.searchUsers(activeTerm, signal),
        enabled: activeTerm.length >= 2,
        staleTime: 60_000,
        refetchOnWindowFocus: false,
        networkMode: "always",
        retry: (failureCount, error) => {
            if (!axios.isAxiosError(error) || axios.isCancel(error)) return false;
            const status = error.response?.status;
            return failureCount < 1 && (status === undefined || status >= 500);
        },
    });

    return { query, term, isDebouncing };
}
