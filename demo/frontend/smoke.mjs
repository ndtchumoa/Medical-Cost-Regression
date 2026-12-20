import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'

const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', e => { console.error(e.message); errors.push(e.message) })
  page.setDefaultTimeout(6000)
  await page.goto('http://127.0.0.1:4173/')
  await page.getByText('23.615,96 USD').waitFor()
  await page.evaluate(() => document.fonts.ready)
  for (const width of [1440,1024,768,390,320]) {
    await page.setViewportSize({width,height:900})
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    if (width === 1440 || width === 390) await page.screenshot({path:'dist/overview-'+width+'.png',fullPage:true})
    if (width < 1024) {
      console.log('Mobile',width)
      await page.getByLabel('Mở điều hướng').click()
      await page.getByRole('dialog').getByRole('link', {name:'Kiểm định giả thuyết'}).click()
      await page.getByRole('dialog').waitFor({state:'hidden'})
      await page.getByText('32,7519').waitFor()
      await page.goBack({waitUntil: 'commit'})
      await page.getByText('23.615,96 USD').waitFor()
    }
  }
  await page.setViewportSize({width:1280,height:800})
  const summary = await (await page.request.get('http://127.0.0.1:4173/api/overview')).json()
  for (const group of ['smokers','non_smokers']) {
    assert.equal(summary.distribution.reduce((sum,bin) => sum+bin[group],0),summary[group].count)
  }
  assert.equal(summary.total,1338)
  assert.equal(summary.mean_charges.toFixed(2),'13270.42')
  assert.equal(summary.mean_bmi.toFixed(2),'30.66')
  assert.equal(summary.median_charges.toFixed(2),'9382.03')
  const bins = page.getByRole('slider')
  await bins.press('End')
  await page.getByText('62.500 đến dưới 65.000 USD').waitFor()
  await page.getByRole('button',{name:'Khoảng trước'}).click()
  await page.getByText('60.000 đến dưới 62.500 USD').waitFor()
  for (const route of ['kham-pha', 'kiem-dinh', 'hoi-quy', 'do-nhay']) {
    await page.locator('main a[href="#'+route+'"]').click()
    await page.locator('main#'+route).waitFor()
    await page.goBack({waitUntil: 'commit'})
    await page.locator('main#tong-quan').waitFor()
  }
  await page.getByLabel('Thu gọn thanh bên').click()
  await page.reload()
  await page.getByLabel('Mở rộng thanh bên').click()
  await page.getByText('Trung vị',{exact:true}).click()
  await page.getByText('34.456,35 USD').waitFor()
  await page.getByLabel('Thông tin dữ liệu').click()
  await page.getByRole('dialog').waitFor()
  await page.keyboard.press('Escape')
  await page.getByRole('dialog').waitFor({state:'hidden'})
  for (const link of await page.getByRole('navigation').getByRole('link').all()) {
    await link.click()
    await page.locator('main h1').waitFor()
    console.log(await page.locator('main h1').innerText())
  }
  await page.getByText('23.822,18 USD').waitFor()
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
