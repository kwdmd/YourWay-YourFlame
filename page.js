const all=s=>Array.from(document.querySelectorAll(s)),one=s=>document.querySelector(s)
// Use ordinary src/srcset even if the script is blocked. The thumbnail is a
// background, never a second full-size request or a layer hiding the image.
function revealPhoto(photo, animate) {
 if (!photo.naturalWidth) return
 photo.removeAttribute('data-preview')
 photo.style.removeProperty('--preview')
 if (!animate) return
 const box=photo.getBoundingClientRect()
 if (box.bottom>0 && box.top<innerHeight) {
  photo.classList.add('resolving')
  photo.addEventListener('animationend',()=>photo.classList.remove('resolving'),{once:true})
 }
}
for (const photo of all('img[data-preview]')) {
 if (photo.complete) revealPhoto(photo,false)
 else photo.addEventListener('load',()=>revealPhoto(photo,true),{once:true})
}

function preparePoster(video) {
 if (!video.dataset.still) return
 video.poster=video.dataset.still
 delete video.dataset.still
}
// Look ahead by about two screens on a normal connection. Keep the browser's
// native lazy policy when the user has enabled data saving.
const saveData=navigator.connection?.saveData
const lookAhead=saveData ? 450 : Math.min(2400, Math.max(1400,innerHeight*2))
const upcoming=new IntersectionObserver((entries,observer)=>{
 for (const entry of entries) {
  if (!entry.isIntersecting) continue
  const item=entry.target
  observer.unobserve(item)
  if (item.tagName==='VIDEO') preparePoster(item)
  else if (item.classList.contains('screens')) {
   preparePoster(item.querySelector('.is-active video'))
  } else if (!item.complete) {
   item.loading='eager'
  }
 }
},{rootMargin:'450px 0px '+lookAhead+'px 0px'})
if (!saveData) all('img[loading="lazy"]').forEach(image=>upcoming.observe(image))
all('video[data-still]:not(.screens video),.screens').forEach(item=>upcoming.observe(item))
const chapters=all('[data-part]'),links=all('nav a'),topLink=one('#up')
let active=-1
function track(){
 let idx=chapters.findLastIndex(el=>el.getBoundingClientRect().top<innerHeight*.34)
 if(active!==idx){
  active=idx
  links.forEach((l,i)=>{if(idx>=0&&i===(idx<2?0:idx<6?1:2))l.setAttribute('aria-current','location');else l.removeAttribute('aria-current')})
 }
 topLink.classList.toggle('show',scrollY>innerHeight*.8)
 one('#progress').style.transform='scaleX('+Math.max(0,Math.min(1,scrollY/(document.documentElement.scrollHeight-innerHeight)))+')'
}
addEventListener('scroll',track,{passive:true});addEventListener('resize',track);addEventListener('load',track);track()
const posterRow=one('.posters'),posters=all('[data-poster]')
const descriptions=["붉은 선글라스와 새우 버거를 나란히 담았습니다. 옷을 고를 때처럼 주문할 때도 취향이 드러납니다.","‘STACK IT’과 ‘YOUR WAY’를 두 줄로 쌓았습니다. 문구를 따라 내려간 시선이 버거의 층으로 이어집니다.","서로 다른 버거를 든 세 친구를 한 프레임에 담아 각자의 취향과 함께 먹는 즐거움을 연결했습니다."]
function displayPoster(i){
 if(posters[i].getAttribute('aria-pressed')==='true')return
 posters.forEach((btn,j)=>btn.setAttribute('aria-pressed',String(i===j)))
 one('#poster-info').textContent=descriptions[i]
}
posters.forEach((btn,i)=>btn.addEventListener('click',()=>{
 displayPoster(i)
 if(posterRow.scrollWidth>posterRow.clientWidth){
  const left=posterRow.scrollLeft+btn.getBoundingClientRect().left-posterRow.getBoundingClientRect().left
  posterRow.scrollTo({left,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 }
}))
// A horizontal swipe should select the same poster as tapping the image.
let posterTimer
posterRow.addEventListener('scroll',()=>{
 clearTimeout(posterTimer)
 posterTimer=setTimeout(()=>{
  if(posterRow.scrollWidth<=posterRow.clientWidth)return
  const row=posterRow.getBoundingClientRect()
  const widths=posters.map(p=>{const r=p.getBoundingClientRect();return Math.min(row.right,r.right)-Math.max(row.left,r.left)})
  displayPoster(widths.indexOf(Math.max(...widths)))
 },110)
},{passive:true})
const videos=all('video:not(.screens video)'),playing=new Set()
function playVisible(video){
 preparePoster(video)
 video.muted=true
 if(!video.hasAttribute('src')){
  const small=video.dataset.smallSrc
  video.src=small && (saveData || video.clientWidth<=220) ? small : video.dataset.src
 }
 if(video.paused) video.play().catch(()=>{})
}
function sync(el){
 if(playing.has(el)&&!document.hidden) playVisible(el)
 else el.pause()
}
const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.intersectionRatio>=.12)playing.add(e.target);else playing.delete(e.target);sync(e.target)}),{threshold:[0,.12]})
videos.forEach(v=>io.observe(v));document.addEventListener('visibilitychange',()=>videos.forEach(sync))

// Each device keeps its own position. Load only the visible demo.
const screenGroup=one('.screens'),deviceButtons=all('.device-switch button')
const deviceViews=all('.screens .device-view'),demos=deviceViews.map(view=>view.querySelector('video'))
let deviceIndex=matchMedia('(max-width:760px)').matches?1:0
function updateDemo(){
 const rect=screenGroup.getBoundingClientRect()
 const visible=Math.min(innerHeight,rect.bottom)-Math.max(0,rect.top)
 const video=demos[deviceIndex]
 if(document.hidden||!rect.height||visible<Math.min(rect.height,innerHeight)*.12){
  video.pause()
  return
 }
 playVisible(video)
}
function selectDevice(index){
 deviceIndex=index
 deviceViews.forEach((view,i)=>{
  const selected=i===index
  if(!selected)demos[i].pause()
  deviceButtons[i].setAttribute('aria-pressed',String(selected))
  view.classList.toggle('is-active',selected)
  view.setAttribute('aria-hidden',String(!selected))
 })
 updateDemo()
}
deviceButtons.forEach((button,i)=>button.addEventListener('click',()=>selectDevice(i)))
selectDevice(deviceIndex)
const demoObserver=new IntersectionObserver(updateDemo,{threshold:[0,.12,.5]})
demoObserver.observe(screenGroup)
document.addEventListener('visibilitychange',updateDemo)

// The long exhibition page can change height as the title and body fonts load.
if(location.hash==='#web-demo'||location.hash==='#web'){
 const target=one(location.hash)
 document.documentElement.style.scrollBehavior='auto'
 let moved=false
 const cancel=()=>{moved=true}
 for(const event of ['wheel','touchstart','keydown'])addEventListener(event,cancel,{passive:true,once:true})
 addEventListener('load',async()=>{
  await document.fonts.ready
  if(!moved&&target.matches(':target'))target.scrollIntoView({behavior:'instant'})
  document.documentElement.style.removeProperty('scroll-behavior')
 },{once:true})
}
