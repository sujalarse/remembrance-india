// Only the GitHub API receives the in-memory credential.
const repo='sujalarse/remembrance-india'
async function api(path,token,body){
const res=await fetch('https://api.github.com/repos/'+repo+path,{method:body?'PUT':'GET',redirect:'error',cache:'no-store',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:body&&JSON.stringify(body)})
if(!res.ok)throw Error(res.status===409?'Another change was made. Sign in again to refresh.':'GitHub declined this request. Check repository access and Contents permission.')
return res.json()
}
function editor(){
main.innerHTML='<section class="article"><h2>Archive administration</h2><form id="auth"><p>For repository editors only. Use a short-lived GitHub token restricted to '+repo+' with Contents read and write. The token goes directly to GitHub and stays in memory until you leave this page.</p><label>GitHub token<input required type="password" autocomplete="off"></label><button>Sign in</button></form><p role="alert"></p></section>'
$('#auth').onsubmit=async e=>{
e.preventDefault()
const token=$('#auth input').value
$('#auth input').value=''
try{
const info=await api('',token)
if(!info.permissions?.push)throw Error('Editor access required.')
const file=await api('/contents/records.json',token)
if(location.hash!=='#Admin')return
login={token,sha:file.sha,rows:JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(file.content),c=>c.charCodeAt(0))))}
dashboard()
}catch(err){if($('[role=alert]'))$('[role=alert]').textContent=err.message}
}
}
function dashboard(msg=''){
const rows=login.rows
main.innerHTML=`<section class="article"><div class="row"><h2>Records</h2><button id="exit">Sign out</button></div><p>${rows.filter(r=>r.type==='Profiles'&&r.verified).length} verified profiles · ${rows.length} records · ${Object.keys(media).length} photographs</p><p role="status">${msg}</p><button id="add">Add record</button>${rows.map((r,i)=>'<p><button data-i="'+i+'">Edit</button> '+esc(r.title)+'</p>').join('')}</section>`
$('#exit').onclick=()=>{login=null;editor()}
$('#add').onclick=()=>edit(-1)
document.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>edit(Number(b.dataset.i)))
}
function edit(index){
const r=login.rows[index]||{}
const options=(key,list)=>'<label>'+key+'<select name="'+key+'">'+list.map(v=>'<option '+(r[key]===v?'selected':'')+'>'+v+'</option>').join('')+'</select></label>'
const fields={title:'Name or title',state:'State',year:'Year',war:'Conflict',unit:'Regiment',rank:'Rank',born:'Birth date',died:'Sacrifice date',place:'Memorial location',source:'Public source URL'}
main.innerHTML=`<section class="article"><h2>Review record</h2><form id="entry">${options('type',pages.slice(1,4))}${Object.entries(fields).map(([key,label])=>'<label>'+label+'<input maxlength="500" name="'+key+'" value="'+esc(r[key]||'')+'" '+(['title','state','year','source'].includes(key)?'required ':'')+(['born','died'].includes(key)?'type="date"':key==='year'?'pattern="[0-9]{4}"':key==='source'?'type="url" pattern="https://.+"':'')+'></label>').join('')}<label>Narrative<textarea required minlength="40" maxlength="8000" name="body">${esc(r.body||'')}</textarea></label>${options('image',Object.keys(media))}<div id="preview"></div><label><input required type="checkbox"> I verified the public source, dates and image and approve publication.</label><button>Publish</button> <button type="button" id="cancel">Cancel</button></form><p role="alert"></p></section>`
const f=$('#entry')
$('#cancel').onclick=()=>dashboard()
f.elements.image.onchange=()=>$('#preview').innerHTML=photo(f.elements.image.value)
f.elements.image.onchange()
f.onsubmit=async e=>{
e.preventDefault()
const row=Object.fromEntries([...new FormData(f)].map(([k,v])=>[k,v.trim()]))
const err=$('[role=alert]')
if(!row.title||!row.state||row.body.length<40||new URL(row.source).protocol!=='https:')return err.textContent='Complete the required fields.'
if(row.type==='Profiles'&&(!row.rank||!row.war||!row.unit||!row.born||!row.died||row.born>=row.died||!row.died.startsWith(row.year)))return err.textContent='Check rank, conflict, unit and dates. Year must match the sacrifice date.'
if(row.type==='Memorials'&&!row.place)return err.textContent='Include a memorial location.'
row.id=r.id||crypto.randomUUID();row.verified=true
const session=login,rows=session.rows.slice()
rows[index<0?rows.length:index]=row
const content=btoa(Array.from(new TextEncoder().encode(JSON.stringify(rows,null,2)),n=>String.fromCharCode(n)).join(''))
f.querySelector('button').disabled=true
try{
const result=await api('/contents/records.json',session.token,{message:'Review archive record '+row.id,content,sha:session.sha})
if(login!==session)return
login.sha=result.content.sha;records=login.rows=rows
dashboard('Published to GitHub. The public rebuild can take several minutes.')
}catch(error){err.textContent=error.message;f.querySelector('button').disabled=false}
}
}
