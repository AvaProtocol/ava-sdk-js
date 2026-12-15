import type { v4 } from "@avaprotocol/types";

import {
  assert7702ChainId,
  assertDelegatedImpl,
  assertPreparedDelegation,
} from "../eoa7702";
import { Transport } from "../internal/transport";

/**
 * `client.wallets.*` — smart-wallet CRUD, the UserOp-driven withdraw
 * action, and EIP-7702 EOA delegation (Track B).
 *
 * A derived wallet is an ERC-6900 / ERC-4337 smart account from
 * `(owner, factory, salt)`. `create` never makes an EOA and never
 * writes `kind: eoa_7702` — that record comes from
 * {@link prepareDelegation} / {@link submitDelegation} after K13.
 *
 * **Auth:**
 * - `list` / `create` (preview resolve) — user JWT **or** partner
 *   assertion (`scope: read`, `sub` = owner EOA)
 * - createNext / update / withdraw / nonce / delegation / budget — user JWT only
 *   (partner assertions are refused on 7702)
 */
export class WalletsResource {
  constructor(private readonly transport: Transport) {}

  /**
   * GET /wallets/{address}/budget — the current permission's total, used and
   * remaining amounts, unmetered rights, retirement health and pending change.
   * Works for legacy workflow-sized permissions too (`sizing: "workflow"`).
   *
   * Pass the chain explicitly. A missing permission is 404; a failed remainder
   * read is 503 BUDGET_READ_UNAVAILABLE, never a stored-total fallback. An
   * unverified retirement is reported separately and does not hide amounts.
   */
  getBudget(address: string, opts: { chainId: number }): Promise<v4.WalletBudget> {
    return this.transport.request<v4.WalletBudget>({
      path: `/wallets/${encodeURIComponent(address)}/budget`,
      query: { chainId: opts.chainId },
    });
  }

  /**
   * GET /wallets — every smart wallet owned by the authenticated
   * EOA (JWT subject, or partner assertion `sub`).
   *
   * Derived identities are global across supported networks. Hidden wallets
   * remain in `data` for archive/restore; `usage` reports the owner-wide active
   * limit and inventory revision. A network hint selects runtime context only.
   *
   * `chainId` is optional runtime context for network observations and a
   * designated EOA. Changing it never filters derived identity membership,
   * changes visibility, or creates another owner quota bucket.
   */
  list(opts?: { chainId?: number }): Promise<v4.WalletList> {
    return this.transport.request<v4.WalletList>({
      path: "/wallets",
      query: opts,
    });
  }

  /**
   * POST /wallets — idempotent "ensure exists". Derives the CREATE2
   * address from `(owner, salt, factory)` and persists the record;
   * calling twice with the same triple returns the same address.
   *
   * The on-chain account is **not** deployed by this call — deployment
   * happens lazily as part of the first UserOp (workflow execution or
   * `withdraw`) via the `initCode` field, so the smart wallet costs
   * zero gas until it's first used.
   *
   * The owner-wide active limit is shared across all supported networks.
   * Archived wallets release a slot. Ensuring an existing identity preserves
   * its visibility and works at capacity; new active identities return
   * 429 `WALLETS_LIMIT_REACHED` when no slot is available.
   *
   * Preview-friendly: partner assertion with EOA `sub` is accepted
   * without a user JWT.
   */
  create(req: v4.CreateWalletRequest): Promise<v4.Wallet> {
    return this.transport.request<v4.Wallet>({
      path: "/wallets",
      method: "POST",
      body: req,
    });
  }

