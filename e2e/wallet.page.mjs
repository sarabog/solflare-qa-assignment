import { randomUUID } from 'node:crypto'
import { browser, $, $$ } from '@wdio/globals'

export class WalletPage {
  async createWallet() {
    await browser.url('https://solflare.com/onboard')
    const start = $('//button[@data-testid="btn-get-started" or normalize-space(.)="Get started"]')
    try {
      await start.waitForClickable({ timeout: 20000 })
    } catch (error) {
      const url = new URL(await browser.getUrl())
      const loading = await browser.execute(() => ({
        readyState: document.readyState,
        bodyLength: document.body?.innerText.length ?? 0,
        buttons: document.querySelectorAll('button').length,
        status: performance.getEntriesByType('navigation')[0]?.responseStatus,
        scripts: document.scripts.length,
      }))
      console.info('Headless onboarding diagnostics:', JSON.stringify(loading))
      throw new Error('Get started not clickable at ' + url.origin + url.pathname + ' (title: ' + await browser.getTitle() + ')', { cause: error })
    }
    await start.click()
    await browser.waitUntil(
      async () => /\/onboard\/create(?:\/manual)?\/?$/.test(new URL(await browser.getUrl()).pathname),
      { timeoutMsg: 'Expected the wallet creation page after Get started' },
    )
    if (!new URL(await browser.getUrl()).pathname.endsWith('/manual')) {
      // The web onboarding now has a setup choice before the password form.
      await browser.url('https://solflare.com/onboard/create/manual')
    }
    const password = 'Test-Aa1!' + randomUUID()
    const passwordFields = 'input[type="password"]'
    try {
      await browser.waitUntil(async () => {
        const fields = await $$(passwordFields)
        return fields.length >= 2 && await fields[0].isDisplayed() && await fields[1].isDisplayed()
      }, { timeout: 15000, timeoutMsg: 'Expected two visible password fields after Get started' })
    } catch (error) {
      const inputs = await browser.execute(() =>
        Array.from(document.querySelectorAll('input'))
          .filter(input => input.getClientRects().length > 0)
          .map(input => ({ type: input.type, autocomplete: input.autocomplete })),
      )
      const url = new URL(await browser.getUrl())
      console.info('Onboarding diagnostics:', JSON.stringify({
        page: url.origin + url.pathname,
        tabs: (await browser.getWindowHandles()).length,
        inputs,
      }))
      throw error
    }
    const inputs = await $$(passwordFields)
    await inputs[0].setValue(password)
    await inputs[1].setValue(password)
    const terms = $('input[type="checkbox"][name="termsAccepted"]')
    await terms.waitForExist()
    if (!(await terms.isSelected())) {
      const visualControl = await browser.execute(selector => {
        const input = document.querySelector(selector)
        const { x, y, width, height } = input.getBoundingClientRect()
        return document.elementFromPoint(x + width / 2, y + height / 2)
      }, 'input[type="checkbox"][name="termsAccepted"]')
      if (!visualControl) throw new Error('Terms checkbox is outside the viewport')
      await $(visualControl).click()
    }
    await browser.waitUntil(() => terms.isSelected(), {
      timeoutMsg: 'Expected the terms checkbox to be selected before continuing',
    })
    await $('button=Continue').click()
  }

  async openManagement() {
    const walletSelector = $('[data-testid="section-wallet-picker"] [data-testid="icon-section-wallet-picker-arrow-right"]')
    await walletSelector.waitForDisplayed()
    await walletSelector.click()
  }

  async openVisibility() {
    // Find the options button in the recovery phrase header, not a wallet row.
    const options = $('//*[@data-testid="text-wallet-section-name" and normalize-space(.)="Recovery phrase"]/following-sibling::button[@data-testid="icon-btn-wallet-section-options"]')
    await options.waitForDisplayed()
    await options.click()
    await $('[data-testid="li-recovery-phrase-show-or-hide"]').click()
  }

  visibilityToggle(index) {
    return $('[data-item-index="' + index + '"] button[role="switch"][data-testid^="tgl-li-wallets-"]')
  }

  walletById(id) {
    return $('[data-testid="section-Recovery phrase"] button[data-testid="btn-select-wallet-' + id + '"]')
  }

  async saveVisibility() {
    await $('button=Save').click()
    await $('button=Save').waitForDisplayed({ reverse: true })

  }

  wallet(name) {
    return $('[data-testid="section-Recovery phrase"] button[data-testid^="btn-select-wallet-"][aria-label="' + name + '"]')
  }
}
