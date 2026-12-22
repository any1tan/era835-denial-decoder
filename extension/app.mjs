import {lookup,reconcile,sample,usd} from './core.mjs';
import {$,render,invalid} from './ui.mjs';
function search(){
  const term=$('code').value.trim(), notes=$('notes');notes.replaceChildren();
  if (!term) return;
  try {
    for (const [code,description] of lookup(term)) {
      const line=document.createElement('p'),b=document.createElement('b');
      b.textContent=code;line.append(b,description);notes.append(line);
    }
  } catch(error) { notes.textContent=error.message; }
}
function review(){
  if (!$('segments').value.trim()) {
    render({caption:'Balance sheet',metric:'Awaiting excerpt',detail:'Paste the payment segments or load the sample.'});return;
  }
  try {
    const {checks,balanced,adjustments,remarkCodes}=reconcile($('segments').value);
    const claims=checks.filter(r=>r.kind==='CLP').length, lines=checks.length-claims;
    const facts=checks.map(r=>[r.kind+' · segment '+r.position,usd(r.delta)+' difference']);
    const ledger=checks.map(r=>r.kind+' segment '+r.position+' · charge '+usd(r.billed)+' − paid '+usd(r.paid)+' − adjusted '+usd(r.adjusted)+' = '+usd(r.delta));
    for (const a of adjustments) facts.push([a.group+'-'+a.reason,usd(a.value)]);
    for (const code of new Set(remarkCodes)) facts.push(lookup(code)[0]);
    const top=checks[0],metric=balanced?'Balanced':'Review difference';
    const detail=claims+' claim'+(claims===1?'':'s')+' · '+lines+' service line'+(lines===1?'':'s')+' checked';
    const codeNotes=adjustments.map(a=>a.group+'-'+a.reason+' '+usd(a.value));
    render({caption:'Pasted payment checks',metric,detail,facts,
      copy:[metric,detail,...ledger,...codeNotes,...remarkCodes].join('\n'),
      drawing:top.billed>0n && top.paid>=0n && top.adjusted>=0n?{label:'First segment · '+usd(top.paid)+' paid / '+usd(top.adjusted)+' adjusted',parts:[Number(top.paid),Number(top.adjusted)]}:null});
  } catch(error){invalid(error);}
}
$('sample').onclick=()=>{$('code').value='CO-45';$('segments').value=sample;search();review();};
$('code').addEventListener('input',search);$('segments').addEventListener('input',review);
review();

