import test from 'node:test';
import assert from 'node:assert/strict';
import {cents,usd,reconcile,lookup,sample} from '../extension/core.mjs';
for (const [text,value] of [['0',0n],['.05',5n],['-.20',-20n],['3.5',350n],['999999999999.99',99999999999999n]]) {
  test('exact cents '+text,()=>assert.equal(cents(text),value));
}
for (const input of ['','1.005','1e3','20,00','NaN']) test('reject amount '+JSON.stringify(input),()=>assert.throws(()=>cents(input)));
test('currency sign and padding',()=>assert.equal(usd(-120006n),'−$1,200.06'));
for (const code of ['PR','CO','PI','OA']) test('group '+code,()=>assert.equal(lookup(code)[0][0],code));
test('group and reason combination',()=>assert.deepEqual(lookup(' co-45 ').map(row=>row[0]),['CO','CARC 45']));
test('recognize CARC prefix',()=>assert.match(lookup('CARC 16')[0][1],/remark/i));
test('RARC notes',()=>assert.match(lookup('rarc n130')[0][1],/plan/i));
test('unknown RARC is explicit',()=>assert.match(lookup('N9999')[0][1],/Outside/));
test('unknown CARC is explicit',()=>assert.match(lookup('999')[0][1],/Outside/));
test('malformed code fails',()=>assert.throws(()=>lookup('CO--19')));
test('sample balances claim and service including PR only once',()=>{
  const r=reconcile(sample);assert.equal(r.balanced,true);assert.deepEqual(r.checks.map(c=>c.adjusted),[6800n,6800n]);assert.deepEqual(r.remarkCodes,['N130']);
});
test('one cent gap flags both levels',()=>assert.deepEqual(reconcile(sample.replace('*50~','*49.99~')).checks.map(r=>r.delta),[1n,1n]));
test('standalone service',()=>assert.equal(reconcile('SVC*HC:001*10*3~CAS*CO*45*7').balanced,true));
test('claim adjustment outside service loop',()=>assert.equal(reconcile('CLP*A*1*22*15~CAS*CO*45*2~SVC*HC:123*20*15~CAS*PR*2*5').balanced,true));
test('claim-only signed reversal',()=>assert.equal(reconcile('CLP*B*22*-20*-15~CAS*CO*45*-5').balanced,true));
test('multi-reason CAS skips quantity',()=>assert.equal(reconcile('CLP*A*1*10*6~CAS*PR*1*1*3*2*3').balanced,true));
test('reset on a new CLP',()=>assert.deepEqual(reconcile('CLP*A*1*2*2~SVC*HC:X*2*2~CLP*B*1*8*6~CAS*CO*45*2').checks.map(c=>c.delta),[0n,0n,0n]));
test('service scoped CAS on successive lines',()=>assert.deepEqual(reconcile('CLP*A*1*20*14~SVC*HC:A*12*10~CAS*CO*45*2~SVC*HC:B*8*4~CAS*PR*2*4').checks.map(c=>c.adjusted),[600n,200n,400n]));
for (const [label,input] of [['orphan CAS','CAS*PR*2*5'],['quantity error','CLP*A*1*9*8~CAS*PR*2*1*bad'],['unknown group','CLP*A*1*9*8~CAS*ZZ*2*1'],['truncated CAS','CLP*A*1*9*8~CAS*CO*45'],['truncated SVC','SVC*HC:X*20'],['envelope','BPR*C*8'],['just remarks','LQ*HE*N130'],['no input','']])
  test(label,()=>assert.throws(()=>reconcile(input)));


test('alphanumeric CARC with group',()=>assert.match(lookup('CO-B7')[1][1],/eligibility/));
