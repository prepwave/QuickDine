import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import request from "supertest";
import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { protect, adminOnly } from "../middlewares/auth.js";
import adminRoutes from "../routes/adminRautes.js";
import { registerUser } from "../controllers/authControllers.js";

process.env.JWT_SECRET = process.env.JWT_SECRET || "test-jwt-secret-for-unit-tests";

function createTestApp() {
  const app = express();
  app.use(express.json());
  app.post("/api/auth/register", registerUser);
  app.use("/api/admin", adminRoutes);
  app.get("/api/admin-check", protect, adminOnly, (_req, res) => {
    res.json({ ok: true });
  });
  return app;
}

test("QuickDine Security: unauthorized admin requests return 401", async () => {
  const app = createTestApp();
  for (const [method, url] of [
    ["get", "/api/admin/restaurant"],
    ["put", "/api/admin/restaurant/507f1f77bcf86cd799439011/approve"],
    ["get", "/api/admin/stats"],
  ] as const) {
    const res = await request(app)[method](url);
    assert.equal(res.status, 401, `${method.toUpperCase()} ${url} must require auth`);
  }
});

test("QuickDine Security: invalid and expired JWT requests return 401", async () => {
  const app = createTestApp();
  const invalidRes = await request(app)
    .get("/api/admin/stats")
    .set("Authorization", "Bearer invalid.jwt.token");
  assert.equal(invalidRes.status, 401);

  const expiredToken = jwt.sign(
    { id: "507f1f77bcf86cd799439011" },
    process.env.JWT_SECRET!,
    { expiresIn: -10 }
  );
  const expiredRes = await request(app)
    .get("/api/admin/stats")
    .set("Authorization", `Bearer ${expiredToken}`);
  assert.equal(expiredRes.status, 401);
});

test("QuickDine Security: normal user and owner are denied admin routes (403), admin is allowed (200)", async () => {
  const app = createTestApp();
  const origFindById = User.findById;

  const mockFindById = (role: string) =>
    ((id: string) => ({
      select: async () => ({ _id: id, email: `${role}@test.local`, role }),
    })) as unknown as typeof User.findById;

  try {
    const token = jwt.sign({ id: "507f1f77bcf86cd799439011" }, process.env.JWT_SECRET!);

    User.findById = mockFindById("user");
    const userRes = await request(app)
      .get("/api/admin-check")
      .set("Authorization", `Bearer ${token}`);
    assert.equal(userRes.status, 403);

    User.findById = mockFindById("owner");
    const ownerRes = await request(app)
      .get("/api/admin-check")
      .set("Authorization", `Bearer ${token}`);
    assert.equal(ownerRes.status, 403);

    User.findById = mockFindById("admin");
    const adminRes = await request(app)
      .get("/api/admin-check")
      .set("Authorization", `Bearer ${token}`);
    assert.equal(adminRes.status, 200);
    assert.equal(adminRes.body.ok, true);
  } finally {
    User.findById = origFindById;
  }
});

test("QuickDine Security: self-registration cannot assign admin role; owner and user roles work", async () => {
  const app = createTestApp();
  const origFindOne = User.findOne;
  const origCreate = User.create;
  const createdRoles: string[] = [];

  User.findOne = (async () => null) as unknown as typeof User.findOne;
  User.create = (async (doc: { name: string; email: string; phone?: string; role: string }) => {
    createdRoles.push(doc.role);
    return {
      _id: "507f1f77bcf86cd799439012",
      name: doc.name,
      email: doc.email,
      phone: doc.phone,
      role: doc.role,
    };
  }) as unknown as typeof User.create;

  try {
    const adminAttempt = await request(app).post("/api/auth/register").send({
      name: "Attacker",
      email: "attacker@test.local",
      password: "Password123!",
      role: "admin",
    });
    assert.equal(adminAttempt.status, 201);
    assert.equal(adminAttempt.body.role, "user");

    const ownerAttempt = await request(app).post("/api/auth/register").send({
      name: "Owner",
      email: "owner@test.local",
      password: "Password123!",
      role: "owner",
    });
    assert.equal(ownerAttempt.status, 201);
    assert.equal(ownerAttempt.body.role, "owner");

    assert.deepEqual(createdRoles, ["user", "owner"]);
  } finally {
    User.findOne = origFindOne;
    User.create = origCreate;
  }
});

test("QuickDine Security: protect middleware does not log tokens, headers, or PII", async () => {
  const app = createTestApp();
  const origFindById = User.findById;
  const origLog = console.log;
  const logged: string[] = [];

  User.findById = ((id: string) => ({
    select: async () => ({ _id: id, email: "secret@test.local", role: "admin" }),
  })) as unknown as typeof User.findById;
  console.log = (...args: unknown[]) => {
    logged.push(args.map(String).join(" "));
  };

  try {
    const token = jwt.sign({ id: "507f1f77bcf86cd799439011" }, process.env.JWT_SECRET!);
    await request(app)
      .get("/api/admin-check")
      .set("Authorization", `Bearer ${token}`);
    const joined = logged.join("\n");
    assert.equal(joined.includes(token), false, "JWT token must not be logged");
    assert.equal(joined.includes("secret@test.local"), false, "User email must not be logged");
  } finally {
    User.findById = origFindById;
    console.log = origLog;
  }
});
