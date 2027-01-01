import { createHash,timingSafeEqual } from 'node:crypto';
import { list,get,put } from '@vercel/blob';
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow','Referrer-Policy':'strict-origin','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'"};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sha=s=>createHash('sha256').update(s).digest();
// Vercel Standard Protection requires team sign-in on this exact branch alias.
// Maintain Standard Protection and keep the public domain out of this allowlist.
const privateHost = 'arshadalilegharigithubio-git-main-arshad-ali-leghari.vercel.app';
const privateOrigin = 'https://' + privateHost;
const plain = 'text/plain; charset=utf-8';

// A second, per-instance backstop behind Vercel's access controls. All views
// share one failure budget. Never log passwords, headers, or network addresses.
const attempts = new Map();
const windowMs = 5 * 60 * 1000;
const maxFailures = 5;

function checkLogin(req, res) {
 const auth = req.headers.authorization;
 const now = Date.now();
 for (const [key, record] of attempts) {
  if (record.until <= now) attempts.delete(key);
 }
 const key = sha(req.headers['x-vercel-forwarded-for'] || 'unknown').toString('hex');
 const record = attempts.get(key);
 if (record && record.failures >= maxFailures) {
  send(res, 429, 'Try again later.', plain, {'Retry-After':String(Math.ceil((record.until-now)/1000))});
  return false;
 }
 if (authenticated(auth, process.env.PORTFOLIO_EVAL_PASSWORD_HASH)) {
  attempts.delete(key);
  return true;
 }
 // Browsers first request the authentication challenge without credentials.
 if (auth) {
  if (record) record.failures++;
  else if (attempts.size < 1024) attempts.set(key, {failures:1, until:now+windowMs});
  else {
   send(res, 429, 'Try again later.', plain, {'Retry-After':'300'});
   return false;
  }
 }
 send(res, 401, 'Authentication required.', plain, {
  'WWW-Authenticate': 'Basic realm="Arshad portfolio evaluation", charset="UTF-8"'
 });
 return false;
}

