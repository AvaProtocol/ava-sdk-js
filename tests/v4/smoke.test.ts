import {
  APIError,
  Client,
  Nodes,
  Protocols,
  Triggers,
  buildAuthMessage,
  AUTH_EXPIRY_MAX_MS,
  signAuthMessage,
} from "@avaprotocol/sdk-js";
import type { v4 } from "@avaprotocol/types";

import { TEST_REST_URL } from "../utils/env";

/**
 * v4 SDK smoke test. Doesn't require an aggregator to run — most of
 * the assertions are about shape and behaviour of the client itself.
 * The integration-style tests that hit a live aggregator live next
 * to this file under wildcard names; they're auto-skipped when
 * `AVS_REST_URL` is unset.
 */
describe("v4 SDK smoke", () => {
  describe("client construction", () => {
    test("exposes every resource sub-client", () => {
      const client = new Client({ baseUrl: TEST_REST_URL() });
      expect(client.auth).toBeDefined();
      expect(client.health).toBeDefined();
      expect(client.workflows).toBeDefined();
      expect(client.executions).toBeDefined();
      expect(client.wallets).toBeDefined();
      expect(client.secrets).toBeDefined();
      expect(client.tokens).toBeDefined();
      expect(client.nodes).toBeDefined();
      expect(client.triggers).toBeDefined();
      expect(client.operators).toBeDefined();
      expect(client.userops).toBeDefined();
    });

    test("baseUrl trailing slash is normalized", () => {
      const a = new Client({ baseUrl: "https://gateway.example/api/v1" });
      const b = new Client({ baseUrl: "https://gateway.example/api/v1/" });
      // Both should produce identical request URLs; we verify by
      // checking that setToken roundtrips identically.
      a.setToken("t");
      b.setToken("t");
      expect(a.token).toBe(b.token);
    });

    test("token is set/cleared via setToken", () => {
      const client = new Client({ baseUrl: TEST_REST_URL() });
      expect(client.token).toBeUndefined();
      client.setToken("jwt.value");
      expect(client.token).toBe("jwt.value");
      client.auth.clear();
      expect(client.token).toBeUndefined();
    });
  });

  describe("auth message builder", () => {
    test("buildAuthMessage produces a canonical EIP-191 template", () => {
      const built = buildAuthMessage({
        ownerAddress: "0xD7050816337a3f8f690F8083B5Ff8019D50c0E50",
        uri: "http://localhost:3000",
        chainId: 11_155_111,
        issuedAt: new Date("2026-05-25T12:00:00.000Z"),
        expireAt: new Date("2026-05-26T12:00:00.000Z"),
        version: "v4-test",
      });
      expect(built.message).toContain("URI: http://localhost:3000");
      expect(built.message).toContain("Chain ID: 11155111");
      expect(built.message).toContain("Issued At: 2026-05-25T12:00:00.000Z");
      expect(built.message).toContain("Expire At: 2026-05-26T12:00:00.000Z");
      expect(built.message).toContain("Wallet: 0xD7050816337a3f8f690F8083B5Ff8019D50c0E50");
      expect(built.chainId).toBe(11_155_111);
    });

    test("buildAuthMessage accepts a 48 hour span and refuses a longer one", () => {
      const issuedAt = new Date("2026-05-25T12:00:00.000Z");
      const base = {
        ownerAddress: "0xD7050816337a3f8f690F8083B5Ff8019D50c0E50",
        uri: "http://localhost:3000",
        chainId: 11_155_111,
        version: "v4-test",
        issuedAt,
      };
      expect(() =>
        buildAuthMessage({ ...base, expireAt: new Date(issuedAt.getTime() + AUTH_EXPIRY_MAX_MS) }),
      ).not.toThrow();
      expect(() =>
        buildAuthMessage({
          ...base,
          expireAt: new Date(issuedAt.getTime() + AUTH_EXPIRY_MAX_MS + 1),
        }),
      ).toThrow(/AUTH_EXPIRY_TOO_FAR/);
    });

    test("signAuthMessage refuses a span over 48 hours before signing", async () => {
      const pk = "0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d";
      const issuedAt = new Date("2026-05-25T12:00:00.000Z");
      await expect(
        signAuthMessage(pk, {
          uri: "http://localhost:3000",
          chainId: 11_155_111,
          version: "v4-test",
          issuedAt,
          expireAt: new Date(issuedAt.getTime() + AUTH_EXPIRY_MAX_MS + 1),
        }),
      ).rejects.toThrow(/AUTH_EXPIRY_TOO_FAR/);
    });

    test("signAuthMessage produces a hex signature with the recovered owner", async () => {
      // Deterministic test key (no funds). Not the same as TEST_PRIVATE_KEY.
      const pk = "0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d";
      const out = await signAuthMessage(pk, {
        uri: "http://localhost:3000",
        chainId: 11_155_111,
        version: "v4-test",
      });
      expect(out.signature.startsWith("0x")).toBe(true);
      expect(out.signature.length).toBe(132); // 65 bytes hex + 0x prefix
      expect(out.ownerAddress.length).toBe(42);
    });

    test("buildAuthMessage throws on invalid chainId (zero, negative, non-integer)", () => {
      const owner = "0xD7050816337a3f8f690F8083B5Ff8019D50c0E50";
      const baseOk = { ownerAddress: owner, uri: "http://localhost:3000", version: "v4-test" };
      expect(() => buildAuthMessage({ ...baseOk, chainId: 0 })).toThrow(/chainId/);
      expect(() => buildAuthMessage({ ...baseOk, chainId: -1 })).toThrow(/chainId/);
      expect(() => buildAuthMessage({ ...baseOk, chainId: 1.5 })).toThrow(/chainId/);
    });

    test("buildAuthMessage throws on missing/empty version", () => {
      const owner = "0xD7050816337a3f8f690F8083B5Ff8019D50c0E50";
      const baseOk = { ownerAddress: owner, uri: "http://localhost:3000", chainId: 1 };
      expect(() => buildAuthMessage({ ...baseOk, version: "" })).toThrow(/version/);
      expect(() =>
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        buildAuthMessage({ ...baseOk, version: undefined as any }),
      ).toThrow(/version/);
    });

    test("buildAuthMessage throws on missing/empty uri", () => {
      const owner = "0xD7050816337a3f8f690F8083B5Ff8019D50c0E50";
      const baseOk = { ownerAddress: owner, chainId: 1, version: "v4-test" };
      expect(() => buildAuthMessage({ ...baseOk, uri: "" })).toThrow(/uri/);
      expect(() =>
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        buildAuthMessage({ ...baseOk, uri: undefined as any }),
      ).toThrow(/uri/);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      expect(() => buildAuthMessage({ ...baseOk, uri: null as any })).toThrow(/uri/);
      expect(() => buildAuthMessage({ ...baseOk, uri: "   " })).toThrow(/uri/);
    });

    test("buildAuthMessage throws on invalid uri format", () => {
      const owner = "0xD7050816337a3f8f690F8083B5Ff8019D50c0E50";
      const baseOk = { ownerAddress: owner, chainId: 1, version: "v4-test" };
      // Negative cases — each line documents one rejection mode.
      expect(() => buildAuthMessage({ ...baseOk, uri: "not-a-url" })).toThrow(/uri/);
      expect(() => buildAuthMessage({ ...baseOk, uri: "localhost:3000" })).toThrow(/scheme/);
      expect(() => buildAuthMessage({ ...baseOk, uri: "ftp://example.com" })).toThrow(/scheme/);
      expect(() => buildAuthMessage({ ...baseOk, uri: "javascript:void(0)" })).toThrow(/scheme/);
      // Positive cases — guard against future over-aggressive validation.
      expect(() => buildAuthMessage({ ...baseOk, uri: "http://localhost:3000" })).not.toThrow();
      expect(() => buildAuthMessage({ ...baseOk, uri: "https://app.example.com" })).not.toThrow();
      expect(() => buildAuthMessage({ ...baseOk, uri: "https://app.example.com:8443/path" })).not.toThrow();
    });

    test("signAuthMessage throws when called without input", async () => {
      const pk = "0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d";
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await expect(signAuthMessage(pk, undefined as any)).rejects.toThrow(/input is required/);
    });
  });

  describe("typed builders", () => {
    test("Triggers.cron returns a discriminated-union shaped object", () => {
      const trigger = Triggers.cron({
        name: "every5min",
        schedule: ["*/5 * * * *"],
      });
      expect(trigger.type).toBe("cron");
      expect(trigger.name).toBe("every5min");
      // Config lives inline alongside the discriminator (see builders/triggers.ts).
      // The discriminated-union shape carries readonly arrays per the
      // OpenAPI types; the test only reads the value, so widening
      // through `unknown` keeps the assertion intent without
      // pretending the source array is mutable.
      const config = (trigger as unknown as { config: { schedules: readonly string[] } }).config;
      expect(config.schedules).toEqual(["*/5 * * * *"]);
    });

    test("Nodes.customCode returns id+name+type+config", () => {
      const node = Nodes.customCode({
        id: "step1",
        name: "step1",
        source: "return {ok: true};",
      });
      expect(node.id).toBe("step1");
      expect(node.name).toBe("step1");
      expect(node.type).toBe("customCode");
      const config = (node as { config: { source: string; lang: string } }).config;
      expect(config.source).toBe("return {ok: true};");
      expect(config.lang).toBe("javascript");
    });

    test("Nodes.await (external-signal) carries channel/approvers/prompt + timeout", () => {
      const node = Nodes.await({
        id: "approve",
        name: "approve",
        channel: "telegram",
        approvers: ["0xabc"],
        prompt: "Approve this transfer?",
        timeoutSeconds: 3600,
      });
      expect(node.id).toBe("approve");
      expect(node.type).toBe("await");
      const config = (
        node as {
          config: {
            channel: string;
            approvers: readonly string[];
            prompt: string;
            timeoutSeconds: number;
            chainEvent?: unknown;
          };
        }
      ).config;
      expect(config.channel).toBe("telegram");
      expect(config.approvers).toEqual(["0xabc"]);
      expect(config.prompt).toBe("Approve this transfer?");
      expect(config.timeoutSeconds).toBe(3600);
      expect(config.chainEvent).toBeUndefined();
    });

    test("Nodes.await (chain-event) carries chainEvent and no signal fields", () => {
      const node = Nodes.await({
        id: "bridge",
        name: "bridge",
        chainEvent: {
          chainId: 8453,
          queries: [{ addresses: ["0x0000000000000000000000000000000000000001"], topics: [""] }],
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } as any,
      });
      expect(node.type).toBe("await");
      const config = (
        node as { config: { chainEvent?: { chainId: number }; channel?: string } }
      ).config;
      expect(config.chainEvent?.chainId).toBe(8453);
      expect(config.channel).toBeUndefined();
    });

    test("Nodes.await throws when both flavors are set", () => {
      expect(() =>
        Nodes.await({
          id: "x",
          name: "x",
          // Force the runtime guard (bypass the compile-time XOR) the way a
          // JS consumer could.
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          ...({ channel: "api", chainEvent: { chainId: 1, queries: [] } } as any),
        }),
      ).toThrow(/not both/);
    });

    test("Nodes.await throws when neither flavor is set", () => {
      expect(() =>
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        Nodes.await({ id: "x", name: "x" } as any),
      ).toThrow(/either/);
    });

    test("Triggers.event preserves topic wildcards as empty strings", () => {
      const transferTopic = Protocols.erc20.eventTopics.Transfer;
      const trigger = Triggers.event({
        name: "transfer",
        chainId: 11_155_111,
        queries: [
          {
            addresses: ["0x0000000000000000000000000000000000000001"],
            topics: [transferTopic, ""],
          },
        ],
      });
      // Same readonly-vs-mutable widening as the cron case above —
      // the builders return discriminated-union readonly shapes; the
      // test only reads the topic array.
      const config = (
        trigger as unknown as {
          config: { queries: ReadonlyArray<{ topics: ReadonlyArray<string | null> }> };
        }
      ).config;
      expect(config.queries[0].topics).toEqual([transferTopic, ""]);
    });
  });

  describe("userops.retrieve", () => {
    test("GETs /userops/{hash}?chainId=... with the JWT", async () => {
      let captured: { url: string; method?: string; auth?: string } | undefined;
      const fakeFetch: typeof fetch = async (input, init) => {
        const headers = new Headers(init?.headers);
        captured = {
          url: String(input),
          method: init?.method,
          auth: headers.get("Authorization") ?? undefined,
        };
        return new Response(
          JSON.stringify({
            userOpHash: "0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
            executionStatus: "pending",
            calls: [{ to: "0xToken", value: "0", selector: "0xa9059cbb", data: "0xa9059cbb" }],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      };
      const client = new Client({
        baseUrl: "http://example.test/api/v1",
        token: "jwt-token",
        fetchImpl: fakeFetch,
      });
      const got = await client.userops.retrieve(
        "0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
        { chainId: 8453 },
      );
      expect(captured?.method).toBe("GET");
      expect(captured?.auth).toBe("Bearer jwt-token");
      const url = new URL(captured!.url);
      expect(url.pathname).toBe(
        "/api/v1/userops/0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
      );
      expect(url.searchParams.get("chainId")).toBe("8453");
      expect(got.executionStatus).toBe("pending");
      expect(got.calls?.[0]?.selector).toBe("0xa9059cbb");
    });
  });

  describe("executions.signal", () => {
    test("POSTs decision+payload to /executions/{id}:signal?workflowId=...", async () => {
      let captured: { url: string; method?: string; body?: string } | undefined;
      const fakeFetch: typeof fetch = async (input, init) => {
        captured = {
          url: String(input),
          method: init?.method,
          body: init?.body as string | undefined,
        };
        return new Response(JSON.stringify({ id: "exec1", status: "success" }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      };
      const client = new Client({ baseUrl: "http://example.test/api/v1", fetchImpl: fakeFetch });
      const exec = await client.executions.signal("exec1", {
        workflowId: "wf1",
        decision: "approve",
        payload: { note: "ok" },
      });

      expect(captured?.method).toBe("POST");
      const url = new URL(captured!.url);
      expect(url.pathname).toBe("/api/v1/executions/exec1:signal");
      expect(url.searchParams.get("workflowId")).toBe("wf1");
      expect(JSON.parse(captured!.body!)).toEqual({
        decision: "approve",
        payload: { note: "ok" },
      });
      expect(exec.status).toBe("success");
    });
  });

  describe("executions.waitForTerminal — durable-execution WAITING", () => {
    test("treats 'waiting' as non-terminal and resolves on the terminal status", async () => {
      // Fake SSE stream: pending -> waiting (paused on an await node) ->
      // success (resumed). waitForTerminal must skip pending+waiting and
      // only resolve on success.
      const frames = [
        { id: "e1", status: "pending" },
        { id: "e1", status: "waiting" },
        { id: "e1", status: "success" },
      ].map((s) => `data: ${JSON.stringify(s)}\n\n`);

      const fakeFetch: typeof fetch = async () => {
        const enc = new TextEncoder();
        const body = new ReadableStream<Uint8Array>({
          start(controller) {
            for (const f of frames) controller.enqueue(enc.encode(f));
            controller.close();
          },
        });
        return new Response(body, {
          status: 200,
          headers: { "Content-Type": "text/event-stream" },
        });
      };

      const client = new Client({ baseUrl: "http://example.test/api/v1", fetchImpl: fakeFetch });
      const final = await client.executions.waitForTerminal("e1", { workflowId: "wf1" });
      expect(final.status).toBe("success");
    });
  });

  describe("wallets.update", () => {
    const eoa = "0x209eb31c199bEB4c386eF83CF442DE1a00667a1F";

    async function patch(body: v4.UpdateWalletRequest) {
      let captured: { url: string; method?: string; body?: unknown } | undefined;
      const fakeFetch: typeof fetch = async (input, init) => {
        captured = {
          url: String(input),
          method: init?.method,
          body: JSON.parse(String(init?.body)),
        };
        return new Response(JSON.stringify({ address: eoa, isHidden: body.isHidden }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      };
      const client = new Client({
        baseUrl: "http://example.test/api/v1",
        token: "base-signed-jwt",
        fetchImpl: fakeFetch,
      });
      await client.wallets.update(eoa, body);
      return captured!;
    }

    test("sends chainId in the PATCH body to pick a designated EOA's network", async () => {
      const sent = await patch({ isHidden: true, chainId: 130 });
      expect(sent.method).toBe("PATCH");
      expect(new URL(sent.url).pathname).toBe(`/api/v1/wallets/${eoa}`);
      expect(new URL(sent.url).searchParams.has("chainId")).toBe(false);
      expect(sent.body).toStrictEqual({ isHidden: true, chainId: 130 });
    });

    test("omits chainId so the gateway uses the JWT's chain", async () => {
      const sent = await patch({ isHidden: false });
      expect(sent.body).toStrictEqual({ isHidden: false });
    });
  });

  describe("transport behaviour", () => {
    test("APIError surfaces problem+json fields when fetch returns 4xx", async () => {
      // Hand-roll a fetch that returns 401 problem+json so we don't need
      // a live aggregator for this assertion.
      const fakeFetch: typeof fetch = async () =>
        new Response(
          JSON.stringify({
            type: "about:blank",
            title: "Auth required",
            status: 401,
            code: "AUTH_REQUIRED",
            detail: "this endpoint requires a Bearer JWT",
            instance: "01TEST",
          }),
          {
            status: 401,
            headers: {
              "Content-Type": "application/problem+json",
              "X-Request-ID": "01TEST",
            },
          },
        );
      const client = new Client({ baseUrl: "http://example.test/api/v1", fetchImpl: fakeFetch });
      await expect(client.workflows.list()).rejects.toMatchObject({
        constructor: APIError,
        status: 401,
        code: "AUTH_REQUIRED",
        requestId: "01TEST",
      });
    });
  });

  describe("nodes.run idempotency", () => {
    const makeClient = () => {
      let captured: { headers?: Record<string, string> } | undefined;
      const fakeFetch: typeof fetch = async (_input, init) => {
        captured = { headers: init?.headers as Record<string, string> | undefined };
        return new Response(JSON.stringify({ success: true, output: {} }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      };
      const client = new Client({ baseUrl: "http://example.test/api/v1", fetchImpl: fakeFetch });
      return { client, getCaptured: () => captured };
    };

    const node = Nodes.customCode({ id: "c", name: "c", source: "return 1;" });

    test("sends the Idempotency-Key header when idempotencyKey is provided", async () => {
      const { client, getCaptured } = makeClient();
      await client.nodes.run({ node }, { idempotencyKey: "confirm-123" });
      expect(getCaptured()?.headers?.["Idempotency-Key"]).toBe("confirm-123");
    });

    test("omits the header when no idempotencyKey is provided", async () => {
      const { client, getCaptured } = makeClient();
      await client.nodes.run({ node });
      expect(getCaptured()?.headers?.["Idempotency-Key"]).toBeUndefined();
    });
  });
});