  /**
   * Allocate the next unused global salt. Requires an owner JWT and a stable
   * client key for this logical creation. Retries, including across networks
   * and server restarts, return the same identity with current visibility.
   * Keys remain reserved for the lifetime of the owner inventory.
   * Keys must contain 1–256 printable ASCII characters without spaces.
   */
  async createNext(req: v4.AllocateWalletRequest & { idempotencyKey: string }): Promise<v4.Wallet> {
    const { idempotencyKey, ...body } = req;
    if (typeof idempotencyKey !== "string" || idempotencyKey.length < 1 || idempotencyKey.length > 256 || /[^\x21-\x7e]/.test(idempotencyKey)) {
      throw new Error("Allocation requires an idempotency key of 1 to 256 printable ASCII characters without spaces");
    }
    return this.transport.request<v4.Wallet>({
      path: "/wallets:allocate",
      method: "POST",
      headers: { "Idempotency-Key": idempotencyKey },
      body,
    });
  }

  /**
   * PATCH /wallets/{address} — partial update. `isHidden` is the only
   * field it changes; `chainId` only selects the network, it is never
   * stored. For derived identities archive/restore applies globally, and
   * restoration requires a free owner-wide slot. Designated EOAs keep
   * network-specific visibility, so `chainId` picks which network's EOA
   * record changes and one sign-in can archive on any served chain.
   * Omitted, the gateway uses the JWT's chain, then its default; an
   * explicit chain the gateway does not serve returns 400. Gateway v6.11.0
   * and earlier ignore `chainId` and use the JWT's chain. Keyed by
   * **address**, not salt — callers that still think in salts must look up
   * the address first via `create({ salt })`.
   */
  update(address: string, body: v4.UpdateWalletRequest): Promise<v4.Wallet> {
    return this.transport.request<v4.Wallet>({
      path: `/wallets/${encodeURIComponent(address)}`,
      method: "PATCH",
      body,
    });
  }

  /**
   * POST /wallets/{address}:withdraw — transfer ETH or an ERC-20 out
   * of the smart wallet via a UserOp through the bundler + paymaster.
   *
   * Per-chain config (bundler URL, paymaster address, RPC) is resolved
   * by the gateway from the JWT's `aud` claim or `body.chainId`.
   * The response's `status` is one of `pending | confirmed | failed`:
   * `confirmed` means the bundler returned a receipt synchronously,
   * `pending` means it accepted the UserOp but the receipt hasn't
   * landed yet, `failed` means the bundler rejected the op or it
   * reverted before inclusion.
   */
  withdraw(address: string, req: v4.WithdrawRequest): Promise<v4.WithdrawResponse> {
    return this.transport.request<v4.WithdrawResponse>({
      path: `/wallets/${encodeURIComponent(address)}:withdraw`,
      method: "POST",
      body: req,
    });
  }

  /**
   * GET /wallets/{address}:getNonce — the nonce for the next UserOp the
   * owner signs.
   *
   * The value is the full EntryPoint v0.7 nonce at the owner's
   * validation key (`0x1`): `key << 64 | sequence`, as a decimal string.
   * Put it in `userOp.nonce` unchanged. It exceeds
   * `Number.MAX_SAFE_INTEGER`, so parse it with `BigInt`, never `Number`
   * or `parseInt`. The sequence alone is
   * `BigInt(nonce) & ((1n << 64n) - 1n)`.
   *
   * It reflects mined state only: while an owner UserOp is pending, the
   * value is the nonce that UserOp already uses.
   *
   * Nonces remain per chain even though derived identities are global.
   * `chainId` is optional: omitted, the gateway
   * uses the JWT's `aud` chain, then its own default. A chain the gateway
   * does not serve is treated as its default chain, for both the lookup
   * and the read. A registered global wallet can materialize its runtime row
   * on first use. Pass `chainId` to read a nonce on a chain other than the token's.
   *
   * Used when an external signer needs to assemble a UserOp outside
   * the SDK's bundler path. Most callers don't need this directly —
   * `workflows.simulate` and `wallets.withdraw` handle nonce sourcing
   * internally.
   */
  getNonce(address: string, opts?: { chainId?: number }): Promise<v4.NonceResponse> {
    return this.transport.request<v4.NonceResponse>({
      path: `/wallets/${encodeURIComponent(address)}:getNonce`,
      query: opts,
    });
  }