function authenticated(auth,hash){
 if(!/^[a-f0-9]{64}$/.test(hash||'')||typeof auth!=='string'||!auth.startsWith('Basic '))return false;
 let value;try{value=Buffer.from(auth.slice(6),'base64').toString('utf8')}catch{return false}
 if(!value.startsWith('owner:'))return false;
 return timingSafeEqual(sha(value.slice(6)),Buffer.from(hash,'hex'));
}
function send(res,status,body,type='text/html; charset=utf-8',extra={}){
 res.writeHead(status,{...headers,'Content-Type':type,...extra});res.end(body);
}
function page(view,rows,storage,message=''){
 const inbox=view==='inbox';
 const head=inbox?['Received (UTC)','Reply email','Service','Message']:['Date (UTC)','Event','Source','Page','Count'];
 const body=rows.map(row=>'<tr>'+row.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('');
 return '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Private '+(inbox?'Inbox':'Analytics')+'</title><style>body{font:16px system-ui;margin:0;background:#f4f7f6;color:#123736}main{max-width:1000px;margin:3rem auto;padding:1.5rem;background:white;border-radius:16px;box-shadow:0 12px 50px #12373612}nav a{display:inline-block;margin-right:1rem;color:#1a6158;font-weight:600}.tag{font-size:.8rem;text-transform:uppercase;letter-spacing:.08em;color:#744b00}h1{font-size:2rem}table{width:100%;border-collapse:collapse}th,td{padding:.75rem;border-bottom:1px solid #d7e1df;text-align:left;overflow-wrap:anywhere}button{padding:.8rem 1.1rem;border:0;border-radius:8px;background:#123736;color:white;font-weight:600;cursor:pointer}.scroll{overflow:auto}.notice{padding:12px;background:#eef5f1;border-radius:8px}small{color:#546c69}@media(max-width:600px){main{margin:.5rem;padding:1rem}th,td{min-width:6rem}}</style><main><div class="tag">Private · Evaluation mode</div><h1>'+(inbox?'Project inbox':'Portfolio analytics')+'</h1><nav><a href="/inbox">Inbox</a><a href="/metrics">Analytics</a></nav><p class="notice">This no-cost evaluation uses synthetic test records only. The public contact form and analytics collection remain disabled. No client data is imported or collected.</p><p>'+esc(storage?'Private storage connected.':'Private storage not connected yet.')+'</p>'+(message?'<p class="notice">'+esc(message)+'</p>':'')+'<h2>'+rows.length+' '+(inbox?'test inquiries':'test metric rows')+'</h2><div class="scroll"><table><thead><tr>'+head.map(s=>'<th>'+s+'</th>').join('')+'</tr></thead><tbody>'+body+'</tbody></table></div>'+(rows.length?'':'<p>No test records saved.</p>')+(storage?'<form method="post" action="/'+view+'"><input type="hidden" name="action" value="test"><button type="submit">Run synthetic test</button></form>':'')+'<p><small>Records automatically expire after one day. No paid upgrade is required for this evaluation.</small></p></main></html>';
}
async function readRows(view){
 const prefix=view==='inbox'?'evaluation/inbox/':'evaluation/metrics/';
 const data=await list({prefix,limit:100});
 const rows=[];
 for(const b of data.blobs){
  const f=await get(b.pathname,{access:'private',useCache:false});
  if(!f||f.statusCode!==200)continue;
  const v=JSON.parse(await new Response(f.stream).text());
  if(v.kind!=='synthetic')continue;
  rows.push(view==='inbox'?[v.at,v.email,v.service,v.message]:[v.at,'test_delivery','internal','/',1]);
 }
 return rows.reverse();
}
async function handler(req,res){
 const view = req.query?.view;
 if (process.env.VERCEL_ENV !== 'production' || !['inbox','metrics'].includes(view))
  return send(res, 404, 'Not found', plain);
 if (req.method !== 'GET' && req.method !== 'POST')
  return send(res, 405, 'Method not allowed', plain, {Allow:'GET, POST'});
 // Never accept credentials or forward POST bodies on a public alias.
 // Use a fixed destination with no query string, credentials or return URL.
 if (req.headers.host !== privateHost) {
  if (req.method !== 'GET') return send(res, 403, 'Forbidden', plain);
  return send(res, 303, '', plain, {Location:privateOrigin+'/'+view});
 }
 if (!checkLogin(req, res)) return;
 const storage=!!process.env.BLOB_READ_WRITE_TOKEN;
 if(req.method==='POST'){
  if(!storage||req.headers.origin!==privateOrigin||String(req.headers['content-type']||'').split(';')[0]!=='application/x-www-form-urlencoded')return send(res,403,'Test request not allowed','text/plain');
  // Bound evaluations to one pair per calendar day, with an atomic create-only pathname.
  const at=new Date().toISOString(), key=at.slice(0,10);
  const options={access:'private',contentType:'application/json',addRandomSuffix:false,allowOverwrite:false,ttlDays:1};
  const sample={kind:'synthetic',at,email:'evaluation@example.invalid',service:'CRM integration',message:'Synthetic test inquiry only, not a real client.'};
  try{
   for(const p of ['evaluation/inbox/','evaluation/metrics/']){
    try{await put(p+key+'.json',JSON.stringify(sample),options)}catch(e){if(!/already exists/i.test(e.message)&&e.name!=='BlobPreconditionFailedError')throw e}
   }
   res.writeHead(303,{...headers,Location:'/'+view});return res.end();
  }catch{return send(res,503,page(view,[],true,'Private test storage unavailable. Nothing is shown as delivered.'))}
 }
 try{return send(res,200,page(view,storage?await readRows(view):[],storage))}
 catch{return send(res,503,page(view,[],true,'Storage unavailable. Results are not verified.'))}
}
export {authenticated,page};
export default handler;
