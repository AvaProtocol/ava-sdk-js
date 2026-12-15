# @avaprotocol/sdk-js

## 5.5.0

### Minor Changes

- ce1f8a8: `wallets.update(address, { isHidden, chainId })` archives or restores a designated EOA on a named network, so one sign-in covers every served chain. Derived smart-wallet visibility stays shared across networks. Omitted, the gateway uses the JWT's chain, then its default; an explicit chain the gateway does not serve returns 400. Needs a gateway that includes EigenLayer-AVS#961; v6.11.0 and earlier ignore `chainId` and use the JWT's chain. The body is now typed as `v4.UpdateWalletRequest`.

  The regenerated spec also adds types already on the gateway: `BudgetGasFunding` and `gasFunding` on `PreparePolicyRequest` and the prepared owner operation (sponsored budget installs), the `erc20_approval_logs` approval-discovery source used on Unichain and Robinhood Chain, `enabled`, `chargeAmount` and `matchedRule` on `ValueFee`, and the 400 response on `PATCH /wallets/{address}`.

### Patch Changes

- Updated dependencies [ce1f8a8]
  - @avaprotocol/types@5.5.0

## 5.4.0

### Minor Changes

- 9cdaadf: Expose one run's need on report-mode simulate verdicts: `SessionAuthorization.perRun`, `perRunUnsizedTokens` and `perRunNativeUnsized`. `perRun` is sized for a single run from what the simulation sent and is never multiplied by the runs left. The regenerated spec also adds the `GET /networks` types (`NetworkInfo`, `NetworkList`) and the auth exchange's 403 and 503 responses already on the gateway.

### Patch Changes

- Updated dependencies [9cdaadf]
  - @avaprotocol/types@5.4.0

## 5.3.0

### Minor Changes

- 1f13bd9: Expose global MA v2 wallet identities and owner-wide active usage. Add durable, owner-authenticated automatic salt allocation through `wallets.createNext`. Existing explicit-salt ensure and archive/restore now share identities and visibility across supported networks.

### Patch Changes

- Updated dependencies [1f13bd9]
  - @avaprotocol/types@5.3.0

## 5.2.4

### Patch Changes

- 03d4972: Expose the optional `Problem.onChainCleanup` payload for
  `BUDGET_RETIRED_GRANT_INSTALLED`. Budget preparation and submission preserve the
  owner-directed removal call without submitting or retrying it automatically.
- Updated dependencies [03d4972]
  - @avaprotocol/types@5.2.4

## 5.2.3

### Patch Changes

- bd8d88c: Expose `onChainCleanupRequired` on session-policy list, detail and submit
  responses. A revoked policy can still require on-chain removal when its cleanup
  payload is unavailable. Sync the OpenAPI contract from EigenLayer-AVS #894 and
  document that policy reads reconcile completed removals.
  The spec sync also includes the gateway's current unknown-authority refusal
  documentation.
- Updated dependencies [bd8d88c]
  - @avaprotocol/types@5.2.3

## 5.2.2

### Patch Changes