  /**
   * POST /wallets/{eoa}/delegation:prepare — EIP-7702 authorization
   * the owner signs. Not a session grant; do not send this payload to
   * `policies.prepare`.
   *
   * `delegate` is always SMA-7702. `nonce` is the EOA's pending nonce
   * (aggregator-broadcast, not `nonce+1`). `chainId=0` is refused.
   * First chains: Sepolia and Base. Partner assertions are refused.
   */
  async prepareDelegation(
    address: string,
    opts?: { chainId?: number },
  ): Promise<v4.PreparedDelegation> {
    assert7702ChainId(opts?.chainId);
    const prepared = await this.transport.request<v4.PreparedDelegation>({
      path: `/wallets/${encodeURIComponent(address)}/delegation:prepare`,
      method: "POST",
      body: opts?.chainId !== undefined ? { chainId: opts.chainId } : {},
    });
    assertPreparedDelegation(prepared);
    return prepared;
  }

  /**
   * POST /wallets/{eoa}/delegation:submit — broadcast the signed
   * authorization and persist `kind=eoa_7702` once K13 matches.
   *
   * `200` + `delegated` — designation is visible. `202` + `pending` —
   * type-4 was sent; **poll {@link getDelegation}, do not resubmit**
   * (EOA nonce is unchanged; a second broadcast spends controller gas).
   * Receipt status is not evidence. Stale nonce is `DELEGATION_STALE_NONCE`.
   */
  async submitDelegation(
    address: string,
    req: v4.SubmitDelegationRequest,
  ): Promise<v4.DelegationStatus> {
    assert7702ChainId(req.chainId);
    const status = await this.transport.request<v4.DelegationStatus>({
      path: `/wallets/${encodeURIComponent(address)}/delegation:submit`,
      method: "POST",
      body: req,
    });
    return assertDelegatedImpl(status);
  }

  /**
   * GET /wallets/{eoa}/delegation — K13 code read (`missing` or
   * `delegated`). When `delegated`, the gateway upserts the eoa_7702
   * wallet row so a 202 becomes grantable without a second submit.
   */
  async getDelegation(
    address: string,
    opts?: { chainId?: number },
  ): Promise<v4.DelegationStatus> {
    assert7702ChainId(opts?.chainId);
    const status = await this.transport.request<v4.DelegationStatus>({
      path: `/wallets/${encodeURIComponent(address)}/delegation`,
      query: opts,
    });
    return assertDelegatedImpl(status);
  }

  /**
   * Prepare, sign, submit. On 202, poll GET until `delegated`.
   * GET returns `missing` | `delegated` only — never `pending` —
   * so `missing` after submit means the type-4 is not visible yet,
   * not that delegation failed. Never resubmits.
   *
   * Workflows that should spend from the EOA must name this runner;
   * the gateway does not fall back from an empty derived SW. Execute
   * still requires `eoa_7702_execute: true` on the gateway.
   */
  async delegate(
    address: string,
    opts: { chainId?: number } | undefined,
    sign: (prepared: v4.PreparedDelegation) => Promise<string>,
    poll?: { intervalMs?: number; timeoutMs?: number },
  ): Promise<v4.DelegationStatus> {
    const prepared = await this.prepareDelegation(address, opts);
    const signature = await sign(prepared);
    const submitted = await this.submitDelegation(address, {
      chainId: prepared.chainId,
      nonce: prepared.nonce,
      signature,
    });
    if (submitted.status === "delegated") {
      return submitted;
    }
    const intervalMs = poll?.intervalMs ?? 2_000;
    const timeoutMs = poll?.timeoutMs ?? 60_000;
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
      await new Promise((r) => setTimeout(r, intervalMs));
      const status = await this.getDelegation(address, {
        chainId: prepared.chainId,
      });
      if (status.status === "delegated") {
        return status;
      }
    }
    return submitted;
  }
}
