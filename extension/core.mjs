// Compact desk notes for common 005010 adjustments, using original explanatory text.
const groups = {
  CO: 'Contractual obligation. Review the provider agreement before posting a write-off.',
  PR: 'Patient responsibility. Verify the EOB, secondary coverage and billing rules before billing.',
  OA: 'Other adjustment. Inspect the reason and payer remarks to determine the posting.',
  PI: 'Payer-initiated reduction. Review payer policy and the reason before assigning responsibility.'
};
const reasons = {
  A1: 'General denial. Review the accompanying remark for the specific issue.', B7: 'Check provider eligibility for this service date.',
  1: 'Deductible allocation.', 2: 'Member coinsurance share.', 3: 'Member copayment share.',
  4: 'Review the modifier against the reported procedure.', 16: 'Claim data is incomplete or invalid. Read the accompanying remark.',
  18: 'The payer found an exact duplicate submission.', 22: 'Check whether another carrier should pay first.',
  23: 'An earlier payer’s adjudication affects this payment.', 27: 'Check the coverage termination date.',
  29: 'Review the payer’s filing deadline.', 45: 'The billed amount exceeds the applicable allowed price.',
  50: 'Check the payer’s medical-necessity determination.', 96: 'Review the noncovered charge and its remark.',
  97: 'The payer included this service in payment for another service.', 109: 'Review which payer or contractor should receive the claim.',
  119: 'The plan’s benefit maximum has been reached.', 197: 'The required authorization or notification was missing.',
  204: 'Check the current plan’s coverage for this item.', 253: 'Federal sequestration reduced payment.'
};
const remarks = {
  M15: 'Review the related services that the payer treated as bundled.',
  M51: 'Check the reported procedure code.', M76: 'Review the diagnosis entry for omissions or errors.',
  N30: 'Check whether the member qualified for this service.', N115: 'Check the applicable local coverage determination.',
  N130: 'Open the member’s plan terms to verify service restrictions.',
  N290: 'Check the rendering provider identifier.', N386: 'Review the applicable national coverage determination.',
  N519: 'Check the combination of HCPCS modifiers.'
};
export function lookup(input) {
  const key = String(input).trim().toUpperCase().replace(/^(CARC|RARC|GROUP)\s+/, '');
  if (Object.hasOwn(groups,key)) return [[key,groups[key]]];
  const match = /^(?:(CO|PR|OA|PI)[ -]?)?(\d+|[ABP]\d{1,2})$/.exec(key);
  if (match) {
    const [,group,code] = match;
    const rows = group ? [[group,groups[group]]] : [];
    return [...rows, ['CARC '+code, reasons[code] || 'Outside the bundled index. Verify the official code list.']];
  }
  if (/^(?:M[A]?|N)\d+$/.test(key))
    return [['RARC '+key, remarks[key] || 'Outside the bundled index. Verify the official code list.']];
  throw Error('Enter a group, CARC or RARC, such as PR, CO-45 or N130.');
}
export function cents(value) {
  const s = String(value ?? '');
  if (!/^-?(?:\d{1,12}(?:\.\d{1,2})?|\.\d{1,2})$/.test(s)) throw Error('Expected a signed USD amount with up to two decimal places.');
  const [whole,part=''] = s.replace('-','').split('.');
  return (s.startsWith('-') ? -1n : 1n) * (BigInt(whole || 0)*100n + BigInt(part.padEnd(2,'0')));
}
export function usd(n) {
  const abs = n < 0n ? -n : n;
  return (n<0n?'−$':'$') + (abs/100n).toLocaleString('en-US') + '.' + String(abs%100n).padStart(2,'0');
}
export const sample = 'CLP*DEMO*1*180*112*18~\nSVC*HC:97110*180*112~\nCAS*CO*45*50~\nCAS*PR*2*18~\nLQ*HE*N130~';
export function reconcile(raw) {
  const text = String(raw).trim();
  if (!text || text.length > 200000) throw Error('Paste a CLP or SVC excerpt, up to 200,000 characters.');
  let claim, line;
  const checks=[], adjustments=[], remarkCodes=[];
  for (const [idx,seg] of text.split(/[~\r\n]+/).map(s=>s.trim()).filter(Boolean).entries()) {
    const [tag,...e]=seg.split('*').map(s=>s.trim());
    try {
      if (tag==='CLP' || tag==='SVC') {
        const claimRow = tag==='CLP', offset=claimRow?2:1;
        if (!e[0] || (claimRow && !e[1])) throw Error('Missing segment identifier or claim status.');
        const row={kind:tag,position:idx+1,billed:cents(e[offset]),paid:cents(e[offset+1]),adjusted:0n};
        checks.push(row);
        if (claimRow) { claim=row; line=null; }
        else { line=row; }
      } else if (tag==='CAS') {
        const [group,...triplets]=e;
        if (!line && !claim) throw Error('Place CAS after its CLP or SVC.');
        if (!Object.hasOwn(groups,group) || triplets.length<2 || triplets.length>18) throw Error('Check CAS group and adjustment fields.');
        for (let n=0;n<triplets.length;n+=3) {
          if (n>0 && triplets.slice(n).every(v=>!v)) break;
          const [reason,amount,quantity]=triplets.slice(n,n+3);
          if (!/^\d{1,3}$|^[A-Z]\d{1,2}$/.test(reason)) throw Error('Missing or invalid CAS reason.');
          if (quantity && !/^-?\d+(\.\d+)?$/.test(quantity)) throw Error('Invalid CAS quantity.');
          const value=cents(amount);
          if (line) line.adjusted+=value;
          if (claim) claim.adjusted+=value;
          adjustments.push({group,reason,value,position:idx+1});
        }
      } else if (tag==='LQ' && e[0]==='HE' && /^(?:MA?|N)\d+$/.test(e[1])) {
        remarkCodes.push(e[1]);
      } else {
        throw Error('Use CLP, SVC, CAS and LQ*HE excerpts with * separators.');
      }
    } catch(error) { throw Error('Segment '+(idx+1)+'. '+error.message); }
  }
  if (!checks.length) throw Error('Add a CLP or SVC segment.');
  for (const check of checks) check.delta=check.billed-check.paid-check.adjusted;
  return {checks,adjustments,remarkCodes,balanced:checks.every(row=>row.delta===0n)};
}

