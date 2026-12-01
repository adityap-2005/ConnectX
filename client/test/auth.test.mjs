import { after, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { AxiosError } from "axios";
import { createServer } from "vite";

const vite = await createServer({ server: { middlewareMode: true, ws: false, watch: null } });
after(() => vite.close());
const { api, authApi } = await vite.ssrLoadModule("/src/api/axios.ts");
await vite.ssrLoadModule("/src/api/interceptors.ts");
const { authService } = await vite.ssrLoadModule("/src/services/auth.service.ts");
const { useAuthStore } = await vite.ssrLoadModule("/src/stores/auth.store.ts");
const user = { id: "fixture", email: "fixture@example.test", name: "Fixture" };

function response(config, data, status = 200) {
    return { config, data: { data }, status, statusText: String(status), headers: {} };
}

function reject(config, status) {
    throw new AxiosError("HTTP failure", undefined, config, undefined, response(config, {}, status));
}

beforeEach(() => {
    useAuthStore.getState().clearAuth();
    useAuthStore.getState().setInitialization(true);
});

test("startup shares one refresh and profile lookup, including StrictMode replay", async () => {
    let refreshes = 0;
    let profiles = 0;
    authApi.defaults.adapter = async (config) => {
        assert.equal(config.url, "/auth/refresh");
        assert.equal(config.withCredentials, true);
        refreshes++;
        return response(config, { accessToken: "restored" });
    };
    api.defaults.adapter = async (config) => {
        assert.equal(config.url, "/users/me");
        assert.equal(config.headers.get("Authorization"), "Bearer restored");
        profiles++;
        return response(config, user);
    };

    const startup = authService.initialize();
    assert.equal(authService.initialize(), startup);
    await startup;
    await authService.initialize();
    assert.equal(refreshes, 1);
    assert.equal(profiles, 1);
    assert.equal(useAuthStore.getState().isAuthenticated, true);
    assert.deepEqual(useAuthStore.getState().user, user);
});

test("network and backend failures are retryable, a missing session becomes guest", async () => {
    authApi.defaults.adapter = async () => { throw new AxiosError("Offline"); };
    await authService.initialize();
    assert.equal(useAuthStore.getState().initializationFailed, true);

    authApi.defaults.adapter = async (config) => reject(config, 503);
    await authService.initialize();
    assert.equal(useAuthStore.getState().initializationFailed, true);

    authApi.defaults.adapter = async (config) => reject(config, 401);
    await authService.initialize();
    assert.equal(useAuthStore.getState().initializationFailed, false);
    assert.equal(useAuthStore.getState().isInitializing, false);
    assert.equal(useAuthStore.getState().isAuthenticated, false);
});

test("concurrent and late 401s share a refresh, and retried 401s stop", async () => {
    useAuthStore.getState().setAuth(user, "old");
    const late = Promise.withResolvers();
    let refreshes = 0;
    let attempts = 0;
    authApi.defaults.adapter = async (config) => {
        refreshes++;
        return response(config, { accessToken: "new" });
    };
    api.defaults.adapter = async (config) => {
        attempts++;
        if (config.headers.get("Authorization") === "Bearer old") {
            if (config.url === "/late") await late.promise;
            reject(config, 401);
        }
        if (config.url === "/still-unauthorized") reject(config, 401);
        return response(config, {});
    };
    const delayed = api.get("/late");
    await Promise.all([api.get("/one"), api.get("/two"), api.get("/three")]);
    late.resolve();
    await delayed;
    assert.equal(refreshes, 1);
    assert.equal(attempts, 8);
    await assert.rejects(api.get("/still-unauthorized"), { status: 401 });
    assert.equal(refreshes, 2);
    assert.equal(attempts, 10);
});

test("login and registration errors cannot trigger automatic refresh", async () => {
    authApi.defaults.adapter = async (config) => {
        assert.ok(["/auth/login", "/auth/register"].includes(config.url));
        reject(config, config.url === "/auth/login" ? 401 : 409);
    };
    await assert.rejects(authService.login({}), { status: 401 });
    await assert.rejects(authService.register({}), { status: 409 });
});

test("logout waits for cookie rotation and discards the late access token", async () => {
    useAuthStore.getState().setAuth(user, "old");
    const refreshStarted = Promise.withResolvers();
    const finishRefresh = Promise.withResolvers();
    const requests = [];
    authApi.defaults.adapter = async (config) => {
        requests.push(config.url);
        if (config.url === "/auth/refresh") {
            refreshStarted.resolve();
            await finishRefresh.promise;
            return response(config, { accessToken: "new" });
        }
        return response(config, {});
    };
    api.defaults.adapter = async (config) => reject(config, 401);

    const failedRequest = assert.rejects(api.get("/users/me"), /Session changed/);
    await refreshStarted.promise;
    const logout = authService.logout();
    assert.deepEqual(requests, ["/auth/refresh"]);
    assert.equal(useAuthStore.getState().accessToken, null);
    finishRefresh.resolve();
    await logout;
    await failedRequest;
    assert.deepEqual(requests, ["/auth/refresh", "/auth/logout"]);
    assert.equal(useAuthStore.getState().isAuthenticated, false);
    assert.equal(useAuthStore.getState().accessToken, null);
});

test("failed logout rejects and clears local auth", async () => {
    useAuthStore.getState().setAuth(user, "old");
    authApi.defaults.adapter = async (config) => reject(config, 503);
    await assert.rejects(authService.logout(), { status: 503 });
    assert.equal(useAuthStore.getState().accessToken, null);
    assert.equal(useAuthStore.getState().isLoggingOut, false);
});
