---
"@avaprotocol/types": minor
"@avaprotocol/sdk-js": minor
---

`wallets.update(address, { isHidden, chainId })` archives or restores a designated EOA on a named network, so one sign-in covers every served chain. Derived smart-wallet visibility stays shared across networks. Omitted, the gateway uses the JWT's chain, then its default; an explicit chain the gateway does not serve returns 400. Needs a gateway that includes EigenLayer-AVS#961; v6.11.0 and earlier ignore `chainId` and use the JWT's chain. The body is now typed as `v4.UpdateWalletRequest`.

The regenerated spec also adds types already on the gateway: `BudgetGasFunding` and `gasFunding` on `PreparePolicyRequest` and the prepared owner operation (sponsored budget installs), the `erc20_approval_logs` approval-discovery source used on Unichain and Robinhood Chain, `enabled`, `chargeAmount` and `matchedRule` on `ValueFee`, and the 400 response on `PATCH /wallets/{address}`.
