from playwright.sync_api import sync_playwright
from pathlib import Path
from reportlab.pdfgen.canvas import Canvas
pdf=Canvas('demo.pdf')
pdf.drawString(50,700,'Please share your OTP')
pdf.save()
with sync_playwright() as p:
 b=p.chromium.launch()
 page=b.new_page(viewport={'width':1260,'height':890})
 page.on('pageerror',lambda e:print(e))
 page.goto('http://127.0.0.1:8000')
 page.get_by_text('English',exact=True).click(timeout=12000)
 assert page.locator('article').count()==3
 page.screenshot(path='docs/preview.png',full_page=True)
 page.set_viewport_size({'width':375,'height':780})
 for l in ('te','hi'):
  page.locator('[lang='+l+']').click()
  assert page.locator('article').count()>=3
  assert page.evaluate('document.body.scrollWidth')<=375
 page.click('#clear')
 page.set_input_files('#file','demo.pdf')
 page.wait_for_selector('.PAUSE',timeout=12000)
 with page.expect_download() as d: page.click('#save')
 assert 'Please' not in d.value.path().read_text()
 page.fill('textarea','<img src=x> Never share your OTP')
 page.click('#check')
 assert page.locator('.NO_MATCH').count()==1
 print('UI passed')
 b.close()
