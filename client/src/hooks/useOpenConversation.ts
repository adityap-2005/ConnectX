import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { conversationService } from "../services/conversation.service";
import { cacheConversation } from "../services/conversationCache";
import { useAuthStore } from "../stores/auth.store";
import { getApiError } from "../utils/apiError";
import { conversationLocation } from "../utils/conversationLocation";

export function useOpenConversation() {
    const client = useQueryClient();
    const navigate = useNavigate();
    const pending = useRef(false);
    const mounted = useRef(false);
    useEffect(() => {
        mounted.current = true;
        return () => { mounted.current = false; };
    }, []);
    const mutation = useMutation({
        mutationFn: conversationService.create,
    });

    async function openConversation(participantId: string, onOpen?: () => void) {
        if (pending.current) return;
        pending.current = true;
        const { sessionVersion } = useAuthStore.getState();
        try {
            const conversation = await mutation.mutateAsync(participantId);
            if (useAuthStore.getState().sessionVersion !== sessionVersion) return;
            cacheConversation(client, conversation);
            if (!mounted.current) return;
            onOpen?.();
            navigate(conversationLocation(conversation.id));
        } catch {
            // The search view reads the mutation error and keeps its results visible.
        } finally {
            pending.current = false;
        }
    }

    return {
        openConversation,
        isOpening: mutation.isPending,
        openingUserId: mutation.variables,
        error: mutation.isError ? getApiError(mutation.error) : undefined,
    };
}
