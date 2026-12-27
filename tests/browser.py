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
 page.fill('#input','<img src=x> Never share your OTP')
 page.click('#check')
 assert page.locator('.NO_MATCH').count()==1
 print('UI passed')
 b.close()

# Exercise the static site without the loopback PDF endpoint.
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from pypdf import PdfReader

server = ThreadingHTTPServer(('127.0.0.1', 0), partial(SimpleHTTPRequestHandler, directory='app'))
Thread(target=server.serve_forever, daemon=True).start()
with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page()
    page.on('pageerror', lambda e: print(e))
    page.on('requestfailed', lambda r: print(r.url, r.failure))
    page.goto(f'http://127.0.0.1:{server.server_port}/')
    page.click('#theme')
    page.click('#termsTitle')
    page.click('#exampleTerms')
    assert 'Conditional pay' in page.inner_text('.terms')
    assert 'Terms differ' in page.inner_text('.terms')
    assert page.locator('.PAUSE').count()==1
    page.click('#cloudTitle')
    assert '8,000' not in page.input_value('#preview')
    page.click('#clear')
    assert page.input_value('#listing')==''
    assert page.locator('.terms').count()==0
    page.fill('#input','Dear Example, please pay a deposit. user@example.org')
    page.click('#check')
    requests=[]
    page.evaluate("Object.defineProperty(window,'LanguageModel',{configurable:true,value:undefined})")
    page.click('#ai')
    page.wait_for_function("document.querySelector('#draft').textContent.includes('No on-device model')")
    assert not page.is_visible('#deviceDownload')
    page.evaluate("""Object.defineProperty(window,'LanguageModel',{configurable:true,value:{
        availability:async()=>'downloadable',
        create:async()=>({prompt:async()=>'test device reply',destroy(){}})
    }})""")
    page.click('#check')
    page.wait_for_selector('#deviceDownload',timeout=5000)
    assert 'Download needed' in page.inner_text('#deviceStatus')
    assert 'Local checks' in page.inner_text('#localLabel')
    page.click('#freeAdvice')
    assert 'Local checks' in page.inner_text('#draft')
    page.click('#ai')
    page.wait_for_selector('#deviceDownload',timeout=5000)
    page.click('#deviceDownload')
    page.wait_for_function("document.querySelector('#draft').textContent.includes('test device reply')")
    browser.contexts[0].route('https://js.puter.com/**',lambda route: (
        requests.append(route.request.url),
        route.fulfill(content_type='application/javascript',body="""window.puter={auth:{isSignedIn:()=>true},ai:{chat:async m=>({message:{content:JSON.parse(m[1].content).message+' <b>reply</b>'}})}}""")))
    page.click('#cloudTitle')
    assert '@' not in page.input_value('#preview')
    assert not requests
    page.fill('#preview','edited sample')
    page.click('#cloudTitle')
    page.click('#cloudTitle')
    assert page.input_value('#preview')=='edited sample'
    with page.context.expect_page() as opened:
        page.click('#sendCloud')
    cloud=opened.value
    cloud.wait_for_selector('#generate',timeout=12000)
    assert 'Quota unknown' in cloud.inner_text('#account')
    assert cloud.inner_text('#response')=='edited sample'
    assert len(requests)==1 and 'edited' not in cloud.url
    cloud.click('#generate')
    page.wait_for_function("document.querySelector('#cloudResult').textContent.includes('edited sample')")
    assert not page.locator('#cloudResult b').count()
    cloud.close()
    # A blocked popup can be retried without submitting the preview.
    page.context.route('https://js.puter.com/**',lambda route: route.fulfill(
        content_type='application/javascript',body='''
        let signed=false, attempts=0;
        window.calls=0;
        window.puter={
          auth:{isSignedIn:()=>signed,signIn:async()=>{
            if(++attempts===1) throw Error('popup blocked');
            signed=true;
          }},
          ai:{chat:async()=>{window.calls++;return {message:{content:[{type:'text',text:'mock reply'}]}}}}
        };
        '''))
    with page.context.expect_page() as opened:
        page.click('#sendCloud')
    cloud=opened.value
    login=cloud.get_by_role('button',name='Sign in to Puter')
    login.click(timeout=10000)
    cloud.get_by_text('Puter sign-in incomplete',exact=False).wait_for(timeout=5000)
    login.click()
    generate=cloud.get_by_role('button',name='Generate explanation')
    generate.wait_for(timeout=5000)
    assert cloud.evaluate('window.calls')==0
    generate.click()
    page.wait_for_function("document.querySelector('#cloudResult').textContent.includes('mock reply')")
    assert cloud.evaluate('window.calls')==1
    cloud.close()
    # No real SDK calls. A failed request must never trigger a second charge automatically.
    page.context.route('https://js.puter.com/**',lambda route: route.fulfill(
        content_type='application/javascript',body="""
        window.calls=0;
        window.puter={
          auth:{isSignedIn:()=>true,getMonthlyUsage:async()=>({allowanceInfo:{remaining:15}})},
          ai:{chat:async()=>{if(++window.calls===1) throw Error();return {message:{content:'second reply'}}}}
        }"""))
    with page.context.expect_page() as opened:
        page.click('#sendCloud')
    cloud=opened.value
    cloud.get_by_text('Monthly allowance remaining',exact=False).wait_for(timeout=5000)
    assert cloud.evaluate('window.calls')==0
    cloud.click('#generate')
    retry=cloud.get_by_role('button',name='Try again')
    retry.wait_for(timeout=5000)
    assert cloud.evaluate('window.calls')==1
    assert 'No model reply' in cloud.inner_text('#response')
    retry.click()
    page.wait_for_function("document.querySelector('#cloudResult').textContent.includes('second reply')")
    assert 'Cloud AI reply' in page.inner_text('#cloudResult')
    assert cloud.evaluate('window.calls')==2
    cloud.close()
    page.context.route('https://js.puter.com/**',lambda route: route.fulfill(
        content_type='application/javascript',body="""
        window.calls=0;
        window.puter={
          auth:{isSignedIn:()=>true,getMonthlyUsage:async()=>({allowanceInfo:{remaining:0}})},
          ai:{chat:async()=>window.calls++}
        }"""))
    with page.context.expect_page() as opened:
        page.click('#sendCloud')
    cloud=opened.value
    cloud.get_by_text('allowance exhausted',exact=False).wait_for(timeout=5000)
    assert not cloud.is_visible('#generate')
    assert cloud.evaluate('window.calls')==0
    cloud.close()
    page.click('#clear')
    assert not page.inner_text('#cloudResult')
    page.select_option('#locale', 'te')
    page.click('button[lang=te]')
    assert 'ఆగండి' in page.locator('#results').inner_text()
    with page.expect_download() as download:
        page.click('#download')
    assert len(PdfReader(download.value.path()).pages) == 1
    page.select_option('#locale', 'hi')
    page.click('button[lang=hi]')
    assert 'रुकें' in page.locator('#results').inner_text()
    page.select_option('#locale', 'en')
    page.fill('#input', 'http://example.org user@example.org')
    page.click('#mail summary')
    page.fill('#expected', 'other.example')
    page.click('#check')
    assert 'Different domain' in page.locator('#results').inner_text()
    page.click('#mask')
    assert 'example.org' not in page.input_value('#input')
    page.click('#clear')
    page.set_input_files('#file', 'demo.pdf')
    page.wait_for_selector('.PAUSE', timeout=45000)
    assert 'OTP' in page.input_value('#input')
    page.click('#clear')
    source = browser.new_page(viewport={'width': 820, 'height': 160})
    source.set_content('<p style="font:52px Arial;padding:20px">Please share your OTP</p>')
    source.screenshot(path='sample.png')
    page.set_input_files('#image', 'sample.png')
    page.wait_for_selector('.PAUSE', timeout=90000)
    print('Static PDF, OCR, translations, domain checks, masking and report passed')
    browser.close()
