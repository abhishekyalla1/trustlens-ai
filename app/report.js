// Draw only translated, predefined guidance. Canvas keeps Indic shaping intact.
export function makePDF(heading, rows, note, language) {
  const canvas = document.createElement('canvas');
  canvas.width = 1240;
  canvas.height = 1754;
  const c = canvas.getContext('2d');
  c.fillStyle = '#ffffff'; c.fillRect(0,0,1240,1754);
  c.fillStyle = '#102a32'; c.fillRect(0,0,1240,280);
  function draw(text, y, size, color, weight=400) {
    c.font = weight+' '+size+'px system-ui, sans-serif';
    c.fillStyle = color;
    c.fillText(text,76,y,1080);
  }
  draw('TRUSTLENS   /   02',88,29,'#87e6c3',700);
  draw(heading,197,52,'white',700);
  draw(new Date().toLocaleString(language),355,25,'#587079');
  rows.forEach(([title,detail],i)=>{
    const y=418+i*(rows.length>9?114:126);
    draw((i+1)+'.   '+title,y,33,'#0d5245',700);
    draw(detail,y+50,27,'#22383e');
    c.fillStyle='#cddcd8'; c.fillRect(76,y+83,1088,2);
  });
  draw(note,1620,25,'#365760');
  draw('TrustLens AI    /    v3.1     •     1 / 1',1680,22,'#526869');
  const bytes = atob(canvas.toDataURL('image/jpeg',0.94).split(',')[1]);
  const stream = 'q 595 0 0 842 0 0 cm /Img Do Q';
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Img 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /XObject /Subtype /Image /Width 1240 /Height 1754 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+bytes.length+' >>\nstream\n'+bytes+'\nendstream',
    '<< /Length '+stream.length+' >>\nstream\n'+stream+'\nendstream'
  ];
  let body='%PDF-1.4\n', xref='xref\n0 6\n0000000000 65535 f \n';
  objects.forEach((obj,i)=>{
    xref+=String(body.length).padStart(10,'0')+' 00000 n \n';
    body+=(i+1)+' 0 obj\n'+obj+'\nendobj\n';
  });
  body+=xref+'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+body.length+'\n%%EOF';
  return new Blob([Uint8Array.from(body,x=>x.charCodeAt(0))],{type:'application/pdf'});
}
