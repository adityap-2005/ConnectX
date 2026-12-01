import { randomUUID } from "node:crypto";
import jwt from "jsonwebtoken";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, test, vi } from "vitest";

const testDatabase = process.env.CONNECTX_TEST_DATABASE_URL;

describe.skipIf(!testDatabase)("authentication with PostgreSQL", () => {
    const email = `auth-test-${randomUUID()}@example.test`;
    const password = randomUUID();
    const origin = "http://localhost:5173";
    const refreshSecret = randomUUID();
    let app: typeof import("../src/app").default;
    let prisma: typeof import("../src/config/prisma").default;

    beforeAll(async () => {
        vi.stubEnv("DATABASE_URL", testDatabase);
        vi.stubEnv("CLIENT_URL", origin);
        vi.stubEnv("JWT_ACCESS_SECRET", randomUUID());
        vi.stubEnv("JWT_REFRESH_SECRET", refreshSecret);
        ({ default: prisma } = await import("../src/config/prisma"));
        ({ default: app } = await import("../src/app"));
        await prisma.$connect();
    });

    afterAll(async () => {
        try {
            await prisma?.user.deleteMany({ where: { email } });
        } finally {
            await prisma?.$disconnect();
            vi.unstubAllEnvs();
        }
    });

    function auth(path: string, body = {}) {
        return request(app).post(`/api/auth/${path}`).set("Origin", origin).send(body);
    }

    function cookie(response: request.Response) {
        return response.headers["set-cookie"][0].split(";")[0];
    }

    test("registers, logs in, reads profile, rotates exactly once and revokes on logout", async () => {
        await auth("register", { name: "Fixture", email: email.toUpperCase(), password }).expect(201);
        await auth("register", { name: "Fixture", email, password }).expect(409);
        await auth("login", { email, password: randomUUID() }).expect(401);
        const login = await auth("login", { email, password }).expect(200);
        const original = cookie(login);
        expect(login.body.data).not.toHaveProperty("refreshToken");
        const cookieFlags = login.headers["set-cookie"][0].split(";").slice(1).join(";");
        expect(cookieFlags).toContain("HttpOnly");
        expect(cookieFlags).toContain("Path=/api/auth");
        expect(cookieFlags).toContain("SameSite=Lax");
        expect(login.headers["access-control-allow-origin"]).toBe(origin);
        expect(login.headers["access-control-allow-credentials"]).toBe("true");

        await request(app).get("/api/users/me").expect(401);
        const profile = await request(app).get("/api/users/me")
            .set("Authorization", `Bearer ${login.body.data.accessToken}`).expect(200);
        expect(profile.body.data.email).toBe(email);

        const results = await Promise.all([
            auth("refresh").set("Cookie", original),
            auth("refresh").set("Cookie", original)
        ]);
        expect(results.map((result) => result.status).sort()).toEqual([200, 401]);
        const rotated = results.find((result) => result.status === 200)!;
        expect(cookie(rotated) !== original).toBe(true);
        expect(Object.keys(rotated.body.data)).toEqual(["accessToken"]);
        await request(app).get("/api/users/me")
            .set("Authorization", `Bearer ${rotated.body.data.accessToken}`).expect(200);

        const logout = await auth("logout").set("Cookie", cookie(rotated)).expect(200);
        expect(cookie(logout)).toBe("refreshToken=");
        await auth("refresh").set("Cookie", cookie(rotated)).expect(401);
        const stored = await prisma.refreshToken.findMany({
            where: { userId: profile.body.data.id },
            select: { tokenHash: true, revokedAt: true }
        });
        expect(stored).toHaveLength(2);
        expect(stored.every((row) => row.revokedAt && /^[0-9a-f]{64}$/.test(row.tokenHash))).toBe(true);
    });

    test("rejects missing and expired cookies, untrusted origins and form posts", async () => {
        await auth("refresh").expect(401);
        const malformed = await request(app).post("/api/auth/login")
            .type("json").send('{"password":').expect(400);
        expect(malformed.body.message).toBe("Invalid request body");
        const expired = jwt.sign({}, refreshSecret, { subject: "fixture", expiresIn: -1 });
        await auth("refresh").set("Cookie", `refreshToken=${expired}`).expect(401);
        await request(app).post("/api/auth/logout").set("Origin", "https://external.example.test").send({}).expect(403);
        await request(app).post("/api/auth/logout").type("form").send({ ignored: true }).expect(415);
    });
});
