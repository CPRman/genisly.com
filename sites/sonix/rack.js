(()=>{
const $=s=>document.querySelector(s),box=$('#box'),rack=$('#rack'),motion=!matchMedia('(prefers-reduced-motion: reduce)').matches
const songs='After Midnight|Copper Sky|Meridian|Vinyl Rain|Beneath the Pier|Last Ferry|Cobalt Avenue|Summer Circuit|Slow Signal|Homeward|Neon Orchard|Pine and Glass|Coast Highway|First Snow|Spin Cycle|City of Bridges|Deep Blue|Soft Landing|Signal Fire|Sunrise Drive|Meteor Garden|Tidal Pool|Velvet Sound|Amber Lane|Glass Harbor|Blue Hour|Past the Sound|Silver Lake|Echo Trail|Daybreak'.split('|')
let list=songs,page=0,busy=false,now=songs[0],picks=[],playing=true,initial=true,time=0
let tour=null
const tourBar=$('#tourBar'),tourStart=$('#tourStart'),tourEnd=$('#tourEnd')
const pages=()=>Math.max(1,Math.ceil(list.length/10))
const large=$('#largeKeys'),grid=$('#bigSongs'),query=$('#keySearch input')
large.open=matchMedia('(max-width:690px)').matches
for(let i=0;i<10;i++){
 const key=document.createElement('button')
 key.onclick=()=>{if(!busy)rack.querySelectorAll('.song')[i].click()}
 grid.append(key)
}
function syncKeys(){
 for(let i=0;i<10;i++){
 const key=grid.children[i],name=list[page*10+i],code=(i<5?'A':'B')+(1+i%5)
 const label=name||'—'
 if(key.dataset.name!==label){key.innerHTML='<i>'+code+'</i><span>'+label+'</span>';key.dataset.name=label}
 key.disabled=!name||busy
 key.classList.toggle('current',!!name&&name===now)
 key.classList.toggle('picked',picks.includes(name))
 key.setAttribute('aria-label',code+' '+label+(name===now?' current':'')+(picks.includes(name)?' queued':''))
 }
 $('#bigPlay').textContent=playing?'Pause':'Play'
 $('#bigRandom').disabled=!list.length
}
function bank(n,side){
 let b=document.createElement('div');b.className='bank'+(side?' right':'')
 for(let i=0;i<5;i++){
 let name=list[n*10+side*5+i],btn=document.createElement('button')
 btn.className='song';btn.disabled=!name;btn.dataset.name=name||''
 btn.innerHTML='<span>'+(name||'—')+'</span><i>'+('AB'[side])+(i+1)+'</i>'
 btn.onclick=()=>{if(busy)return;if(initial||!now)select(name);else{picks.push(name);update()}}
 b.append(btn)
 }return b
}
function update(){paint();syncKeys()
 $('#screen').innerHTML=(now||'Choose a record')+' · '+Math.floor(time/60)+':'+String(time%60).padStart(2,'0')+'<br><span>Idle</span><br>Disconnected<br><span>Idle</span>'
 $('#count').textContent=list.length?page+1+' / '+pages():'No matches'
 $('#queue').innerHTML='UP NEXT · '+picks.length+(picks.length===1?' PICK<br>':' PICKS<br>')+ (picks.length?picks.slice(0,3).join('<br>'):'Select A1 – B5')
 $('#status').textContent=(list.length?'Rack '+(page+1)+' of '+pages():'No matches')+' · '+(now?(playing?'':'Paused · ')+now:'Stopped')+(picks.length?' · Next up '+picks[0]:'')
 $('#play').textContent=playing?'PAUSE':'PLAY';box.classList.toggle('idle',!playing)
 rack.querySelectorAll('.song').forEach(b=>{b.classList.toggle('active',!!now&&b.dataset.name===now);b.classList.toggle('queued',picks.includes(b.dataset.name))})
}
function draw(){rack.replaceChildren(bank(page,0),bank(page,1));update()}
let queuedTurn=0,activeTurn=null
function flip(dir){
 if(pages()===1)return
 if(busy){if(!tour&&pendingQuery===null)queuedTurn=dir;return}
 page=(page+dir+pages())%pages()
 if(!motion)return draw()
 busy=true
 const f=dir>0,side=+f,leaf=document.createElement('div')
 leaf.className='leaf'+(f?' forward':'');leaf.inert=true
 const front=rack.children[side],back=bank(page,1-side)
 front.replaceWith(bank(page,side));back.classList.add('back')
 leaf.append(front,back);rack.append(leaf);update()
 const angles=[0,-0.0857,-0.2801,-0.6892,-1.4138,-2.5467,-4.171,-6.3574,-9.1629,-12.6292,-16.7818,-21.6292,-27.1629,-33.3574,-40.171,-47.5467,-55.4138,-63.6892,-72.2801,-81.0857,-90.0,-98.9143,-107.7199,-116.3108,-124.5862,-132.4533,-139.829,-146.6426,-152.8371,-158.3708,-163.2182,-167.3708,-170.8371,-173.6426,-175.829,-177.4533,-178.5862,-179.3108,-179.7199,-179.9143,-180.0,-179.1402,-179.1485,-179.6322,-179.8934,-179.6911,-179.753,-179.9262,-179.9365,-179.8963,-179.9325,-180]
 let a=leaf.animate(angles.map((deg,i)=>({transform:'rotateY('+(dir*deg)+'deg)',offset:(i<=40?i*15:600+(i-40)*16)/776})),{duration:tour?.slow ? 3104 : 776,fill:'forwards'})
 activeTurn=a
 function settle(){
 if(activeTurn!==a)return
 activeTurn=null
 const next=queuedTurn
 queuedTurn=0
 busy=false;if(pendingQuery!==null){const term=pendingQuery;pendingQuery=null;filterSongs(term)}else {draw();if(next)flip(next)}
 }
 a.finished.then(settle,settle)
}
function select(name){
 if(!name)return
 initial=false;now=name;playing=true;time=0;update()
 if(motion){
 $('.groove').animate([{translate:'0 -140%'},{translate:'0 -140%',offset:.33},{translate:'0 0',offset:.8},{translate:'0 -8%'},{translate:'0 0'}],680)
 $('.arm').animate([{rotate:'0deg'},{rotate:'19deg',offset:.23},{rotate:'19deg',offset:.55},{rotate:'0deg'}],1300)
 }}
function skip(dir){if(dir===1&&(picks.length||!now))return select(picks.shift()||list[0]||songs[0]);select(songs[(songs.indexOf(now)+dir+songs.length)%songs.length])}
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>flip(+b.dataset.go))
document.querySelectorAll('[data-skip]').forEach(b=>b.onclick=()=>skip(+b.dataset.skip))
$('#stop').onclick=()=>{playing=false;now=null;time=0;update()}
$('#play').onclick=()=>{if(!now)return select(picks.shift()||list[0]||songs[0]);playing=!playing;update()}
$('#rand').onclick=()=>select(list[Math.floor(Math.random()*list.length)])
$('#clear').onclick=()=>{picks=[];update()}
$('#bigPlay').onclick=()=>$('#play').click()
$('#bigRandom').onclick=()=>$('#rand').click()
let pendingQuery=null
function filterSongs(term){
 query.value=$('.line input').value=term
 if(busy){queuedTurn=0;pendingQuery=term;return}
 list=songs.filter(s=>s.toLowerCase().includes(term.trim().toLowerCase()))
 page=0;draw()
}
for(const form of [$('.line'),$('#keySearch')]){
 form.onsubmit=e=>{e.preventDefault();filterSongs(form.querySelector('input').value)}
 form.onreset=()=>filterSongs('')
 form.querySelector('input').onsearch=e=>{if(!e.target.value)filterSongs('')}
}
$('#zoom').onclick=e=>{let fig=$('#inside'),on=fig.classList.toggle('zoom');e.target.textContent=on?'Fit':'Enlarge';fig.scrollLeft=(fig.scrollWidth-fig.clientWidth)/2}
for(let i=0;i<40;i++){let b=document.createElement('div');b.className='bubble';b.style[i%2?'left':'right']=(2+(i%5)*.8)+'%';b.style.animationDelay=-i*.73+'s';box.append(b)}
function clock(){
 $('.pilot progress').value=time
 const label=$('#elapsed')
 if(label)label.textContent=now?Math.floor(time/60)+':'+String(time%60).padStart(2,'0')+' / 3:48':'–:––'
}
 function paint(){
 $('#playing').textContent=now?'♫  '+now:'Stopped'
 $('#tracks').replaceChildren()
 $('#toggle').textContent=playing?'Pause':'Play'
 clock()
 const upcoming=picks.length?picks:Array.from({length:4},(_,i)=>songs[((now?songs.indexOf(now)+1:Math.max(0,songs.indexOf(list[0])))+i)%songs.length])
 const following=$('#following')
 if(following)following.textContent=(!now?'Play · ':'Next · ')+(picks[0]||(!now?list[0]:null)||upcoming[0])
 $('#queueLabel').textContent=picks.length?'Your picks':'Next in the sample library'
 upcoming.forEach((song,index)=>{
 if(!song.toLowerCase().includes($('#find').value.toLowerCase()))return
 let row=document.createElement('div');row.className='track';row.innerHTML='<i></i>'+song+'<button>'+(index?'Play next':'Up next')+'</button>'
 let btn=row.querySelector('button');btn.disabled=!index;btn.onclick=()=>{
 let from=row.getBoundingClientRect().top;picks=upcoming.slice();picks.splice(index,1);picks.unshift(song);update()
 let el=$('#tracks').firstChild
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches)el.animate([{transform:'translateY('+(from-el.getBoundingClientRect().top)+'px)'},{transform:'none'}],360)
 };$('#tracks').append(row)
 })
 if(!$('#tracks').children.length)$('#tracks').textContent='No upcoming titles match.'
 }
 $('#find').oninput=paint
 $('#toggle').onclick=()=>$('#play').click()
 $('#next').onclick=()=>skip(1)
 $('#drive').onclick=e=>{let on=$('.pilot').classList.toggle('drive');$('#mode').textContent=(on?'Android Auto':'Android')+' · Interactive illustration';e.target.textContent=on?'Back to phone':'Switch to Android Auto'}

