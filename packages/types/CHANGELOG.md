# @avaprotocol/types

## 5.5.0

### Minor Changes

- ce1f8a8: `wallets.update(address, { isHidden, chainId })` archives or restores a designated EOA on a named network, so one sign-in covers every served chain. Derived smart-wallet visibility stays shared across networks. Omitted, the gateway uses the JWT's chain, then its default; an explicit chain the gateway does not serve returns 400. Needs a gateway that includes EigenLayer-AVS#961; v6.11.0 and earlier ignore `chainId` and use the JWT's chain. The body is now typed as `v4.UpdateWalletRequest`.

  The regenerated spec also adds types already on the gateway: `BudgetGasFunding` and `gasFunding` on `PreparePolicyRequest` and the prepared owner operation (sponsored budget installs), the `erc20_approval_logs` approval-discovery source used on Unichain and Robinhood Chain, `enabled`, `chargeAmount` and `matchedRule` on `ValueFee`, and the 400 response on `PATCH /wallets/{address}`.

## 5.4.0

### Minor Changes

- 9cdaadf: Expose one run's need on report-mode simulate verdicts: `SessionAuthorization.perRun`, `perRunUnsizedTokens` and `perRunNativeUnsized`. `perRun` is sized for a single run from what the simulation sent and is never multiplied by the runs left. The regenerated spec also adds the `GET /networks` types (`NetworkInfo`, `NetworkList`) and the auth exchange's 403 and 503 responses already on the gateway.

## 5.3.0

### Minor Changes

- 1f13bd9: Expose global MA v2 wallet identities and owner-wide active usage. Add durable, owner-authenticated automatic salt allocation through `wallets.createNext`. Existing explicit-salt ensure and archive/restore now share identities and visibility across supported networks.

## 5.2.4

### Patch Changes

- 03d4972: Expose the optional `Problem.onChainCleanup` payload for
  `BUDGET_RETIRED_GRANT_INSTALLED`. Budget preparation and submission preserve the
  owner-directed removal call without submitting or retrying it automatically.

## 5.2.3

### Patch Changes

- bd8d88c: Expose `onChainCleanupRequired` on session-policy list, detail and submit
  responses. A revoked policy can still require on-chain removal when its cleanup
  payload is unavailable. Sync the OpenAPI contract from EigenLayer-AVS #894 and
  document that policy reads reconcile completed removals.
  The spec sync also includes the gateway's current unknown-authority refusal
  documentation.

## 5.2.2

### Patch Changes

