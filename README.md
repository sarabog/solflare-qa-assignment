# Solflare technical assignment

Requires Node.js 22 or later and Google Chrome for the UI tests.

## Postman automation

Import `Solflare.postman_collection.json` and select **Run collection**, or send any request by itself. Balances fetches fresh Tokens totals for both wallets in parallel. Open the Postman Console to see the absolute difference and the configurable `crossEndpointToleranceUsd` threshold. Its default of 0.001 USD is based on the earlier sample difference of approximately 0.000507 USD. Comparisons within one response use 1e-8 USD for floating-point arithmetic. The expanded collection passed 16/16 assertions on mainnet in Newman (five HTTP requests).

Run from this directory with Newman installed:

    newman run Solflare.postman_collection.json

## WebdriverIO onboarding

Install the locked dependencies with `npm ci`. Run the following from this directory in PowerShell.

```powershell
$env:HEADLESS = '0'
npm run test:e2e

$env:HEADLESS = '1'
npm run test:e2e
```

The spec checks that Main Wallet is enabled and cannot be turned off, enables the third and fourth wallet switches, saves, and verifies that the recovery phrase list contains the original wallet and the two selected wallets by ID. The page object contains the selectors and browser interactions. After Get started, it navigates to the manual setup route when the web app opens the setup choice.

On December 4, 2026, the full scenario passed in headed Chrome 158 on Windows. Headless Chrome started successfully but received HTTP 403 at the public onboarding URL before the UI loaded, both with and without a VPN. The full headless scenario could not be verified.