const demoAreas=['#inside','#inside + .demoBar','#largeKeys','#phoneDemo']
const freeze=$('#freezeTour')
function resumeTour(){
 if(!tour||!tour.frozen)return
 tour.delay+=performance.now()-tour.pauseTime
 for(const anim of tour.frozen)if(anim.playState==='paused')anim.play()
 tour.frozen=null
 freeze.textContent='Pause tour'
}
freeze.onclick=()=>{
 if(!tour)return
 if(tour.frozen)return resumeTour()
 tour.pauseTime=performance.now()
 tour.frozen=box.getAnimations({subtree:true}).filter(a=>a.playState==='running')
 for(const a of tour.frozen)a.pause()
 freeze.textContent='Resume tour'
}
function endTour(){
 if(!tour)return
 resumeTour();clearInterval(tour.timer)
 if(activeTurn){activeTurn.cancel();activeTurn=null;busy=false;queuedTurn=0}
 const state=tour
 tour=null
 ;({list,page,now,picks,playing,initial,time}=state)
 query.value=state.bigQuery;$('.line input').value=state.smallQuery
 demoAreas.forEach(id=>$(id).inert=false)
 $('#inside').classList.toggle('zoom',state.zoom)
 $('#inside').scrollLeft=state.scroll
 tourBar.hidden=true;tourStart.disabled=false
 draw()
 if(document.activeElement===freeze||document.activeElement===tourEnd||document.activeElement===document.body)$('#inside').focus({preventScroll:true})
}
tourEnd.onclick=endTour
document.addEventListener('keydown',e=>{if(e.key==='Escape')endTour()})
document.addEventListener('visibilitychange',()=>{if(document.hidden)endTour()})
tourStart.onclick=()=>beginTour(false)
const slowButton=$('#slowTurn')
if(slowButton)slowButton.onclick=()=>beginTour(true)
function beginTour(slow){
 if(tour||busy)return
 const fig=$('#inside')
 tour={slow,delay:0,list,page,now,picks,playing,initial,time,zoom:fig.classList.contains('zoom'),scroll:fig.scrollLeft,bigQuery:query.value,smallQuery:$('.line input').value}
 fig.classList.toggle('zoom',false);fig.scrollLeft=0
 demoAreas.forEach(id=>$(id).inert=true)
 tourBar.hidden=false;tourStart.disabled=true
 query.value=$('.line input').value=''
 list=songs;page=0;picks=[];draw();select(songs[2])
 freeze.focus({preventScroll:true});tourBar.scrollIntoView({block:'start'})
 const duration=slow?9:16
 $('#tourTime').max=duration
 const steps=slow?[
 [0,'A3 · Meridian'],
 [.8,'Rack 1 → 2 · Quarter speed',()=>flip(1)],
 [4.8,'Rack 2 → 1 · Quarter speed',()=>flip(-1)]
 ]:[
 [0,'A3 · Meridian drops onto the turntable'],
 [2,'Flip forward to rack two',()=>flip(1)],
 [3.3,'Queue B2 · Deep Blue',()=>{picks.push(songs[16]);update()}],
 [5,'Browse the third rack',()=>flip(1)],
 [6.4,'Queue A4 · Amber Lane',()=>{picks.push(songs[23]);update()}],
 [8,'Flip back to rack two',()=>flip(-1)],
 [9.4,'Now playing · Deep Blue',()=>skip(1)],
 [11.8,'Return to rack one',()=>flip(-1)],
 [13.3,'Next pick · Amber Lane',()=>skip(1)]
 ]
 const began=performance.now()
 function advance(){
 if(tour.frozen)return
 const elapsed=(performance.now()-began-tour.delay)/1000
 $('#tourTime').value=Math.min(duration,elapsed)
 if(elapsed>=duration)return endTour()
 if(!busy&&steps.length&&elapsed>=steps[0][0]){
 const [,caption,action]=steps.shift()
 $('#tourText').textContent=caption
 if(action)action()
 }
 }
 advance();tour.timer=setInterval(advance,80)
}
let start
rack.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true})
rack.addEventListener('touchend',e=>{
 if(!start||$('#inside').classList.contains('zoom'))return
 const point=e.changedTouches[0],dx=point.clientX-start.clientX,dy=point.clientY-start.clientY
 start=null
 if(Math.abs(dx)>38&&Math.abs(dx)>2*Math.abs(dy)){e.preventDefault();flip(dx<0?1:-1)}
},{passive:false})
$('#inside').addEventListener('keydown',e=>{
 if(e.target.tagName==='INPUT'||e.altKey||e.metaKey||e.ctrlKey)return
 if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();if(e.repeat&&busy)return;flip(e.key==='ArrowRight'?1:-1);$('#inside').focus({preventScroll:true})}
})
draw();if(motion)setTimeout(()=>{if(!tour&&initial&&playing&&time<3&&!picks.length){select(now);initial=true}},1650)
setInterval(()=>{if(playing&&!tour?.frozen){time++;clock();if(time>=228)skip(1);else $('#screen').firstChild.textContent=now+' · '+Math.floor(time/60)+':'+String(time%60).padStart(2,'0')}},1000)
})()