server.shutdown()

# Test the student flow without sending feedback to GitHub.
with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={'width': 360, 'height': 800})
    page.goto('http://127.0.0.1:8000/')
    for locale in ('ta','kn'):
        page.select_option('#locale',locale)
        page.click('button[lang='+locale+']')
        assert page.locator('.PAUSE').count() == 1
        assert page.locator('article').count() == 4
        assert page.evaluate('document.body.scrollWidth') <= 360
    page.fill('#input', 'Never share your OTP')
    page.press('#input','Control+Enter')
    assert page.locator('.NO_MATCH').count() == 1
    page.goto('http://127.0.0.1:8000/practice.html')
    page.click('#reveal')
    assert 'Paid offer' in page.inner_text('#answer')
    page.click('#next')
    assert not page.inner_text('#answer')
    assert page.evaluate('document.body.scrollWidth') <= 360
    for language in ('en','te','hi','ta','kn'):
        page.goto('http://127.0.0.1:8000/pilot.html')
        page.select_option('#language',language)
        for choice in ('routine','pause','pause'):
            page.click('#'+choice)
            assert page.locator('#explanation').inner_text()
            page.click('#next')
        page.select_option('#rating','Clear')
        link=page.locator('#feedback').get_attribute('href')
        assert 'github.com/abhishekyalla1/trustlens-ai/issues/new?' in link
        assert 'routine%2C+pause%2C+pause' in link
        assert 'OTP' not in link
    browser.close()
