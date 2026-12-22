export const $=id=>document.getElementById(id);
let note='', graphic;
export function render({caption,metric,detail,facts=[],copy='',drawing}) {
  $('caption').textContent=caption;
  $('metric').textContent=metric;
  $('detail').textContent=detail;
  $('facts').replaceChildren();
  for (const [label,value] of facts) {
    const row=document.createElement('div'), dt=document.createElement('dt'), dd=document.createElement('dd');
    dt.textContent=label;dd.textContent=value;row.append(dt,dd);$('facts').append(row);
  }
  $('copy').disabled=!copy;
  $('status').textContent='';
  note=copy;graphic=drawing;$('graphic').hidden=!graphic;
  draw();
}
function draw() {
  const canvas=$('graphic');
  if (!graphic || !canvas.clientWidth) return;
  const ratio=devicePixelRatio||1, w=canvas.clientWidth, h=canvas.clientHeight;
  canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
  const ctx=canvas.getContext('2d');
  ctx.scale(ratio,ratio);
  const style=getComputedStyle(document.documentElement), ink=style.getPropertyValue('--ink').trim();
  ctx.strokeStyle=ink;ctx.fillStyle=ink;ctx.lineWidth=3;ctx.font='12px system-ui';
  ctx.fillText(graphic.label,14,22,w-28);
  if (graphic.kind==='bend') {
    const span=Math.min(w*.45,28/Math.tan(graphic.angle*Math.PI/180)), x=(w-span)/2;
    ctx.beginPath();ctx.moveTo(14,65);ctx.lineTo(x,65);ctx.lineTo(x+span,37);ctx.lineTo(w-14,37);ctx.stroke();
    for(const [dx,dy] of [[x,65],[x+span,37]]){ctx.beginPath();ctx.arc(dx,dy,4,0,Math.PI*2);ctx.fill();}
  } else {
    const parts=graphic.parts, total=parts.reduce((s,n)=>s+n,0);
    const colors=[ink,'#6d8776','#b2ae95'];
    let x=14;
    parts.forEach((n,i)=>{const width=total>0?n/total*(w-28):0;ctx.fillStyle=colors[i];ctx.fillRect(x,40,Math.max(0,width-1),14);x+=width;});
  }
}
new ResizeObserver(draw).observe($('graphic'));
export function invalid(error) {
  render({caption:'Check the input',metric:'Review needed',detail:error.message});
}
$('copy').onclick=async()=>{
  try { await navigator.clipboard.writeText(note);$('status').textContent='Copied to clipboard.'; }
  catch { $('status').textContent='Clipboard unavailable. Select the result text to copy it.'; }
};
if ($('panel')) {
  let currentWindow;
  chrome.windows.getCurrent().then(win=>{currentWindow=win.id;$('panel').disabled=false;});
  $('panel').onclick=async()=>{
    try { await chrome.sidePanel.open({windowId:currentWindow});window.close(); }
    catch { $('status').textContent='Use the browser side panel selector to open the worksheet.'; }
  };
}