- 6702f2b: Expose optional `Problem.submissionStarted` and `Problem.ownerDelegate` from
  [AvaProtocol/EigenLayer-AVS #890](https://github.com/AvaProtocol/EigenLayer-AVS/pull/890)
  for budget submit recovery and unsupported owner-account guidance. Sync the
  owner-refusal and partial-revoke error documentation from gateway commit
  `dcd1cd8f`, including the OpenAPI 3.0-compatible delegate schema from gateway
  #891. Include a published documentation example for explicit tri-state recovery.
  No SDK method, signing, retry or submission behavior changes.

## 5.2.1

### Patch Changes

- f70c9c8: Expose the optional `Problem.legacyGrantDeadline` returned by
  `BUDGET_LEGACY_GRANT_PENDING` at budget prepare and submit. It is the latest
  outstanding legacy signature deadline in unix milliseconds, so clients can show
  when migration becomes possible without parsing the error detail. Synced from
  EigenLayer-AVS #889; no SDK method or runtime behavior changes.

## 5.2.0

### Minor Changes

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

## 5.1.0

### Minor Changes

- 6fe97a9: Regenerate the OpenAPI types from EigenLayer-AVS staging:

  - `getNonce` returns the full EntryPoint v0.7 nonce at the owner's validation key (`key << 64 | sequence`). Use it as `userOp.nonce` unchanged and parse it with `BigInt`. `wallets.getNonce` documents this.
  - Policies submit declares its `503 POLICIES_ENTITY_UNVERIFIED` response, which the gateway has returned since v5.0.0. `policies.submit` documents it.
  - Describes `SESSION_POLICY_SIGNER_RETIRED`, the refusal for a grant made for a session signer the gateway no longer uses.

## 5.0.0

### Major Changes

- 1789e85: Remove the per-node `isSimulated` configuration option. Workflow simulation
  previews all actions and deployed workflows execute all actions. Standalone
  contract writes and native transfers (including loop runners) require a complete
  workflow. `UniswapV3.quoteNode` now uses contractRead through read-only eth_call.
  Single-node `erc20Overrides` are deprecated and nonempty values are rejected.

### Minor Changes

- 1789e85: Export `ExecutionErrorCode` for unresolved UserOperation confirmations, confirmed
  UserOperation reverts, and writes skipped after a failed prerequisite. Document
  execution-step metadata and the distinction between outer transaction status
  and inner execution status. Add a REST workflow-simulation regression case for
  failed approvals and dependent writes, and correct the gas regression test to
  assert v4 top-level gas fields and their arithmetic.

## 4.11.0

### Minor Changes

- fe07f84: Regenerate OpenAPI types from EigenLayer-AVS staging.

  `nativeGasWei` is the self-funded gas inside a native spend cap. It is optional on `SessionPolicyNeed` (steady UserOps of one workflow), `SessionPolicyAddition` (already included in that addition's cap; prepare does not add it again), and `SessionPolicyChanges` (enabled automations' steady gas, one install when the grant is not yet applied, plus the addition's gas). It is not a field on prepare's top-level permissions or on submit. `policies.grant` forwards `add.nativeGasWei` with the prepare request and echoes the merged `nativeSpendCap`, which already includes that gas.

  Also in this spec: `Execution.summary` and `ExecutionStatusSummary.summary` are an `ExecutionSummary` with `subject` (report title) and `body` (structured report); prepare and submit document `SESSION_POLICY_TOO_MANY_NATIVE_RECIPIENTS` and `SESSION_POLICY_RECIPIENT_NOT_EOA`; create and resume document `SESSION_POLICY_EXPIRED`; the auth exchange documents `AUTH_EXPIRY_TOO_FAR` (token expiry at most 48 hours).

## 4.10.0

### Minor Changes

- e3cd8ad: Session grant types declare optional `removed` on `SessionPolicyCapChange` and the `target_unresolved` authorization status. `previousAmount` is what remained on the previous grant. A carried cap is the greater of what remains and what enabled automations still need, plus the addition. `policies.grant` sends `dropTaskIds` on an `add` prepare and submits prepare's `affectedTaskIds`. `workflows.simulate` and `policies.submit` document `target_unresolved` and `SESSION_POLICY_NATIVE_UNSIZED`.

## 4.9.0

### Minor Changes

- 057169c: Session grants for Skills. Simulate can opt in to an authorization verdict. Prepare accepts an `add` fragment and returns the merged permission set, `basePolicyId`, and `changes`. Submit reports `SESSION_POLICY_BASE_CHANGED` and `SESSION_POLICY_NOT_COVERING`. `policies.grant` echoes the merged set and prepare's `basePolicyId` (including "") when `add` is set, echoes a caller-supplied `basePolicyId` (including "") on a full-set grant, and forwards `dropTaskIds`.

## 4.8.0

### Minor Changes

- e443b87: EOA 7702 delegation API (`wallets.prepareDelegation` / `submitDelegation` / `getDelegation` / `delegate`) and native ETH session-grant fields from AVS OpenAPI.

  Prepare/submit is the EIP-7702 authorization, not a session grant. Signing refuses a non-canonical delegate and a digest that is not the locally re-derived `SetCodeAuthorization.SigHash`. `delegate()` polls GET until `delegated` (`missing` after 202 is not failure). `policies.grant` echoes `nativeRecipients` / `nativeSpendCap` / `erc20SpendCaps`. `SessionPolicyActions.nativeTransfer` / `nativeValueCap` compile those fields. Requires ethers ≥ 6.14.

## 4.7.0

### Minor Changes

- 1252a83: Typed UserOp inner calls on execute receipts and a JWT-gated status GET (N14.a / EigenLayer-AVS #774).

  `readContractWriteExecutions` now copies `receipt.calls[]` and `receipt.failedCall`. `client.userops.retrieve(userOpHash, { chainId })` re-polls a pending UserOp. OpenAPI types regenerated from AVS staging.

## 4.6.0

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

## 4.5.1

### Patch Changes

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

## 4.5.0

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

## 4.4.0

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

## 4.3.0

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

## 4.2.0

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

## 3.0.1

### Patch Changes

- 8567ada: fix: `EventCondition.value` is now typed as `string` instead of `Record<string, unknown>`, matching the proto contract and the aggregator's REST decoder. Studio templates (e.g. Uniswap V3 stop-loss) that previously failed with `WORKFLOWS_BAD_TRIGGER: cannot unmarshal string into Go struct field EventCondition.config.queries.conditions.value` now serialize correctly. Re-syncs `packages/types/openapi/openapi.yaml` from EigenLayer-AVS staging (PR #601) and regenerates `openapi.gen.ts`.
- 8567ada: types: `RestAPINodeConfig` now exposes an optional `options` bag, with a typed `summarize?: boolean` flag. Setting `summarize: true` on a terminal SendGrid or Telegram RestAPI node opts the workflow into the aggregator's context-memory AI summarizer (which composes a subject + HTML body from execution context and injects them into the outgoing request). No-op on non-notification URLs; the deterministic summarizer remains the default. Surface added via the openapi resync from EigenLayer-AVS staging.

## 3.0.0

### Major Changes — OpenAPI-derived types for the REST aggregator

`@avaprotocol/types` is now the OpenAPI-derived TypeScript type surface for the aggregator's `/api/v1/...` REST API. The protobuf-derived types that powered every 2.x release are archived alongside the gRPC SDK client (see `@avaprotocol/sdk-js@3.0.0`).

**What's new in 3.0.0:**

- **OpenAPI schemas** — `components["schemas"]["..."]` resolves to every aggregator schema (workflows, executions, wallets, secrets, tokens, nodes, triggers, health, auth, etc.).
- **`v4.*` namespace re-exports** — convenience aliases for the most commonly consumed shapes (`v4.Workflow`, `v4.Execution`, `v4.HealthStatus`, `v4.AuthExchangeRequest`, etc.). The `v4` prefix mirrors the internal codebase generation tag in `@avaprotocol/sdk-js`; see that package's CHANGELOG for the codebase-vs-npm versioning rationale.
- **`HealthStatus.version` now required** — Position D auth depends on this field; the schema reflects that.
- **New wallet routing fields** — `CreateWalletRequest.chainId` (body override) and `GetWalletNonce` `?chainId=` query param mirror the gateway's per-request chain override path.

**Why 3.0.0 (not 4.0.0):**

The `4.0.0-dev.0` pre-release that shipped during the REST rewrite has been superseded by `3.0.0` to keep npm semver continuous from `2.13.0`. See `@avaprotocol/sdk-js@3.0.0` for the full versioning rationale.

## 2.13.0

### Minor Changes

- bfb7974: Replace `ExecutionStatus.PartialSuccess` with clear SUCCESS/FAILED/ERROR semantics.

  **Breaking:** `ExecutionStatus.PartialSuccess` is removed. Use `ExecutionStatus.Failed` for step failures and `ExecutionStatus.Error` for system-level failures. Branch-skip workflows now return `ExecutionStatus.Success`.

  Legacy proto value 4 (former PARTIAL_SUCCESS) is mapped to `Failed` automatically — no data migration needed.

### Patch Changes

- d46e755: fix: consolidate conversion functions like convertProtobufExecutionStatus

## 2.12.0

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

## 2.11.0

### Minor Changes

- 11d46a3: eat: update SDK for new fee proto (Fee/NodeCOGS/ValueFee)

## 2.10.1

### Patch Changes

- fix: update protobuf codegen to use inputVariable (renamed from inputNodeName) for LoopNode and FilterNode configs. Add loop ETHTransfer/GraphQL runner tests and strengthen from-field assertions.

## 2.10.0

### Minor Changes

- 0d52ded: refactor: migrated workflow.name to inputVariables.settings.name in deployed workflow creation

## 2.9.1

### Patch Changes

- ee62aee: fix: added cooldownSeconds to EventTrigger

## 2.9.0

### Minor Changes

- d37afb0: Allow to set enabled/disabled to workflow; rename from active status and remove cancelWorkflow

## 2.8.4

### Patch Changes

- 363c57a: fix: updated tokenMetadata to use id instead address

## 2.8.3

### Patch Changes

- e1fb04e: chore: define LoopRunnerType type in the types package

## 2.8.2

### Patch Changes

- 9167174: fix: updated runNodeImmediate and runTrigger request inputs to be consistent with simulateWorkflow"

## 2.8.1

### Patch Changes

- b85409c: fix: add options field support to RestAPINode

## 2.8.0

### Minor Changes

- 2e75ba5: feat: update event trigger interface with topics string array, null values, and response field name change

## 2.7.3

### Patch Changes

- 6d542b4: Moved isSimulated from the runNodeWithInputs top-level to inside ContractWrite nodeConfig

## 2.7.2

### Patch Changes

- 80aba7a: Added isSimulated parameter to runNodeWithInputs

## 2.7.1

### Patch Changes

- 4aeb505: Added token_addresses to BalanceNode

## 2.7.0

### Minor Changes

- bc5b6f6: Added BalanceNode and lang to ManualTrigger

## 2.6.1

### Patch Changes

- 7eb5023: Replace inputVariables workflowContext with settings, and fix dev test github actions

## 2.6.0

### Minor Changes

- c74b912: Added fee estimation interface and gas cost to execution.step

## 2.5.4

### Patch Changes

- b13427a: Added new fields to the Execution and Execution.Step protobuf messages for gas usage: gas_used, gas_price, and total_gas_cost; Introduced a new input_variables map field to the Task and CreateTaskReq protobuf messages, and updated the generated JavaScript code to handle serialization, deserialization, and access to these variables.

## 2.5.3

### Patch Changes

- f0d9b2c: Added status code and fixed test failures

## 2.5.2

### Patch Changes

- fa74495: Added ExecuteStatus and index to Execution.Step

## 2.5.1

### Patch Changes

- aacd631: feat: add execution index field and partial success status support

## 2.5.0

### Minor Changes

- 94225ec: Added withdraw request to transfer from bundler

## 2.4.11

### Patch Changes

- 98dfca0: Added executionContext to runNode response

## 2.4.10

### Patch Changes

- 56d89ae: Updated ContractWrite protobuf conversion

## 2.4.9

### Patch Changes

- 83af57c: Updated MethodCallType type definitions

## 2.4.8

### Patch Changes

- 8a767da: Remove input from both TriggerProps and NodeProps

## 2.4.7

### Patch Changes

- 1f8948b: Add specific type of contract event ABI

## 2.4.6

### Patch Changes

- d8706f3: Created ContractABI type

## 2.4.5

### Patch Changes

- df22279: Update triggerWorkflow response to return the result when isBlocking:true

## 2.4.4

### Patch Changes

- 031f401: Update triggerWorkflow for manual trigger and fix template tests

## 2.4.3

### Patch Changes

- fd04f63: Updated the type definitions of contractRead and contractWrite

## 2.4.2

### Patch Changes

- 1cc32a4: Updated applyToField format and return for ContractRead

## 2.4.1

### Patch Changes

- 764a47e: Added methodParams to LoopNode ContractRead runner

## 2.4.0

### Minor Changes

- bf23716: Standardize protobuf interface to use node.config and output.data

## 2.3.1

### Patch Changes

- 6a3d621: Standardize input format of Manual Trigger headers

## 2.3.0

### Minor Changes

- 1c491ad: Added Manual Trigger; update LoopNode and other nodes

## 2.2.17

### Patch Changes

- fa81072: Renovated LoopNode Input parameters

## 2.2.16

### Patch Changes

- 52b44d6: Update Secret and Cancel, Delete Workflow responses

## 2.2.15

### Patch Changes

- 6650be6: Update Cancel and Delete operation response

## 2.2.14

### Patch Changes

- 264c1c8: Renovated ContractRead and ContractWrite

## 2.2.13

### Patch Changes

- 0dfcf69: Added EventCondition, and unified contractAbi to string type

## 2.2.12

### Patch Changes

- 27551e0: Added EventCondition to EventTrigger

## 2.2.11

### Patch Changes

- 272c26e: Fixed types package include protobuf library issue

## 2.2.9

### Patch Changes

- 72339c5: Updated and tested loop functions; test empty data returned

## 2.2.8

### Patch Changes

- 36ac928: Replace the old value getScheduleList to getSchedulesList

## 2.2.7

### Patch Changes

- 31667f8: Fix CustomCodeLang to match enum value

## 2.2.6

### Patch Changes

- 75c7865: Update types to use correct enum value for CustomCode

## 2.2.5

### Patch Changes

- b5b1eff: Convert lang of CustomCode to use protobuf value

## 2.2.4

### Patch Changes

- 9c7c1e0: Updated CronTrigger’s scheduleList to schedules

## 2.2.3

### Patch Changes

- 38ade5e: Update CustomCodeLange

## 2.2.2

### Patch Changes

- 2baed44: pdate CustomCodeLang from Javascript to JavaScript to match server string

## 2.2.1

### Patch Changes

- 07c05b4: Changed CustomCodeLang value from 0 to Javascript

## 2.2.0

### Minor Changes

- c45a2fb: Complete field name standardization and remove backward compatibility

## 2.1.0

### Minor Changes

- 52a1d86: Added timeout option and strategy to the client

## 2.0.2

### Patch Changes

- 8e09a20: Fix the request type of SimulateWorkflow and RunTriggerReq

## 2.0.1

### Patch Changes

- 45212f0: Added GetTokenMetadata function to retrieve whitelist token information

## 2.0.0

### Major Changes

- cfbf435: Migrated type definitions for props into types package

## 1.1.1

### Patch Changes

- 18a2273: Fix types package exported grpc libary; rename simulateTask to simulateWorkflow

## 1.1.0

### Minor Changes

- a7578b6: Added SimulateWorkflow function and updated protobuf

## 1.0.8

### Patch Changes

- 0bd6c9f: Flatten out and removed TriggerReason in Execution

## 1.0.7

### Patch Changes

- ca68e9c: Updated output data to Value type for json and runTrigger logic

## 1.0.6

### Patch Changes

- 491ae98: Added runTrigger method and refactored enums

## 1.0.5

### Patch Changes

- bda8a74: Unified the node type conversion code and values by updating protobuf

## 1.0.4

### Patch Changes

- fa76ec5: Moved node DataType from sdk-js to types pacakge

## 1.0.3

### Patch Changes

- 6e9069f: Make type definitions more consistent

## 1.0.2

### Patch Changes

- b2db42f: Update getSecrets to use general pageInfo

## 1.0.1

### Patch Changes

- a38f8df: Consolidated pagination response and match protobuf of AVS v1.8.2

## 1.0.0

### Major Changes

- cdecf79: Get sign message from server; added wallet isHidden

## 0.9.4

### Patch Changes

- Migrated getKeyRequestMessage to types; Added secret functions

## 0.9.3

### Patch Changes

- Updated Task.memo to Task.name and fixed a build warning in types package

## 0.9.2

### Patch Changes

- Updated with the latest AVS data

## 0.9.1

### Patch Changes

- Initialize types package
