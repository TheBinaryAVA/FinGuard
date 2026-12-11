import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import { app } from "../src/app.js";

let mongo: MongoMemoryServer;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});

beforeEach(async () => {
  await mongoose.connection.db?.dropDatabase();
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

describe("auth and user isolation", () => {
  it("prevents a second user from updating another user's transaction", async () => {
    const first = await request(app).post("/api/v1/auth/signup").send({
      email: "one@example.com",
      password: "correct horse battery",
      displayName: "One"
    });
    expect(first.status).toBe(201);

    const second = await request(app).post("/api/v1/auth/signup").send({
      email: "two@example.com",
      password: "correct horse battery",
      displayName: "Two"
    });
    expect(second.status).toBe(201);

    const created = await request(app)
      .post("/api/v1/transactions")
      .set("Authorization", `Bearer ${first.body.accessToken}`)
      .send({
        type: "expense",
        amountMinor: 1200,
        currency: "USD",
        category: "Food",
        date: "2026-01-01T12:00:00.000Z"
      });
    expect(created.status).toBe(201);

    const denied = await request(app)
      .patch(`/api/v1/transactions/${created.body._id}`)
      .set("Authorization", `Bearer ${second.body.accessToken}`)
      .send({ amountMinor: 1 });

    expect(denied.status).toBe(404);
  });

  it("rejects malformed request bodies under strict validation", async () => {
    const response = await request(app).post("/api/v1/auth/signup").send({
      email: "bad@example.com",
      password: "correct horse battery",
      admin: true
    });
    expect(response.status).toBe(400);
  });
});
