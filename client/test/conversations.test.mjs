import assert from "node:assert/strict";
import { after, test } from "node:test";
import { createServer } from "vite";
import { QueryClient } from "@tanstack/react-query";

const vite = await createServer({ server: { middlewareMode: true, ws: false, watch: null } });
after(() => vite.close());
const { cacheMessage, conversationKeys, mergeMessageHistory, sortConversations } =
    await vite.ssrLoadModule("/src/services/conversationCache.ts");
const { conversationService } = await vite.ssrLoadModule("/src/services/conversation.service.ts");
const { api } = await vite.ssrLoadModule("/src/api/axios.ts");

const message = (id, second, conversationId = "first") => ({
    id,
    conversationId,
    content: id,
    createdAt: `2026-01-01T12:00:${String(second).padStart(2, "0")}.000Z`,
    senderId: "sender",
    sender: { id: "sender", name: "Sender" },
});
const page = (messages, nextCursor = null) => ({ messages, pagination: { hasMore: !!nextCursor, nextCursor } });
const summary = (id, updatedAt, messages = []) => ({ id, updatedAt, createdAt: updatedAt, participants: [], messages });

test("message service requests the cursor and forwards cancellation", async () => {
    const controller = new AbortController();
    const body = { data: [message("new", 5)], pagination: { hasMore: true, nextCursor: "next" } };
    api.defaults.adapter = async (config) => {
        assert.equal(config.url, "/conversations/first/messages");
        assert.equal(config.signal, controller.signal);
        assert.deepEqual(config.params, { limit: 20, cursor: "opaque" });
        return { config, status: 200, headers: {}, data: body };
    };
    assert.deepEqual(await conversationService.messages("first", "opaque", controller.signal), {
        messages: body.data, pagination: body.pagination,
    });
});

test("socket messages deduplicate and reorder previews without regressing on older events", () => {
    const client = new QueryClient();
    const newMessage = message("new", 10);
    const older = message("older", 3);
    const later = message("later", 5, "second");
    client.setQueryData(conversationKeys.list, sortConversations([
        summary("first", older.createdAt, [older]),
        summary("second", later.createdAt, [later]),
    ]));
    const historyKey = conversationKeys.messages("first");
    client.setQueryData(historyKey, { pages: [page([older])], pageParams: [null] });

    cacheMessage(client, newMessage);
    cacheMessage(client, newMessage);
    cacheMessage(client, message("middle", 6));

    const history = client.getQueryData(historyKey);
    assert.deepEqual(history.pages[0].messages.map(({ id }) => id), ["older", "middle", "new"]);
    const list = client.getQueryData(conversationKeys.list);
    assert.deepEqual(list.map(({ id }) => id), ["first", "second"]);
    assert.equal(list[0].messages[0].id, "new");
    client.clear();
});

test("a REST pagination response preserves messages received in flight and its server cursor", () => {
    const first = message("first", 5);
    const latest = message("latest", 10);
    const older = message("older", 1);
    const previous = { pages: [page([first, latest], "first")], pageParams: [null] };
    const incoming = { pages: [page([first], "first"), page([older])], pageParams: [null, "first"] };
    const merged = mergeMessageHistory(previous, incoming);
    assert.deepEqual(merged.pages.flatMap(({ messages }) => messages.map(({ id }) => id)), ["first", "latest", "older"]);
    assert.deepEqual(merged.pageParams, [null, "first"]);
    assert.equal(merged.pages[0].pagination.nextCursor, "first");
});
