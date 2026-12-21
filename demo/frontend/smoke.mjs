import { chromium } from 'playwright-core'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'

const output = fileURLToPath(new URL('./dist/', import.meta.url))
const origin = process.env.DEMO_URL || 'http://127.0.0.1:8080'
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', e => { console.error(e.message); errors.push(e.message) })
  page.setDefaultTimeout(6000)
  await page.goto(origin+'/')
  await page.getByText('23.615,96 USD').waitFor()
  await page.evaluate(() => document.fonts.ready)
  for (const width of [1440,1024,768,390,320]) {
    await page.setViewportSize({width,height:900})
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    if (width === 1440 || width === 390) await page.screenshot({path:output+'overview-'+width+'.png',fullPage:true})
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
  const summary = await (await page.request.get(origin+'/api/overview')).json()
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
  const choose = name => page.getByRole('button',{name,exact:true}).click()
  const shows = text => page.getByText(text,{exact:true}).first().waitFor()
  for (const width of [1440,1024,768,390,320]) {
    await page.setViewportSize({width,height:900})
    for (const route of ['kham-pha','kiem-dinh','hoi-quy','do-nhay']) {
      await page.goto(origin+'/#'+route)
      await page.locator('main#'+route+' h1').waitFor()
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),route+' '+width)
      if (width===1440 || width===390) await page.screenshot({path:output+route+'-'+width+'.png',fullPage:true})
    }
  }
  await page.setViewportSize({width:1440,height:900})
  await choose('Bỏ dòng trùng')
  await shows('23.822,18 USD')
  await page.goto(origin+'/#kham-pha')
  await choose('Hút thuốc')
  await choose('BMI')
  await shows('32.050,23 USD')
  assert.equal(await page.locator('main circle').count(),275)
  await page.getByLabel('Chọn hồ sơ').press('End')
  await page.goto(origin+'/#kiem-dinh')
  await choose('1%')
  await shows('Khoảng tin cậy 99%')
  await shows('Từ 21.758,64 đến 25.473,28 USD')
  await page.goto(origin+'/#hoi-quy')
  await shows('23.823,68 USD')
  const age=page.getByRole('spinbutton',{name:'Tuổi'})
  await age.fill('75')
  await page.getByRole('alert').waitFor()
  await choose('Đặt lại')
  assert.equal(await age.inputValue(),'40')
  await age.fill('18')
  await page.getByRole('spinbutton',{name:'BMI (kg/m²)'}).fill('16')
  await page.getByText(/ước lượng âm/).waitFor()
  await choose('Đặt lại')
  await shows('8.383,52 USD')
  await shows('32.207,21 USD')
  await choose('Phần dư')
  await page.getByLabel('Chọn hồ sơ').waitFor()
  assert.equal(await page.locator('main circle').count(),1339)
  await choose('Phần dư lớn (72)')
  assert.equal(await page.locator('main circle').count(),73)
  await page.setViewportSize({width:320,height:800})
  await choose('Ước lượng âm (16)')
  assert.equal(await page.locator('main circle').count(),17)
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await page.getByLabel('Chọn hồ sơ').press('End')
  await page.getByText(/Ước lượng -/).waitFor()
  await page.route('**/api/overview', route=>route.fulfill({status:503, body:'Unavailable'}))
  await page.reload()
  await page.getByRole('alert').waitFor()
  await page.unroute('**/api/overview')
  await choose('Thử lại')
  await shows('23.823,68 USD')
  console.log('Analysis checks passed')

  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
