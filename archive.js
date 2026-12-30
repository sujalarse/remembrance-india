const media={
Ind2:['India Gate from Rajpath','Benison','by-sa/3.0','India_Gate_from_Rajpath.jpg'],
nwm0:['Amar Chakra, New Delhi','Ministry of Defence, India','GODL-India','Amar_Chakra,_National_War_Memorial,_New_Delhi_(cropped).jpg'],
Kar0:['Kargil War Memorial, Dras','Reflectionsbyprajakta','by-sa/4.0','Kargilwarmemorialdarss3.jpg'],
Vik3:['Dras and the Tololing range','Narender9','by-sa/3.0','Drass_and_Tololing_Range.jpg'],
Ind0:['All India War Memorial','Quintin Soloviev','by/4.0','India_Gate_(All_India_War_Memorial).jpg'],
nwm3:['Abdul Hamid at Param Yodha Sthal','Krishna Chaitanya Velaga','by-sa/4.0','CQHM_Abdul_Hamid_statue_at_Param_Yodha_Sthal_Delhi.jpg'],
nwm5:['Somnath Sharma at Param Yodha Sthal','Krishna Chaitanya Velaga','by-sa/4.0','Major_Somnath_Sharma_statue_at_Param_Yodha_Sthal_Delhi.jpg']}
const $=q=>document.querySelector(q),main=$('main'),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const pages=['Home','Profiles','Memorials','Stories','Gallery','Search']
const photo=id=>{const [name,by,license,file]=media[id]
return `<figure><img src="${id}.webp" alt="${name}"><figcaption>${name} · <a href="https://commons.wikimedia.org/wiki/File:${file}">${by}</a> · <a href="${license.startsWith('G')?'https://data.gov.in/government-open-data-license-india':'https://creativecommons.org/licenses/'+license+'/'}">${license.startsWith('G')?license:'CC '+license.toUpperCase()}</a> · resized</figcaption></figure>`}
let records=[],login=null
const card=r=>`<a class="card" href="#read/${r.id}"><img loading="lazy" src="${r.image}.webp" alt="${media[r.image][0]}"><div class="pad"><small>${esc(r.rank||r.type)} · ${esc(r.year)}</small><h3>${esc(r.title)}</h3><p>${esc(r.unit||r.place||r.war)}</p></div></a>`
const grid=list=>'<div class="grid">'+list.map(card).join('')+'</div>'
function detail(r){
if(!r)return '<section>Record unavailable. <a href="#Search">Search again</a></section>'
const fields={rank:'Rank',unit:'Regiment / unit',state:'State or territory',born:'Born',died:'Date of sacrifice',war:'Conflict',place:'Memorial location'}
return `<section class="article"><a href="#${r.type}">← ${r.type}</a><p><small>${esc(r.year)} · Source checked</small></p><h1>${esc(r.title)}</h1><dl>${Object.entries(fields).filter(([k])=>r[k]).map(([k,label])=>'<dt>'+label+'</dt><dd>'+esc(r[k])+'</dd>').join('')}</dl><p class="story">${esc(r.body)}</p><a href="${esc(r.source)}" rel="noreferrer">Read the historical source ↗</a>${photo(r.image)}<h3>Related records</h3>${grid(records.filter(x=>x!==r&&((r.war&&r.war===x.war)||x.place===r.title+', New Delhi'||x.title+', New Delhi'===r.place)).slice(0,3))}</section>`
}
function browse(page,q){
const list=records.filter(r=>page==='Search'||r.type===page)
const filters={state:'states',war:'conflicts',year:'years',unit:'regiments'}
main.innerHTML=`<section><small>Indian military history</small><h2>${page==='Search'?'Search the archive':page}</h2><form class="filters"><input name="q" aria-label="Search records" placeholder="Name, place or keyword" value="${esc(q)}">${Object.entries(filters).map(([key,label])=>'<select aria-label="'+label+'" name="'+key+'"><option value="">All '+label+'</option>'+[...new Set(list.map(x=>x[key]).filter(Boolean))].sort().map(v=>'<option>'+esc(v)+'</option>').join('')+'</select>').join('')}<button type="button">Clear</button></form><p role="status"></p><div id="results"></div></section>`
const f=$('.filters')
function update(){
let {q,...values}=Object.fromEntries(new FormData(f))
let hits=list.filter(r=>Object.entries(values).every(([k,v])=>!v||r[k]===v)&&q.trim().toLowerCase().split(/\s+/).every(word=>[r.title,r.rank,r.unit,r.place,r.year,r.state,r.war,r.body].join(' ').toLowerCase().includes(word)))
$('[role=status]').textContent=hits.length?hits.length+' matching record'+(hits.length===1?'':'s'):'No matches. Try clearing a filter.'
$('#results').innerHTML=grid(hits)
}
f.oninput=update;f.onsubmit=e=>e.preventDefault();$('.filters button').onclick=()=>{f.reset();f.elements.q.value='';update()};update()
}
function render(){
const [p,id]=location.hash.slice(1).split('/'),page=p||'Home'
if(page!=='Admin')login=null
$('nav').innerHTML=pages.map(n=>'<a class="'+(page===n?'active':'')+'" href="#'+n+'">'+n+'</a>').join('')
document.title=page+' · Remembrance'
if(page==='Home'){
main.innerHTML=`<div class="hero"><small>India &nbsp; / &nbsp; Digital memorial archive</small><h1>Remembering those<br>who served.</h1><p>Explore the lives of fallen soldiers, the battles they fought and the places that preserve their names.</p><form class="search"><input aria-label="Search archive" placeholder="Search by name, regiment or place"><button>Search →</button></form></div><section><small>Places of remembrance</small><div class="row"><h2>War memorials</h2><a href="#Memorials">View directory →</a></div>${grid(records.filter(r=>r.type==='Memorials').slice(0,3))}</section><section><h2>Service profiles</h2>${grid(records.filter(r=>r.type==='Profiles'))}</section>`
$('.search').onsubmit=e=>{e.preventDefault();location.hash='Search/'+encodeURIComponent($('.search input').value)}
}else if(page==='Gallery')main.innerHTML='<section><h2>Photographic archive</h2><p>Select a photograph for the full image and attribution.</p><div class="grid">'+Object.entries(media).map(([key,[title]])=>'<a class="card" href="#photo/'+key+'"><img src="'+key+'.webp" alt=""><div class="pad">'+title+'</div></a>').join('')+'</div><h2>Documents</h2><a href="https://cdnbbsr.s3waas.gov.in/s37cc234202e98d2722580858573fd0817/uploads/2025/07/202507151970395123.pdf#page=83">Major Sharma · government service biography (PDF, page 83)</a></section>'
else if(page==='photo'&&Object.hasOwn(media,id))main.innerHTML='<section class="article"><a href="#Gallery">← Gallery</a>'+photo(id)+grid(records.filter(r=>r.image===id))+'</section>'
else if(page==='read')main.innerHTML=detail(records.find(r=>r.id===id))
else if(page==='Guide')main.innerHTML='<section class="article"><h2>Using the archive</h2><p>Search by surname, regiment or place. Combine filters to narrow the list. A profile year marks the date of sacrifice. For memorials the year refers to the event commemorated or the opening year. State refers to origin for a soldier and location for a site.</p><p>Each entry links to its source. This student project is independent of the armed forces. Photographs may show associated places. The home image is India Gate from Rajpath by Benison, cropped for display.</p>'+photo('Ind2')+'</section>'
else if(page==='Admin')editor()
else {let q='';try{q=decodeURIComponent(id||'')}catch{}browse(pages.includes(page)?page:'Search',q)}
scrollTo(0,0)
}
fetch('records.json').then(r=>r.json()).then(rows=>{records=rows.filter(r=>r.verified);window.onhashchange=render;render()}).catch(()=>main.textContent='Archive unavailable. Start the web server and reload.')
