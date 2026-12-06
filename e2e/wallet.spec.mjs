import assert from 'node:assert/strict'
import { expect } from '@wdio/globals'
import { WalletPage } from './wallet.page.mjs'

describe('Recovery phrase wallet visibility', () => {
  it('keeps Main wallet enabled and adds the third and fourth wallets', async () => {
    const page = new WalletPage()
    await page.createWallet()
    await page.openManagement()
    await expect(page.wallet('Main Wallet')).toBeDisplayed()
    await page.openVisibility()

    const first = page.visibilityToggle(0)
    const disabled = !(await first.isEnabled()) || await first.getAttribute('aria-disabled') === 'true'
    const checked = await first.getAttribute('aria-checked')
    assert.ok(disabled, 'Main wallet toggle must be disabled')
    assert.ok(checked === null ? await first.isSelected() : checked === 'true', 'Main wallet must be on')

    const expectedWalletIds = []
    for (const index of [0, 2, 3]) {
      const toggle = page.visibilityToggle(index)
      await toggle.waitForDisplayed()
      const testId = await toggle.getAttribute('data-testid')
      assert.ok(testId?.startsWith('tgl-li-wallets-'), 'Expected wallet switch ID')
      expectedWalletIds.push(testId.slice('tgl-li-wallets-'.length))
      if (index !== 0 && await toggle.getAttribute('aria-checked') !== 'true') {
        await toggle.click()
      }
      await expect(toggle).toHaveAttribute('aria-checked', 'true')
    }
    await page.saveVisibility()
    for (const id of expectedWalletIds) {
      await expect(page.walletById(id)).toBeDisplayed()
    }
  })
})
