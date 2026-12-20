'use strict';
// A259782. Run with Node.js >= 16: node A259782-verify.cjs
// All arrays of polynomial coefficients are in increasing order of degree.
// No dependencies or external input. Arithmetic in F_3 uses 0,1,2.

const assert = require('node:assert/strict');
const D = 24566, M = 2*D;

// Before row i, bit j means column i-9+j has already been filled.
// Columns <= 0 are blocked. Each mask contains nine occupied columns.
function rowMoments() {
  const size = 1 << 18, start = (1 << 9)-1;
  const masks = [], id = new Int32Array(size).fill(-1);
  for (let m=0; m<size; ++m) {
    let k=0;
    for (let b=m; b; b &= b-1) ++k;
    if (k===9) { id[m]=masks.length; masks.push(m); }
  }
  assert.equal(masks.length,48620);
  assert.equal(id[start],0);
  // If the oldest column is free, use it now. Otherwise, the number
  // of choices is 9 or 10 according as the diagonal is free or occupied.
  const groups = [[],[],[]];
  for (const m of masks) {
    const g = (m & 1) === 0 ? 0 : (m & (1<<9)) ? 2 : 1;
    const list = groups[g];
    list.push(id[m]);
    const before = list.length;
    for (let j=0; j<=18; ++j) {
      if (j===9 || (m & (1<<j))) continue;
      const z = m | (1<<j);
      if ((z & 1)===0) continue;
      const dest = id[z>>1];
      assert(dest>=0);
      list.push(dest);
    }
    assert.equal(list.length-before,[1,9,10][g]);
  }
  const [one,nine,ten] = groups.map(x=>Uint16Array.from(x));
  let v = new Uint8Array(masks.length), w = new Uint8Array(masks.length);
  v[0]=1;
  const s = new Uint8Array(M);
  // v[m] counts completions from m to start in exactly t rows.
  for (let t=0; t<M; ++t) {
    s[t]=v[0];
    if (t===M-1) break;
    for (let i=0; i<one.length; i+=2) w[one[i]]=v[one[i+1]];
    for (let i=0; i<nine.length; i+=10) {
      w[nine[i]]=(v[nine[i+1]]+v[nine[i+2]]+v[nine[i+3]]+
                  v[nine[i+4]]+v[nine[i+5]]+v[nine[i+6]]+
                  v[nine[i+7]]+v[nine[i+8]]+v[nine[i+9]])%3;
    }
    for (let i=0; i<ten.length; i+=11) {
      w[ten[i]]=(v[ten[i+1]]+v[ten[i+2]]+v[ten[i+3]]+v[ten[i+4]]+
                 v[ten[i+5]]+v[ten[i+6]]+v[ten[i+7]]+v[ten[i+8]]+
                 v[ten[i+9]]+v[ten[i+10]])%3;
    }
    const tmp=v; v=w; w=tmp;
  }
  console.log('Rows with 1,9,10 choices:',one.length/2,nine.length/10,ten.length/11);
  return s;
}

function degree(f,k=f.length-1) {
  while (k>=0 && f[k]===0) --k;
  return k;
}

// R0=x^M, R1=S. Keep just the two current Euclidean remainders.
// In F_3 each nonzero scalar is its own inverse.
function verify(s) {
  assert.equal(s.length,M);
  let a=new Uint8Array(M+1), b=new Uint8Array(M+1);
  a[M]=1; b.set(s);
  let da=M, db=degree(b), divisions=0;
  while (db>=D) {
    while (da>=db) {
      const h=da-db, c=(a[da]*b[db])%3;
      for (let j=0; j<=db; ++j) a[j+h]=(a[j+h]+(3-c)*b[j])%3;
      assert.equal(a[da],0);
      da=degree(a,da-1);
    }
    [a,b]=[b,a]; [da,db]=[db,da];
    ++divisions;
  }
  console.log({divisions,previousDegree:da,degree:db,constant:b[0],previousLeading:a[da],leading:b[db]});
  assert.equal(da,D);
  assert(db<D);
  assert.notEqual(b[0],0);
  console.log('PASS: H_1 is nonsingular over F_3.');
}

const s=rowMoments();
console.log('First 24:',s.slice(0,24).join(''));
console.log('Last 24:',s.slice(-24).join(''));
console.log('Frequencies:',[0,1,2].map(k=>s.filter(x=>x===k).length));
verify(s);
