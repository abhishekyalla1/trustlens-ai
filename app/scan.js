// No document or screenshot is sent to a parsing service.
const CDN = 'https://cdn.jsdelivr.net/npm/';
async function ocr(image, lang, progress) {
  if (!window.Tesseract) await new Promise((resolve,reject) => {
    const script = document.createElement('script');
    script.src = CDN + 'tesseract.js@6.0.1/dist/tesseract.min.js';
    script.onload = resolve;
    script.onerror = reject;
    document.head.append(script);
  });
  const languages = {en:'eng',te:'tel+eng',hi:'hin+eng',ta:'tam+eng',kn:'kan+eng'};
  const worker = await Tesseract.createWorker(languages[lang], 1, {
    workerPath: CDN + 'tesseract.js@6.0.1/dist/worker.min.js',
    corePath: CDN + 'tesseract.js-core@6.0.0',
    logger: m => { if (m.status === 'recognizing text') progress(Math.round(m.progress*100)); }
  });
  try { return (await worker.recognize(image)).data.text; }
  finally { await worker.terminate(); }
}

export async function scan(file, lang, progress) {
  if (!file || file.size > 8e6 || !file.size) throw Error();
  if (file.type.startsWith('image/')) {
    const image = await createImageBitmap(file);
    try {
      if (image.width * image.height > 16000000) throw Error();
      return await ocr(file,lang,progress);
    } finally { image.close(); }
  }
  if (['127.0.0.1','localhost'].includes(location.hostname)) {
    const h = await fetch('/health').then(r => r.json()).catch(() => null);
    if (h?.service === 'trustlens' && file.size <= 2e6) {
      const r = await fetch('/pdf',{method:'POST',body:file,redirect:'error'});
      if (r.ok) return (await r.json()).text;
    }
  }
  const base = CDN + 'pdfjs-dist@4.10.38/build/';
  const pdfjs = await import(base + 'pdf.min.mjs');
  pdfjs.GlobalWorkerOptions.workerSrc = base + 'pdf.worker.min.mjs';
  const task = pdfjs.getDocument({data:await file.arrayBuffer(),isEvalSupported:false,stopAtErrors:true});
  try {
    const pdf = await task.promise;
    if (pdf.numPages > 10) throw Error();
    const pages = [];
    for (let i=1;i<=pdf.numPages;i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      let text = content.items.map(t=>t.str).join(' ').trim();
      if (!text) {
        const viewport = page.getViewport({scale:1.6});
        if (viewport.width*viewport.height > 8000000) throw Error();
        const c = document.createElement('canvas');
        c.width = viewport.width;
        c.height = viewport.height;
        await page.render({canvasContext:c.getContext('2d'),viewport}).promise;
        text = (await ocr(c,lang,progress)).trim();
        if (!text) throw Error();
      }
      pages.push(text);
      page.cleanup();
    }
    return pages.join('\n');
  } finally { await task.destroy(); }
}