- 6702f2b: Expose optional `Problem.submissionStarted` and `Problem.ownerDelegate` from
  [AvaProtocol/EigenLayer-AVS #890](https://github.com/AvaProtocol/EigenLayer-AVS/pull/890)
  for budget submit recovery and unsupported owner-account guidance. Sync the
  owner-refusal and partial-revoke error documentation from gateway commit
  `dcd1cd8f`, including the OpenAPI 3.0-compatible delegate schema from gateway
  #891. Include a published documentation example for explicit tri-state recovery.
  No SDK method, signing, retry or submission behavior changes.
- Updated dependencies [6702f2b]
  - @avaprotocol/types@5.2.2

## 5.2.1

### Patch Changes

- Updated dependencies [f70c9c8]
  - @avaprotocol/types@5.2.1

## 5.2.0

### Minor Changes

- 6bd5315: Remove `MAX_NATIVE_RECIPIENTS` and the recipient count check in `SessionPolicyActions.nativeTransfer`. The gateway is the only place the cap lives: it applies to the wallet's whole grant, merged across every automation, which one builder call can't see, and it refuses more at prepare with `SESSION_POLICY_TOO_MANY_NATIVE_RECIPIENTS`. The gateway's cap rises from 5 to 20 (EigenLayer-AVS `MaxNativeRecipients`).
- 6bd5315: Add typed owner-signed Manual workflow preparation and signature-only execution
  submission from EigenLayer-AVS #871. Export the priced v0.7 operation and handoff
  request/response types. Continue receipt polling through the existing UserOps
  resource; transport failures never trigger an automatic replacement operation.
- 6bd5315: Add the stored wallet-budget owner-operation API from EigenLayer-AVS #886:
  `wallets.getBudget`, `policies.getPreparation`, `policies.submitPreparation`
  and `policies.prepareCancel`, with explicit chains and exported budget types.
  Submit sends only the signature; recovery never prepares or broadcasts again.

  `PreparedPolicy.digest` and `typedData` are now optional because budget
  preparations return `signing.kind: "owner_operation"` instead. Callers signing
  a prepared policy must distinguish the signing path. `policies.grant` remains
  the legacy typed-data helper and refuses owner-operation replies before calling
  the signer. Legacy prepare/submit endpoints remain available.

  Budget additions may omit `startNewTotals`; only an explicit true requests new
  totals. Native-transfer `reserveGas` remains optional. Legacy grant submission
  also preserves the gateway's delegated-recipient acknowledgements, including
  the authoritative merged acknowledgements from prepare. Signing remains gated
  by the gateway and this release enables no flags.

### Patch Changes

- 6bd5315: The `ClientOptions.baseUrl` example names the production gateway, `https://api.avaprotocol.org/api/v1`. It named `gateway.avaprotocol.org`, which does not resolve.
- Updated dependencies [6bd5315]
- Updated dependencies [6bd5315]
  - @avaprotocol/types@5.2.0

## 5.1.0

### Minor Changes

- 6fe97a9: `wallets.getNonce(address, { chainId })` reads the nonce on a named chain. The gateway looks the wallet up on the chain it reads, so a wallet registered on a chain other than the token's needs `chainId`; without it the call is a 404. Needs a gateway that includes EigenLayer-AVS#868; earlier gateways check the wallet on their default chain whatever `chainId` says.

### Patch Changes

- 6fe97a9: Regenerate the OpenAPI types from EigenLayer-AVS staging:

  - `getNonce` returns the full EntryPoint v0.7 nonce at the owner's validation key (`key << 64 | sequence`). Use it as `userOp.nonce` unchanged and parse it with `BigInt`. `wallets.getNonce` documents this.
  - Policies submit declares its `503 POLICIES_ENTITY_UNVERIFIED` response, which the gateway has returned since v5.0.0. `policies.submit` documents it.
  - Describes `SESSION_POLICY_SIGNER_RETIRED`, the refusal for a grant made for a session signer the gateway no longer uses.

- Updated dependencies [6fe97a9]
  - @avaprotocol/types@5.1.0

## 5.0.0

### Major Changes

- 1789e85: Remove the per-node `isSimulated` configuration option. Workflow simulation
  previews all actions and deployed workflows execute all actions. Standalone
  contract writes and native transfers (including loop runners) require a complete
  workflow. `UniswapV3.quoteNode` now uses contractRead through read-only eth_call.
  Single-node `erc20Overrides` are deprecated and nonempty values are rejected.

### Patch Changes

- 1789e85: Export `ExecutionErrorCode` for unresolved UserOperation confirmations, confirmed
  UserOperation reverts, and writes skipped after a failed prerequisite. Document
  execution-step metadata and the distinction between outer transaction status
  and inner execution status. Add a REST workflow-simulation regression case for
  failed approvals and dependent writes, and correct the gas regression test to
  assert v4 top-level gas fields and their arithmetic.
- Updated dependencies [1789e85]
- Updated dependencies [1789e85]
  - @avaprotocol/types@5.0.0

## 4.16.2

### Patch Changes

- fe07f84: Document `AUTH_EXPIRY_TOO_FAR` on `signAuthMessage` and `nativeGasWei` on `policies.grant`.

  `buildAuthMessage` (and so `signAuthMessage`) now throws before a signature when `expireAt` is more than 48 hours after `issuedAt` (`AUTH_EXPIRY_MAX_MS`). This is stricter than before: a gateway without the `AUTH_EXPIRY_TOO_FAR` check (EigenLayer-AVS#841) still accepts a longer span, which this SDK no longer builds. The gateway measures its limit from when it receives the message, so an `issuedAt` set in the future can pass here and still be refused there.

  `GrantRequest.dropTaskIds` accepts a `readonly string[]`, so a typed `v4.PreparePolicyRequest` can be passed to `policies.grant`.

- Updated dependencies [fe07f84]
  - @avaprotocol/types@4.11.0

## 4.16.1

### Patch Changes

- e3cd8ad: Session grant types declare optional `removed` on `SessionPolicyCapChange` and the `target_unresolved` authorization status. `previousAmount` is what remained on the previous grant. A carried cap is the greater of what remains and what enabled automations still need, plus the addition. `policies.grant` sends `dropTaskIds` on an `add` prepare and submits prepare's `affectedTaskIds`. `workflows.simulate` and `policies.submit` document `target_unresolved` and `SESSION_POLICY_NATIVE_UNSIZED`.
- Updated dependencies [e3cd8ad]
  - @avaprotocol/types@4.10.0

## 4.16.0

### Minor Changes

- 057169c: Session grants for Skills. Simulate can opt in to an authorization verdict. Prepare accepts an `add` fragment and returns the merged permission set, `basePolicyId`, and `changes`. Submit reports `SESSION_POLICY_BASE_CHANGED` and `SESSION_POLICY_NOT_COVERING`. `policies.grant` echoes the merged set and prepare's `basePolicyId` (including "") when `add` is set, echoes a caller-supplied `basePolicyId` (including "") on a full-set grant, and forwards `dropTaskIds`.

### Patch Changes

- Updated dependencies [057169c]
  - @avaprotocol/types@4.9.0

## 4.15.0

### Minor Changes

- e443b87: EOA 7702 delegation API (`wallets.prepareDelegation` / `submitDelegation` / `getDelegation` / `delegate`) and native ETH session-grant fields from AVS OpenAPI.

  Prepare/submit is the EIP-7702 authorization, not a session grant. Signing refuses a non-canonical delegate and a digest that is not the locally re-derived `SetCodeAuthorization.SigHash`. `delegate()` polls GET until `delegated` (`missing` after 202 is not failure). `policies.grant` echoes `nativeRecipients` / `nativeSpendCap` / `erc20SpendCaps`. `SessionPolicyActions.nativeTransfer` / `nativeValueCap` compile those fields. Requires ethers ≥ 6.14.

### Patch Changes

- Updated dependencies [e443b87]
  - @avaprotocol/types@4.8.0

## 4.14.0

### Minor Changes

- e75f9ea: Bump `@avaprotocol/protocols` to `^1.0.0`. Spreads `Chains.PolygonMainnet` (137) and `Chains.HyperliquidMainnet` (999) plus `wrapped.weth` → WPOL / WHYPE, so callers can resolve those wrappers from the catalog instead of inlining addresses. No Uniswap/AAVE on HyperEVM; Polygon protocol maps are a catalog follow-up. `Chains.Holesky` stays as a deprecated SDK alias (17000) so this remains a 4.x minor — use `Chains.Sepolia` for testnet work. Collapses the expansion-chain JWT `aud` probes in `auth.test.ts` onto a `test.each` table keyed by `Chains`. Adds Railway E2E for Polygon WPOL `contractRead` / `simulate`; Hyperliquid WHYPE `contractRead` only (Tenderly has no 999).

## 4.13.0

### Minor Changes

- 1252a83: Typed UserOp inner calls on execute receipts and a JWT-gated status GET (N14.a / EigenLayer-AVS #774).

  `readContractWriteExecutions` now copies `receipt.calls[]` and `receipt.failedCall`. `client.userops.retrieve(userOpHash, { chainId })` re-polls a pending UserOp. OpenAPI types regenerated from AVS staging.

### Patch Changes

- Updated dependencies [1252a83]
  - @avaprotocol/types@4.7.0

## 4.12.0

### Minor Changes

- a088a42: `wallets.list({ chainId })` — list a specific chain's smart wallets.

  Wallet records are stored per chain, but `GET /wallets` previously read
  whichever chain the gateway defaulted to, so a wallet created on one chain was
  invisible unless that happened to be the gateway's. Reading another chain's
  list meant minting a second JWT for it.

  The aggregator now accepts `chainId` as a query on `GET /wallets`, on the same
  precedence `POST /wallets` already used — explicit value, then the JWT `aud`
  chain, then the gateway default (EigenLayer-AVS #760, v4.17.0). `wallets.list`
  surfaces it as an optional `opts`, matching `policies.list({ chainId })`.

  ```ts
  await client.wallets.list(); // the JWT's aud chain
  await client.wallets.list({ chainId: 8453 }); // Base, from any token for this EOA
  ```

  Omitting `chainId` is unchanged for single-chain gateways and for any caller
  whose `aud` is the gateway default. On a multi-chain gateway the list now
  follows the token's `aud` rather than the gateway default — pass `chainId`
  explicitly to pin it.

  Requires an aggregator on v4.17.0 or later; older gateways ignore the query and
  return their default chain's wallets.

### Patch Changes

- Updated dependencies [a088a42]
  - @avaprotocol/types@4.6.0

## 4.11.0

### Minor Changes

- c088142: Bump `@avaprotocol/protocols` to `^0.12.0`. Unichain (130) and Robinhood (4663) chain IDs plus Uniswap V3 / WETH now resolve from the catalog, so `SessionPolicyActions.uniswapV3Swap(130)` and `uniswapV3Swap(4663)` no longer throw. Adds Railway E2E for expansion-chain auth + WETH `contractRead` / `simulate`.

## 4.10.0

### Minor Changes

- e7ee66f: Bump `@avaprotocol/protocols` to `^0.10.0`. Uniswap V3 SwapRouter02 / WETH / native USDC now exist on Arbitrum and Optimism, so `SessionPolicyActions.uniswapV3Swap(42161)` and `uniswapV3Swap(10)` resolve from the catalog instead of throwing.
- d4872d9: Bump `@avaprotocol/protocols` to `^0.9.0`. Picks up Arbitrum / Optimism chain IDs, `aaveV3.markets` (Ethereum Core/EtherFi/Lido/Horizon), Core reserves on the new chains, and re-exports the new Aave market/reserve types. Existing `Protocols.aaveV3.pool[chainId]` (Core) and Sepolia/Base callers are unchanged.

## 4.9.0

### Minor Changes

- 3d5f8f2: feat: partner assertion minting for permission-gated gateway reads

  Aligns with EigenLayer-AVS permission map (#739):

  - **`@avaprotocol/sdk-js/partner`** (Node-only): `mintPartnerAssertion`,
    `partnerAssertionHeaders` — EdDSA `X-Partner-Assertion` with `scope: read`,
    optional EOA `sub`, `jti`, Studio base64-PEM keys
  - **Root package** (browser-safe): `PARTNER_ASSERTION_HEADER`, `PARTNER_SCOPE_READ`
    only — no `node:crypto` on the main barrel
  - OpenAPI regen: `partnerAssertion` security scheme; tokens partner-only;
    wallets partner or bearer; simulate/runNode bearer-only
  - E2E: getToken uses partner assertion; JWT-alone expects 401

### Patch Changes

- Updated dependencies [3d5f8f2]
  - @avaprotocol/types@4.5.1

## 4.8.0

### Minor Changes

- 46bfbf6: feat: session-grant on-chain cleanup + submit supersede typing (EigenLayer-AVS #731 / #716 / #717)

  Adopts the gateway surface from EigenLayer-AVS staging after #731.

  **`@avaprotocol/types`**

  - Regen `openapi.gen.ts` from gateway `api/openapi.yaml`.
  - Export `OnChainRevokeCleanup` — owner-executable `{ entityId, target, callData, chainId }` for `uninstallValidation`.
  - Export `SubmitPolicyResponse` — `SessionPolicy` plus required `supersededPolicyIds`.
  - `RevokePolicyResponse` / `SessionPolicy` gain optional `onChainCleanup`.

  **`@avaprotocol/sdk-js`**

  - `policies.submit` / `policies.grant` return `SubmitPolicyResponse` so consumers see `supersededPolicyIds` (replace-on-submit; non-empty means earlier usable grants on the runner were revoked).
  - `policies.revoke` docs: pending with InstallCall is retained as `revoked` without cleanup; applied returns `onChainCleanup` for a one-shot owner tx.
  - Cleanup is **not** idempotent: re-sending after the entity is clear reverts. GET may still advertise `onChainCleanup` until the next grant's prepare marks teardown (`TornDownAt`) — send once and track success client-side.

  Run `yarn run version` to consume: `@avaprotocol/types` 4.4.0 → 4.5.0, `@avaprotocol/sdk-js` 4.7.0 → 4.8.0 (and internal types dep bump).

### Patch Changes

- Updated dependencies [46bfbf6]
  - @avaprotocol/types@4.5.0

## 4.7.0

### Minor Changes

- 6c2a8a3: feat: `SessionPolicyActions.uniswapV3Capability` + allowlist coverage helpers

  Compile Uniswap session grants with `approve` for every `tokenIn` (USDC **and**
  WETH for Auto demote sells), not only the spend-cap token. Export
  `actionsCover` / `missingActions` so Studio can preflight demoted sells before
  `nodes:run`.

  Pairs with EigenLayer-AVS session-grant allowlist preflight
  (`SESSION_POLICY_TARGET_NOT_ALLOWED`).

## 4.6.0

### Minor Changes

- e7b783a: feat: session policies — the smart-wallet spend-grant surface

  Adds `client.policies` and the `SessionPolicyActions` builder, the client half of
  the MA v2 / EntryPoint v0.7 authority model. An Alchemy Modular Account v2 trusts
  only its owner EOA — a key the gateway does not hold — so the gateway can act only
  through a validation entity the owner has explicitly installed. A session policy
  IS that grant: scoped to specific targets and selectors, capped in ERC-20 spend,
  and time-bounded.

  **`client.policies`** (`@avaprotocol/sdk-js`):

  - `prepare(address, req)` / `submit(address, req)` — the two-call grant. The owner
    signs an EIP-712 payload that cannot exist until the gateway has allocated a
    validation entity and computed the installing op's nonce, so `prepare` returns
    the payload and `submit` takes the signature back. Nothing touches the chain in
    either call; the install rides the wallet's first workflow operation, so a grant
    is gasless to authorize and free to revoke before it is used.
  - `grant(address, req, sign)` — prepare + sign + submit in one call, echoing the
    prepared allocations verbatim (`validUntil` is an absolute timestamp baked into
    the signed calldata — recomputing it invalidates the signature). This is what a
    grant screen wants.
  - `list` / `get` — the manage screen's read model. Grant material (install
    calldata, owner signature) is never echoed back.
  - `revoke(address, policyId)` — before first use, deletes the authorization and
    nothing remains (`deleted`). After the grant is applied on chain, the gateway
    stops honoring it immediately but the validation module is still installed, so
    the response is `revoked` with `onChainCleanupRequired: true` — clearing the
    module needs a separate owner-signed on-chain uninstall.

  Every endpoint requires the owner's own JWT; a partner assertion is refused —
  granting spend authority needs proven wallet ownership, not a partner's word.

  **`SessionPolicyActions`** (`@avaprotocol/sdk-js`): resolves friendly action chips
  ("Swap on Uniswap V3", "Approve USDC") to the `{ target, selectors }` the on-chain
  AllowlistModule enforces — `uniswapV3Swap`, `erc20Approve`, `erc20Transfer`,
  `custom`, and `merge`. Addresses come from `@avaprotocol/protocols` so a new chain
  is picked up by a package bump, not a UI change; selectors are stated with the
  signature they hash from, because a wrong selector fails silently at validation.

  **`@avaprotocol/types`**: adds the `v4` session-policy request/response types —
  `PreparePolicyRequest`, `PreparedPolicy`, `SubmitPolicyRequest`, `SessionPolicy`,
  `SessionPolicyList`, `AllowedAction`, `Erc20SpendCap`, `RevokePolicyResponse`.

### Patch Changes

- Updated dependencies [e7b783a]
  - @avaprotocol/types@4.4.0

## 4.5.0

### Minor Changes

- a23a2ff: Surface the gateway's execution-budget fields on the `Workflow` response.

  Regenerated from the AVS OpenAPI spec (EigenLayer-AVS #673/#674), which added
  constant execution ceilings to the gateway. `v4.Workflow` is an alias for
  `components["schemas"]["Workflow"]` and `sdk-js` re-exports `v4`, so both
  packages pick these up without any hand-written type changes.

  - `remainingExecutions?: number` — `maxExecution - executionCount`, floored at 0,
    computed server-side. Prefer it over subtracting the two fields yourself:
    `executionCount` is omitted when zero, so a client-side subtraction on a
    never-run workflow reads an absent field. It is emitted **even when 0**,
    because 0 is exactly the state where the workflow has stopped. Absent only on
    legacy uncapped workflows, where no finite number exists.
  - `completionReason?: "TASK_COMPLETION_REASON_UNSPECIFIED" |
"TASK_COMPLETION_REASON_MAX_EXECUTIONS_REACHED" |
"TASK_COMPLETION_REASON_EXPIRED"` — an exhausted budget and a passed expiry
    both produce `status: "completed"`, and nothing previously distinguished them.
    Cancellation is not represented because cancelling deletes the workflow rather
    than leaving a terminal record.
  - `maxExecution` on `CreateWorkflowRequest` now documents `minimum: 1`.

  Two request-shape changes callers must handle — the gateway rejects them, so
  they surface as `400`s rather than type errors:

  - **`maxExecution: 0` is no longer accepted.** It used to mean "run forever".
    Omit the field to take the server default; an explicit `0` (or a negative,
    which the executor also read as unlimited) is rejected.
  - **Trigger floors.** Cron may not fire more often than every 5 minutes; block
    triggers may not fire more often than every 60s, which is per-chain in blocks —
    at least 5 on Ethereum/Sepolia, 30 on Base, 80 on BNB. `interval: 1` was
    previously valid and is now rejected.

  `maxExecution` also changes shape in responses: it previously used omitempty and
  defaulted to `0`, so the field was **absent from every workflow**. It is now
  always present and finite on workflows created since the gateway change. Code
  branching on its absence changes behaviour — absent now means a legacy uncapped
  workflow, not "unlimited by default".

### Patch Changes

- Updated dependencies [a23a2ff]
  - @avaprotocol/types@4.3.0

## 4.4.0

### Minor Changes

- f873dd7: Support atomic approve+swap batching on a single `contractWrite` node.

  - `MethodCall` gains an optional per-call `contractAddress` (types + generated
    OpenAPI). When set, that call targets this address instead of the node-level
    `contractAddress`, so one node can express a heterogeneous batch — e.g. approve
    on the token + swap on the router — which the gateway submits as one atomic
    UserOp.
  - `Nodes.contractWrite` exposes `contractAddress` on each method call.
  - New `UniswapV3.swapWithApprovalNode` builds a token-in swap that batches the
    ERC-20 `approve` (exact `amountIn`, not unlimited) with `exactInputSingle` into
    a single atomic node — approve and swap land together or not at all.
    `swapNode` remains for the already-approved case. It validates its inputs
    (rejects `tokenIn === tokenOut` and non-positive `amountIn`).
  - `Nodes.restApi` `options` now types the server-side `auth` provider
    (`{ provider: string }`) alongside `summarize`, so authenticated REST nodes no
    longer need an unsafe cast.

### Patch Changes

- Updated dependencies [f873dd7]
  - @avaprotocol/types@4.2.0

## 4.3.0

### Minor Changes

- 2a2525c: feat(v4): support `Idempotency-Key` on `client.nodes.run`

  `client.nodes.run(req, options?)` now accepts an optional `{ idempotencyKey }`
  sent as the Stripe-style `Idempotency-Key` HTTP header. For a real execute
  (`isSimulated: false`), reusing the same key across retries of one user-initiated
  action (e.g. a Confirm click) prevents the gateway from broadcasting a second
  UserOp — the retried request replays the first result. Backward compatible: the
  header is only sent when a key is provided.

- 25bc3e8: feat(v4): Uniswap V3 swap/quote node builders + contractWrite execution readers

  Adds the SDK surface for a chat agent's one-time "preview → confirm → execute"
  market order:

  - `UniswapV3.swapNode` / `UniswapV3.quoteNode` / `UniswapV3.minAmountOut` —
    assemble a single-hop `exactInputSingle` swap and its QuoterV2 quote over
    `Protocols.uniswapV3`, and compute `amountOutMinimum` from a slippage tolerance.
  - `readContractWriteExecutions(resp)` — read the normalized per-method outcome
    (`confirmed` / `pending` / `failed`) plus `userOpHash` / `transactionHash` from
    a `contractWrite` `nodes.run` response.

  Pairs with the `Idempotency-Key` support on `nodes.run`. The example CLI gains a
  `nodes:run <file.json> [--idempotency-key KEY]` command.

## 4.2.0

### Minor Changes

- c3f1f0e: add ClientOptions.headers for non-Bearer credentials

## 4.1.0

### Minor Changes

- 4b958c9: Durable execution: add the `await` pause node and execution `signal` endpoint. A workflow can now pause mid-execution and resume later, exactly-once, surviving aggregator restarts. Adopts the EigenLayer-AVS durable-execution work (SDK hand-off, PRs #643–#647) and regenerates `openapi.gen.ts` from staging.

  Additions (non-breaking):

  - **`Nodes.await(...)` builder** — a durable pause point with two mutually-exclusive flavors. External-signal (human approval): `channel: "telegram" | "api"` (+ optional `approvers` / `prompt`), resumed via `executions.signal(...)`. Chain-event (cross-chain): `chainEvent` (an `EventTriggerConfig`), resumed automatically when an operator observes the on-chain event. `timeoutSeconds` bounds the wait (0 ⇒ server default, 24h). The XOR is enforced at compile time (overloaded options) and guarded at runtime for a friendly error.
  - **`client.executions.signal(id, { workflowId, decision, payload? })`** — `POST /executions/{id}:signal`; delivers an `approve` / `reject` decision (+ optional payload) to a `WAITING` execution and returns the resumed `Execution`. Chain-event awaits are not resumed here.
  - **New `v4` type aliases:** `AwaitNode`, `AwaitNodeConfig`, `EventTriggerConfig`, `SignalExecutionRequest`.

  - **`ExecutionStatus` gains `"waiting"`** — the regenerated enum now carries the non-terminal `waiting` state a durable execution reports while paused at an `await` node. It surfaces consistently across `GET /executions/{id}`, `:getStatus`, `:stream`, and `:trigger` (EigenLayer-AVS #648).

  Behavior notes:

  - `executions.waitForTerminal` / `stream` treat the paused `waiting` state as non-terminal (terminal is the `success` / `failed` / `error` allow-list), so a human-approval pause keeps waiting until a `signal(...)` resumes it. Consumers that want to react to the pause can `stream(...)` and branch on `status === "waiting"`.

### Patch Changes

- Updated dependencies [4b958c9]
  - @avaprotocol/types@4.1.0

## 4.0.0

### Major Changes

- ba27712: Chain decoupling: `chainId` is now a property of each chain-aware part, not of the workflow. Adopts the EigenLayer-AVS renovation (PR #634) and regenerates `openapi.gen.ts` from staging.

  BREAKING CHANGES:

  - **Workflow-level chain removed.** `Workflow.chainId` and `CreateWorkflowRequest.chainId` are gone — stop sending a workflow-level `chainId`. The `chainId` query param is dropped from `workflows.list/count` and `executions.list/count/stats` (a per-chain view is derived client-side from the parts).
  - **Per-part `chainId` is required.** `Nodes.contractRead` / `contractWrite` / `ethTransfer` and `Triggers.block` / `event` builders now require `chainId` (was optional) and always emit it. A chain-aware part that omits its chain is rejected at create with HTTP 400 (`requires an explicit chain_id`), never flattened to a default.

  Non-breaking additions/retentions:

  - `Triggers.event` query gains `contractAbi` and `methodCalls`, required for condition-based filtering on decoded event fields (e.g. `AnswerUpdated.current`).
  - `workflows.simulate` and `workflows.estimateFees` keep their request-level `chainId`.

  Allowed chains are the configured set (Ethereum, Base, Sepolia, Base Sepolia).

### Patch Changes

- Updated dependencies [ba27712]
  - @avaprotocol/types@4.0.0

## 3.2.2

### Patch Changes

- 8567ada: fix: `EventCondition.value` is now typed as `string` instead of `Record<string, unknown>`, matching the proto contract and the aggregator's REST decoder. Studio templates (e.g. Uniswap V3 stop-loss) that previously failed with `WORKFLOWS_BAD_TRIGGER: cannot unmarshal string into Go struct field EventCondition.config.queries.conditions.value` now serialize correctly. Re-syncs `packages/types/openapi/openapi.yaml` from EigenLayer-AVS staging (PR #601) and regenerates `openapi.gen.ts`.
- Updated dependencies [8567ada]
- Updated dependencies [8567ada]
  - @avaprotocol/types@3.0.1

## 3.2.1

### Patch Changes

- 3ce791f: `buildAuthMessage` now rejects URIs without an explicit `http:` or `https:` scheme.

  The WHATWG URL parser accepts strings like `localhost:3000` as valid URLs with scheme `localhost`, so the previous validation (`new URL(uri)` inside a try/catch) let bare authority strings through. A signature scoped to a phantom `localhost:` scheme can't be trusted by anything verifying against the real origin — callers passing such values were getting incorrect behavior.

  Existing callers using `http://localhost:3000`, `https://app.example.com`, etc. are unaffected.

## 3.2.0

### Minor Changes

- 8ea2a5b: Extend the catalog re-export surface and bump `@avaprotocol/protocols` to `^0.6.0`.

## 3.1.0

### Minor Changes

- 3b4e2df: fix: `buildAuthMessage`, `signAuthMessage`, and `AuthResource.exchangeWithKey` now require a `uri` parameter (the origin URL the user is authenticating against). This replaces the previously hardcoded `https://app.avaprotocol.org` value so wallet popups display the correct site. The `uri` value is validated as a non-empty, syntactically valid URL at runtime; whitespace-only strings and non-URL values throw immediately.

## 3.0.0

### Major Changes — REST cutover

`@avaprotocol/sdk-js` is now a REST client. The gRPC client surface that powered every 2.x release has been archived; the SDK speaks the OpenAPI-described REST surface (`/api/v1/...`) of the aggregator gateway directly. This is a hard break from 2.x — there is no compat shim.

**What's new in 3.0.0:**

- **REST `Client`** — `import { Client } from "@avaprotocol/sdk-js"` constructs a Bearer-JWT client; resource sub-clients (`client.auth`, `client.workflows`, `client.wallets`, `client.executions`, `client.secrets`, `client.tokens`, `client.nodes`, `client.triggers`, `client.operators`, `client.health`) replace the old gRPC method surface.
- **Position D auth** — `buildAuthMessage({ ownerAddress, chainId, version })` requires the wallet's currently-connected chainId and the gateway version (fetched from `client.health.check()`). The previous silent defaults (`Chains.EigenLayerAuth` / `"v4-sdk"`) are gone. See [studio/docs/AUTH_POSITION_D_MIGRATION.md](https://github.com/AvaProtocol/studio/blob/main/docs/AUTH_POSITION_D_MIGRATION.md) for the migration rationale.
- **Protocol catalog** — `Protocols` re-exports from `@avaprotocol/protocols`. 14 protocols (AAVE v3, Uniswap v3, Chainlink, etc.) across mainnet, Base, Sepolia, Base Sepolia.
- **Typed builders** — `Triggers.cron()`, `Triggers.event()`, `Triggers.block()`, `Triggers.fixedTime()`, `Nodes.contractWrite()`, `Nodes.restApi()`, etc. return discriminated-union-shaped objects so the OpenAPI types validate at compile time.
- **Generated types** — `@avaprotocol/types@^3.0.0` ships the OpenAPI-derived TypeScript types (`components`, `paths`, `v4.*` re-exports) the SDK and consumers can import directly.

**Why 3.0.0 (not 4.0.0):**

The pre-release dev iterations of the REST rewrite (`4.0.0-dev.0` through `4.0.0-dev.3`) used a major version that matched the internal codebase generation tag (`src/v4/` directory). Publishing the stable release as `3.0.0` instead restores npm semver continuity from `2.17.0` — consumers see the expected major bump cadence. The `src/v4/` internal directory name is preserved as a codebase generation tag (the prior gRPC iteration was internally "v3" but published as the 2.x line, and the REST rewrite is "v4" internally regardless of its npm version).

The `4.0.0-dev.X` versions remain on npm under the `dev` dist-tag for anyone who pinned them during the rewrite; they're functionally equivalent to the 3.0.0 release minus the Position D auth changes (round 1 of the breaking SDK changes).

## 2.17.0

### Minor Changes

- bfb7974: Replace `ExecutionStatus.PartialSuccess` with clear SUCCESS/FAILED/ERROR semantics.

  **Breaking:** `ExecutionStatus.PartialSuccess` is removed. Use `ExecutionStatus.Failed` for step failures and `ExecutionStatus.Error` for system-level failures. Branch-skip workflows now return `ExecutionStatus.Success`.

  Legacy proto value 4 (former PARTIAL_SUCCESS) is mapped to `Failed` automatically — no data migration needed.

### Patch Changes

- d46e755: fix: consolidate conversion functions like convertProtobufExecutionStatus
- Updated dependencies [bfb7974]
- Updated dependencies [d46e755]
  - @avaprotocol/types@2.13.0

## 2.16.0

### Minor Changes

- 44f1764: Document the new `value` / `valueFormatted` field semantics for ERC-20 Transfer event triggers and document that `MethodCallType.applyToFields: ["Transfer.value"]` is no longer needed (and should not be used) for Transfer events. The `applyToFields` field itself is **not** deprecated — it remains the correct mechanism for non-Transfer cases like Chainlink `AnswerUpdated.current`, ERC-20 `totalSupply`, and other contract read fields where shared enrichment does not pre-compute a formatted value.

  **Breaking change in trigger output (originates from EigenLayer-AVS PR #509):**

  - `EventTrigger` output `data.value` is now the **raw uint256 base-units string** for ERC-20 `Transfer` events (e.g. `"1500000"` for 1.5 USDC). Previously this field held the decimal-formatted amount when token metadata was available.
  - `data.valueFormatted` is the new field for the **decimal-applied display string** (e.g. `"1.5"`).
  - SDK consumers that read `data.value` for display **must migrate to `data.valueFormatted`**. Code that does math/encoding on `data.value` (e.g. ERC-20 transfer calldata generation) is unchanged or now more correct.

  **Guidance change (not a type-level deprecation):**

  - `MethodCallType.applyToFields: ["Transfer.value"]` is no longer needed for ERC-20 Transfer events — the operator's shared event enrichment now always publishes `valueFormatted` for Transfer events when token decimals are known, making the opt-in mechanism redundant and potentially double-formatting. **`applyToFields` itself is not deprecated** — it remains valid (and required) for non-Transfer use cases.

  **Updates in this release:**

  - `packages/types/src/shared.ts` — `MethodCallType.applyToFields` JSDoc clarified with an `@remarks` block explaining the Transfer-specific guidance. No `@deprecated` tag (which would incorrectly strikethrough the 30+ legitimate non-Transfer usages across `contractRead.test.ts`, `loopNode.test.ts`, Chainlink/Uniswap templates, etc.).
  - `packages/sdk-js/README.md` — new "Event trigger output: `value` vs `valueFormatted`" section.
  - `examples/example.ts` — comment on the `scheduleMonitorTransfer` ContractWrite step explaining when to use `data.value` vs `data.valueFormatted`.
  - Test fixtures and assertions in `tests/triggers/eventTrigger.test.ts`, `tests/templates/telegram-alert-on-transfer.test.ts`, and `tests/executions/stepInput.test.ts` updated to use the new field semantics.

  No production SDK code reads `transferData.value` directly, so there is no API surface break — this is a documentation and consumer-guidance release.

### Patch Changes

- bb0b404: Address PR review feedback on the Transfer field semantics alignment (companion to the previous changeset, `transfer-value-semantics.md`).

  **Bug fix in `examples/example.ts`** — the `scheduleMonitorTransfer` ContractWrite calldata template was using `Number(demoTriggerName.data.value).toString(16)` to encode the ERC-20 transfer amount. With `data.value` now being raw uint256 base units (per EigenLayer-AVS PR #509), the `Number(...)` cast silently loses precision for any token amount above JavaScript's safe-integer range (~9e15 — about 9 ETH or 9,000,000,000 USDC), producing incorrect transfer calldata. Switched to `BigInt(...)` which is integer-safe.

  **Test determinism fix in `tests/executions/stepInput.test.ts`** — the previous attempt added an `if (eventData.valueFormatted) { ... } else { decode rawData }` fallback in the CustomCode snippet. That violated the test determinism rule (CLAUDE.md) because it allowed the test to pass via two different code paths and would have hidden a future regression that drops `valueFormatted` from the simulator output. The CustomCode snippet now reads `eventData.valueFormatted` directly. As a side effect, this also removes a `parseInt(rawValue, 16)` precision-loss path that would have silently truncated large amounts on the fallback branch.

  **Documentation polish** — `packages/sdk-js/README.md` previously said "Breaking change in v1.x" but `@avaprotocol/sdk-js` is currently v2.x. Replaced with version-agnostic wording: "Breaking change in operator output (EigenLayer-AVS PR #509)".

  **Comment alignment** — two inline comments in the Transfer event tests still used the word "deprecated", which contradicted the deliberate `@remarks`-not-`@deprecated` decision in the previous changeset. Updated to "is no longer needed for Transfer events" and explicitly noted the field is still valid for non-Transfer cases (Chainlink AnswerUpdated, ERC-20 totalSupply, etc.).

  No SDK API surface changes. No new tests added beyond the determinism cleanup. The semantic regex assertions added in the previous PR continue to pin the `value` / `valueFormatted` contract.

- Updated dependencies [44f1764]
  - @avaprotocol/types@2.12.0

## 2.15.0

### Minor Changes

- 11d46a3: eat: update SDK for new fee proto (Fee/NodeCOGS/ValueFee)

### Patch Changes

- Updated dependencies [11d46a3]
  - @avaprotocol/types@2.11.0

## 2.14.2

### Patch Changes

- 87715a5: fix: guard sendGrpcRequest against undefined gRPC response

## 2.14.1

### Patch Changes

- fix: update protobuf codegen to use inputVariable (renamed from inputNodeName) for LoopNode and FilterNode configs. Add loop ETHTransfer/GraphQL runner tests and strengthen from-field assertions.
- Updated dependencies
  - @avaprotocol/types@2.10.1

## 2.14.0

### Minor Changes

- e636c25: feat: template variables for Loop/Filter nodes, settings validation, secrets fix

## 2.13.0

### Minor Changes

- 0d52ded: refactor: migrated workflow.name to inputVariables.settings.name in deployed workflow creation

### Patch Changes

- Updated dependencies [0d52ded]
  - @avaprotocol/types@2.10.0

## 2.12.3

### Patch Changes

- 1961cd5: fix: protobuf was not built and updated problem

## 2.12.2

### Patch Changes

- 1d8a1e8: fix: getAutomationFee is not a function in execution proble

## 2.12.1

### Patch Changes

- a6f7b8d: fix: resolve getAutomationFee function not found problem

## 2.12.0

### Minor Changes

- 3c9a303: add automationFee to Execution model for getExecution/getExecutions responses

## 2.11.1

### Patch Changes

- ee62aee: fix: added cooldownSeconds to EventTrigger
- Updated dependencies [ee62aee]
  - @avaprotocol/types@2.9.1

## 2.11.0

### Minor Changes

- d37afb0: Allow to set enabled/disabled to workflow; rename from active status and remove cancelWorkflow

### Patch Changes

- Updated dependencies [d37afb0]
  - @avaprotocol/types@2.9.0

## 2.10.4

### Patch Changes

- 363c57a: fix: updated tokenMetadata to use id instead address
- Updated dependencies [363c57a]
  - @avaprotocol/types@2.8.4

## 2.10.3

### Patch Changes

- e1fb04e: chore: define LoopRunnerType type in the types package
- Updated dependencies [e1fb04e]
  - @avaprotocol/types@2.8.3

## 2.10.2

### Patch Changes

- 9167174: fix: updated runNodeImmediate and runTrigger request inputs to be consistent with simulateWorkflow"
- Updated dependencies [9167174]
  - @avaprotocol/types@2.8.2

## 2.10.1

### Patch Changes

- b85409c: fix: add options field support to RestAPINode
- Updated dependencies [b85409c]
  - @avaprotocol/types@2.8.1

## 2.10.0

### Minor Changes

- 2e75ba5: feat: update event trigger interface with topics string array, null values, and response field name change

### Patch Changes

- Updated dependencies [2e75ba5]
  - @avaprotocol/types@2.8.0

## 2.9.3

### Patch Changes

- 6d542b4: Moved isSimulated from the runNodeWithInputs top-level to inside ContractWrite nodeConfig
- Updated dependencies [6d542b4]
  - @avaprotocol/types@2.7.3

## 2.9.2

### Patch Changes

- 80aba7a: Added isSimulated parameter to runNodeWithInputs
- Updated dependencies [80aba7a]
  - @avaprotocol/types@2.7.2

## 2.9.1

### Patch Changes

- 4aeb505: Added token_addresses to BalanceNode
- Updated dependencies [4aeb505]
  - @avaprotocol/types@2.7.1

## 2.9.0

### Minor Changes

- bc5b6f6: Added BalanceNode and lang to ManualTrigger

### Patch Changes

- Updated dependencies [bc5b6f6]
  - @avaprotocol/types@2.7.0

## 2.8.1

### Patch Changes

- 7eb5023: Replace inputVariables workflowContext with settings, and fix dev test github actions
- Updated dependencies [7eb5023]
  - @avaprotocol/types@2.6.1

## 2.8.0

### Minor Changes

- c74b912: Added fee estimation interface and gas cost to execution.step

### Patch Changes

- Updated dependencies [c74b912]
  - @avaprotocol/types@2.6.0

## 2.7.4

### Patch Changes

- b13427a: Added new fields to the Execution and Execution.Step protobuf messages for gas usage: gas_used, gas_price, and total_gas_cost; Introduced a new input_variables map field to the Task and CreateTaskReq protobuf messages, and updated the generated JavaScript code to handle serialization, deserialization, and access to these variables.
- Updated dependencies [b13427a]
  - @avaprotocol/types@2.5.4

## 2.7.3

### Patch Changes

- f0d9b2c: Added status code and fixed test failures
- Updated dependencies [f0d9b2c]
  - @avaprotocol/types@2.5.3

## 2.7.2

### Patch Changes

- fa74495: Added ExecuteStatus and index to Execution.Step
- Updated dependencies [fa74495]
  - @avaprotocol/types@2.5.2

## 2.7.1

### Patch Changes

- aacd631: feat: add execution index field and partial success status support
- Updated dependencies [aacd631]
  - @avaprotocol/types@2.5.1

## 2.7.0

### Minor Changes

- 94225ec: Added withdraw request to transfer from bundler

### Patch Changes

- Updated dependencies [94225ec]
  - @avaprotocol/types@2.5.0

## 2.6.13

### Patch Changes

- 98dfca0: Added executionContext to runNode response
- Updated dependencies [98dfca0]
  - @avaprotocol/types@2.4.11

## 2.6.12

### Patch Changes

- 56d89ae: Updated ContractWrite protobuf conversion
- Updated dependencies [56d89ae]
  - @avaprotocol/types@2.4.10

## 2.6.11

### Patch Changes

- 9261ba8: Update response of ContractWriteNode to fix metadata

## 2.6.10

### Patch Changes

- c0afaa3: Fix BranchNode runNodeImmediately response format

## 2.6.9

### Patch Changes

- 83af57c: Updated MethodCallType type definitions
- Updated dependencies [83af57c]
  - @avaprotocol/types@2.4.9

## 2.6.8

### Patch Changes

- 8a767da: Remove input from both TriggerProps and NodeProps
- Updated dependencies [8a767da]
  - @avaprotocol/types@2.4.8

## 2.6.7

### Patch Changes

- Updated dependencies [1f8948b]
  - @avaprotocol/types@2.4.7

## 2.6.6

### Patch Changes

- d8706f3: Created ContractABI type
- Updated dependencies [d8706f3]
  - @avaprotocol/types@2.4.6

## 2.6.5

### Patch Changes

- df22279: Update triggerWorkflow response to return the result when isBlocking:true
- Updated dependencies [df22279]
  - @avaprotocol/types@2.4.5

## 2.6.4

### Patch Changes

- 031f401: Update triggerWorkflow for manual trigger and fix template tests
- Updated dependencies [031f401]
  - @avaprotocol/types@2.4.4

## 2.6.3

### Patch Changes

- fd04f63: Updated the type definitions of contractRead and contractWrite
- Updated dependencies [fd04f63]
  - @avaprotocol/types@2.4.3

## 2.6.2

### Patch Changes

- 1cc32a4: Updated applyToField format and return for ContractRead
- Updated dependencies [1cc32a4]
  - @avaprotocol/types@2.4.2

## 2.6.1

### Patch Changes

- 764a47e: Added methodParams to LoopNode ContractRead runner
- Updated dependencies [764a47e]
  - @avaprotocol/types@2.4.1

## 2.6.0

### Minor Changes

- bf23716: Standardize protobuf interface to use node.config and output.data

### Patch Changes

- Updated dependencies [bf23716]
  - @avaprotocol/types@2.4.0

## 2.5.1

### Patch Changes

- 6a3d621: Standardize input format of Manual Trigger headers
- Updated dependencies [6a3d621]
  - @avaprotocol/types@2.3.1

## 2.5.0

### Minor Changes

- 1c491ad: Added Manual Trigger; update LoopNode and other nodes

### Patch Changes

- Updated dependencies [1c491ad]
  - @avaprotocol/types@2.3.0

## 2.4.4

### Patch Changes

- fa81072: Renovated LoopNode Input parameters
- Updated dependencies [fa81072]
  - @avaprotocol/types@2.2.17

## 2.4.3

### Patch Changes

- 52b44d6: Update Secret and Cancel, Delete Workflow responses
- Updated dependencies [52b44d6]
  - @avaprotocol/types@2.2.16

## 2.4.2

### Patch Changes

- 6650be6: Update Cancel and Delete operation response
- Updated dependencies [6650be6]
  - @avaprotocol/types@2.2.15

## 2.4.1

### Patch Changes

- 264c1c8: Renovated ContractRead and ContractWrite
- Updated dependencies [264c1c8]
  - @avaprotocol/types@2.2.14

## 2.4.0

### Minor Changes

- 60181d0: Added EventCondition, and unified contractAbi to string type

## 2.3.17

### Patch Changes

- 0dfcf69: Added EventCondition, and unified contractAbi to string type
- Updated dependencies [0dfcf69]
  - @avaprotocol/types@2.2.13

## 2.3.16

### Patch Changes

- 27551e0: Added EventCondition to EventTrigger
- Updated dependencies [27551e0]
  - @avaprotocol/types@2.2.12

## 2.3.15

### Patch Changes

- 567e1ab: Fixed nodes data not serialized for deploy problem

## 2.3.14

### Patch Changes

- ba5ec8f: Fix input is not correctly entered into eventTrigger issue

## 2.3.13

### Patch Changes

- 272c26e: Fixed types package include protobuf library issue
- Updated dependencies [272c26e]
  - @avaprotocol/types@2.2.11

## 2.3.12

### Patch Changes

- 0a0c764: Use new release proces

## 2.3.11

### Patch Changes

- 8ebfb1e: Update the RunNodeWithInputsResponse type dependency

## 2.3.10

### Patch Changes

- 72339c5: Updated and tested loop functions; test empty data returned
- Updated dependencies [72339c5]
  - @avaprotocol/types@2.2.9

## 2.3.9

### Patch Changes

- 42b23c8: Fixed contract read Step Output;added data validity check to block and cron

## 2.3.8

### Patch Changes

- 36ac928: Replace the old value getScheduleList to getSchedulesList
- Updated dependencies [36ac928]
  - @avaprotocol/types@2.2.8

## 2.3.7

### Patch Changes

- 31667f8: Fix CustomCodeLang to match enum value
- Updated dependencies [31667f8]
  - @avaprotocol/types@2.2.7

## 2.3.6

### Patch Changes

- Updated dependencies [75c7865]
  - @avaprotocol/types@2.2.6

## 2.3.5

### Patch Changes

- b5b1eff: Convert lang of CustomCode to use protobuf value
- Updated dependencies [b5b1eff]
  - @avaprotocol/types@2.2.5

## 2.3.4

### Patch Changes

- 9c7c1e0: Updated CronTrigger’s scheduleList to schedules
- Updated dependencies [9c7c1e0]
  - @avaprotocol/types@2.2.4

## 2.3.3

### Patch Changes

- Updated dependencies [38ade5e]
  - @avaprotocol/types@2.2.3

## 2.3.2

### Patch Changes

- Updated dependencies [2baed44]
  - @avaprotocol/types@2.2.2

## 2.3.1

### Patch Changes

- Updated dependencies [07c05b4]
  - @avaprotocol/types@2.2.1

## 2.3.0

### Minor Changes

- c45a2fb: Complete field name standardization and remove backward compatibility

### Patch Changes

- Updated dependencies [c45a2fb]
  - @avaprotocol/types@2.2.0

## 2.2.0

### Minor Changes

- 52a1d86: Added timeout option and strategy to the client

### Patch Changes

- Updated dependencies [52a1d86]
  - @avaprotocol/types@2.1.0

## 2.1.1

### Patch Changes

- ef05955: Updated the request interface of ContractRead

## 2.1.0

### Minor Changes

- 2fe0498: Update interface of event trigger to use queries

## 2.0.4

### Patch Changes

- cd87ed8: Change API response from Execution to ExecutionProps

## 2.0.3

### Patch Changes

- 3bbdc95: Updated runTrigger with EventTrigger output

## 2.0.2

### Patch Changes

- 8e09a20: Fix the request type of SimulateWorkflow and RunTriggerReq
- Updated dependencies [8e09a20]
  - @avaprotocol/types@2.0.2

## 2.0.1

### Patch Changes

- 45212f0: Added GetTokenMetadata function to retrieve whitelist token information
- Updated dependencies [45212f0]
  - @avaprotocol/types@2.0.1

## 2.0.0

### Major Changes

- cfbf435: Migrated type definitions for props into types package

### Patch Changes

- Updated dependencies [cfbf435]
  - @avaprotocol/types@2.0.0

## 1.7.1

### Patch Changes

- 18a2273: Fix types package exported grpc libary; rename simulateTask to simulateWorkflow
- Updated dependencies [18a2273]
  - @avaprotocol/types@1.1.1

## 1.7.0

### Minor Changes

- a7578b6: Added SimulateWorkflow function and updated protobuf

### Patch Changes

- Updated dependencies [a7578b6]
  - @avaprotocol/types@1.1.0

## 1.6.8

### Patch Changes

- 0bd6c9f: Flatten out and removed TriggerReason in Execution
- Updated dependencies [0bd6c9f]
  - @avaprotocol/types@1.0.8

## 1.6.7

### Patch Changes

- ca68e9c: Updated output data to Value type for json and runTrigger logic
- Updated dependencies [ca68e9c]
  - @avaprotocol/types@1.0.7

## 1.6.6

### Patch Changes

- 491ae98: Added runTrigger method and refactored enums
- Updated dependencies [491ae98]
  - @avaprotocol/types@1.0.6

## 1.6.5

### Patch Changes

- bda8a74: Unified the node type conversion code and values by updating protobuf
- Updated dependencies [bda8a74]
  - @avaprotocol/types@1.0.5

## 1.6.4

### Patch Changes

- fa76ec5: Moved node DataType from sdk-js to types pacakge
- Updated dependencies [fa76ec5]
  - @avaprotocol/types@1.0.4

## 1.6.3

### Patch Changes

- 6e9069f: Make type definitions more consistent
- Updated dependencies [6e9069f]
  - @avaprotocol/types@1.0.3

## 1.6.2

### Patch Changes

- b2db42f: Update getSecrets to use general pageInfo
- Updated dependencies [b2db42f]
  - @avaprotocol/types@1.0.2

## 1.6.1

### Patch Changes

- f6ba804: Added eventTrigger tests

## 1.6.0

### Minor Changes

- a38f8df: Consolidated pagination response and match protobuf of AVS v1.8.2

### Patch Changes

- Updated dependencies [a38f8df]
  - @avaprotocol/types@1.0.1

## 1.5.0

### Minor Changes

- cdecf79: Get sign message from server; added wallet isHidden

### Patch Changes

- Updated dependencies [cdecf79]
  - @avaprotocol/types@1.0.0

## 1.4.0

### Minor Changes

- 5a4bad7: Added getWorkflowCount and getExecutionCount methods
- 4769b3c: Added Output and Step properties to Execution response

### Patch Changes

- ba9b001: Sync to the latest grpc_codegen and remove step.outputdata that caused build error

## 1.3.8

### Patch Changes

- Made Client a regular export instead of default

## 1.3.7

### Patch Changes

- Added Secret and TriggerReason

## 1.3.6

### Patch Changes

- Fix the build file problem in 1.3.5

## 1.3.5

### Patch Changes

- b04cca3: Improved secret related code and tests

## 1.3.4

### Patch Changes

- Migrated getKeyRequestMessage to types; Added secret functions
- Updated dependencies
  - @avaprotocol/types@0.9.4

## 1.3.3

### Patch Changes

- update the new auth method and trigger matcher array

## 1.3.2

### Patch Changes

- Updated Task.memo to Task.name and fixed a build warning in types package
- Updated dependencies
  - @avaprotocol/types@0.9.3

## 1.3.1

### Patch Changes

- Update reference to types

## 1.3.0

### Minor Changes

- Initialize types package
