export const config = {
  runner: 'local',
  specs: ['./e2e/*.spec.mjs'],
  maxInstances: 1,
  capabilities: [{
    browserName: 'chrome',
    'goog:chromeOptions': {
      args: process.env.HEADLESS === '0' ? [] : ['--headless', '--window-size=1440,1000'],
    },
  }],
  framework: 'mocha',
  reporters: ['spec'],
  logLevel: 'error',
  waitforTimeout: 15000,
  mochaOpts: { timeout: 90000 },
}
