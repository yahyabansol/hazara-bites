const $ = selector => document.querySelector(selector)
const {items,areas,threshold}=catalog
const money=n=>'Rs '+n.toLocaleString('en-US')
const escapeHTML=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const heart='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 21 3 12C-3 4 7 0 12 6 17 0 27 4 21 12Z"/></svg>'
$('.heart').innerHTML=heart
const dialog=$('dialog')
const categories=['All dishes',...new Set(items.map(i=>i.category))]
let category=0,saved=false,area=0,timer
const bag=new Map(),faves=new Set()
try{
 const data=JSON.parse(localStorage.getItem('hazara-preview')||'{}')
 for(const i of items){
  if(data.faves?.includes(i.slug))faves.add(i.slug)
  const n=data.bag?.[i.slug]
  if(Number.isInteger(n)&&n>0&&n<=99)bag.set(i.slug,n)
 }
 if(Number.isInteger(data.area)&&areas[data.area])area=data.area
}catch{}
function persist(){
 try{localStorage.setItem('hazara-preview',JSON.stringify({area,bag:Object.fromEntries(bag),faves:[...faves]}))}catch{}
}
function totals(){
 let sum=0,count=0
 for(const i of items){
  const n=bag.get(i.slug)||0
  count+=n
  sum+=n*i.price
 }
 const fee=sum&&sum<threshold?areas[area].fee:0
 return {sum,count,fee,total:sum+fee}
}
function controls(i){
 const n=bag.get(i.slug),name=escapeHTML(i.name)
 return n?'<div class="qty"><button data-minus="'+i.slug+'" aria-label="Remove one '+name+'">−</button><output>'+n+'</output><button data-plus="'+i.slug+'" aria-label="Add one '+name+'" '+(n===99?'disabled':'')+'>+</button></div>':'<button class="add" data-plus="'+i.slug+'" aria-label="Add '+name+'">Add +</button>'
}
function notice(message){
 clearTimeout(timer)
 $('#notice').textContent=message
 timer=setTimeout(()=>$('#notice').textContent='',1700)
}
function render(){
 const q=$('#query').value.toLowerCase().trim()
 const list=items.filter(i=>(!category||i.category===categories[category])&&(!saved||faves.has(i.slug))&&[i.name,i.category,i.description,i.veg?'vegetarian':'',['','mild','medium','hot'][i.heat]].join(' ').toLowerCase().includes(q))
 $('#results').textContent=list.length+(list.length===1?' dish':' dishes')
 $('#saved').setAttribute('aria-pressed',saved)
 $('#tabs').querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',j===category))
 $('#grid').innerHTML=list.map(i=>{
  const t=i.tile%9
  const name=escapeHTML(i.name)
  return `<article>
   <div class="photo" style="background-image:url(/food${Math.floor(i.tile/9)}.webp);--col:${t%3};--row:${Math.floor(t/3)}"></div>
   <button class="fav" data-save="${i.slug}" aria-label="Save ${name}" aria-pressed="${faves.has(i.slug)}">${heart}</button>
   <h3>${name}</h3><p>${escapeHTML(i.description)}</p>
   <div class="row"><span class="price">${money(i.price)}</span>${controls(i)}</div></article>`
 }).join('')||'<div id="empty"><h3>'+(saved&&!faves.size?'Tap a heart to save a dish.':'No dishes match these filters.')+'</h3><button data-clear>Show all dishes</button></div>'
 const {count,sum}=totals()
 $('#count').textContent=count
 $('#area span').textContent=areas[area].name
 $('#float').hidden=!count
 $('#float').innerHTML='<span>View bag · '+count+'</span><span>'+money(sum)+' →</span>'
 if(dialog.open)fillBag()
}
function fillBag(){
 const {count,sum,fee,total}=totals()
 $('#heading').textContent=count?'My bag':'Plan your meal'
 $('#panel').innerHTML=`<p>Menu preview only. Orders are paused while prices and availability are confirmed.</p>
 ${items.filter(i=>bag.has(i.slug)).map(i=>'<div class="line row"><strong>'+escapeHTML(i.name)+'<small>'+money(i.price*bag.get(i.slug))+'</small></strong>'+controls(i)+'</div>').join('')}
 <label>Delivery area<select id="zone">${areas.map((a,j)=>'<option value="'+j+'" '+(j===area?'selected':'')+'>'+escapeHTML(a.name)+' · '+money(a.fee)+'</option>').join('')}</select></label>
 ${count?`<div class="row">Subtotal <b>${money(sum)}</b></div><div class="row">Delivery <b>${fee?money(fee):'Free'}</b></div>
 <div class="line row"><strong>Estimated total</strong><b>${money(total)}</b></div>`:'<p>Your bag is empty. Add a dish to see your estimate.</p>'}
 <p>Free delivery on sample orders of ${money(threshold)} or more.</p>
 <button class="solid" data-browse>Back to menu</button>`
}
function openBag(){fillBag();dialog.showModal()}
$('#area').onclick=()=>{openBag();$('#zone').focus()}
$('#float').onclick=$('#bag').onclick=openBag
$('#close').onclick=()=>dialog.close()
$('#tabs').innerHTML=categories.map((c,j)=>'<button data-cat="'+j+'">'+escapeHTML(c)+'</button>').join('')
$('#query').oninput=render
$('#saved').onclick=()=>{saved=!saved;render()}
$('#panel').onchange=e=>{if(e.target.id==='zone'){area=+e.target.value;persist();render();$('#zone').focus()}}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b)return
 const d=b.dataset
 if('browse' in d){dialog.close();location.hash='menu';return}
 if('clear' in d){category=0;saved=false;$('#query').value='';render();$('#query').focus();return}
 if('cat' in d){category=+d.cat;render();return}
 const slug=d.plus||d.minus||d.save
 if(!slug)return
 const scope=dialog.open?$('#panel'):$('#grid')
 if(d.save){
  if(faves.has(slug)){faves.delete(slug);notice('Removed from saved')}
  else{faves.add(slug);notice('Saved for later')}
 }else{
  const n=Math.min(99,(bag.get(slug)||0)+(d.plus?1:-1))
  if(n>0)bag.set(slug,n)
  else bag.delete(slug)
 }
 persist();render()
 const key=d.save?'save':d.minus?'minus':'plus'
 const target=scope.querySelector('[data-'+key+'="'+slug+'"]:enabled')||scope.querySelector('[data-plus="'+slug+'"],[data-minus="'+slug+'"]')||$(dialog.open?'#close':'#saved')
 target.focus({preventScroll:true})
})
render()
