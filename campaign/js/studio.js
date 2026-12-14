(() => {
"use strict";
const {drawStack,drawIcon}=FlameBurger;
const {groups,ingredients,emptyCounts,palettes,stickers,describe,nameFor,drawCard,drawSticker,loadArt,samples}=FlameCard;
const $=id=>document.getElementById(id);
const steps=["build","decorate","complete","wall"];
const panes=[$("builder"),$("editor"),$("complete"),$("board")];
const progress=[...document.querySelectorAll(".progress li")];
const counts={...emptyCounts};
const burger=$("burger"),proof=$("proof"),finished=$("finished"),detail=$("detail");
const stack=burger.getContext("2d");
const buttons={};
const png = canvas=>new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error("png")),"image/png"));
const fontReady = document.fonts.load('700 36px "Campaign Pretendard"',"나의 버거").catch(()=>[]);
const artReady=async()=>Promise.all([loadArt(),fontReady]);
const reduceMotion=matchMedia("(prefers-reduced-motion: reduce)");
const stock=new Map(samples.map(s=>[s.id,s]));
let color="red",sticker="none",sauceSkipped=false,step="build",ready=false;
let busy=false,posting=null,detailCard=null,customName=false;
let sequence=0,pageCursor=null,pinned=null;

function control(label,handler){
  const el=document.createElement("button");
  el.type="button";el.setAttribute("aria-label",label);el.addEventListener("click",handler);
  return el;
}
function canvas(w,h){
  const el=document.createElement("canvas");
  el.width=w;el.height=h;el.setAttribute("aria-hidden","true");
  return el;
}
function recipe(){
  return {name:$("title").value.trim()||nameFor(counts),color,sticker,counts:{...counts}};
}
function setProof(){
  const r=recipe();
  $("count").textContent=$("title").value.length+" / 18";
  $("title").placeholder=nameFor(counts);
  if(ready && pendingKind()===3){
    drawCard(proof,r);
    proof.setAttribute("aria-label",r.name+" 포토카드, "+describe(counts));
  }
}
function forgetPost(){
  if(!busy){posting=null;$("pin").disabled=false}
}
// The user can revisit a category without losing later selections.
let kind=0;
const selected=i=>groups[i].keys.find(key=>counts[key]>0);
function pendingKind(){
  if(!selected(0))return 0;
  if(!selected(1))return 1;
  if(!selected(2)&&!sauceSkipped)return 2;
  return 3;
}
const kinds=groups.map(({label},i)=>{
  const option=control(label,()=>{
    if(i>pendingKind())return;
    kind=i;paintStack();
  });
  option.setAttribute("aria-controls","ingredients");
  const word=document.createElement("span");
  word.textContent=label;
  const choice=document.createElement("small");
  option.append(word,choice);
  $("kinds").append(option);
  return {option,choice};
});
function paintStack(){
  const pending=pendingKind();
  const start=pending===0;
  kind=Math.min(kind,pending);
  kinds.forEach(({option,choice},i)=>{
    const key=selected(i),group=groups[i];
    const total=group.keys.reduce((sum,k)=>sum+counts[k],0);
    const summary=i===3?(total?total+"개":""):
      key?ingredients[key]+(counts[key]>1?" ×2":""):i===2&&sauceSkipped?"소스 없이":"";
    choice.textContent=summary;
    option.disabled=i>pending;
    option.setAttribute("aria-pressed",String(i===kind));
    option.setAttribute("aria-label",group.label+(summary?", "+summary:""));
  });
  const tray=$("ingredients");
  tray.dataset.kind=String(kind);
  tray.setAttribute("aria-label",groups[kind].label+" 선택");
  for(const [key,{add,minus,amount,wrap,group}] of Object.entries(buttons)){
    wrap.hidden=group!==kind;
    if(wrap.hidden)continue;
    const value=counts[key];
    const max=group===0?1:2;
    add.setAttribute("aria-pressed",String(!!value));
    const action=value===max?(group===0?" 선택됨":" 한 개 줄이기"):value?" 한 개 더 추가":" 선택";
    add.setAttribute("aria-label",ingredients[key]+action+(value&&group!==0?", 현재 "+value+"개":""));
    minus.hidden=!value||(group===1&&value===1&&pending===3)||(group===0&&pending>1);
    amount.textContent=group===0?"✓":String(value);
  }
  skip.hidden=kind!==2;
  skip.setAttribute("aria-pressed",String(sauceSkipped));
  $("workspace").classList.toggle("empty",start);
  drawStack(stack,counts);
  burger.setAttribute("aria-label",start?"재료 선택 전":"현재 버거, "+describe(counts));
  const instructions=[
    start?"먼저 번을 골라 주세요.":"다른 번으로 바꿀 수 있어요.",
    selected(1)?"패티는 최대 두 장까지 쌓을 수 있어요.":"번 위에 올릴 패티를 골라 주세요.",
    "원하는 소스를 고르거나 소스 없이 만들어 보세요.",
    "토핑은 종류별로 최대 2개까지 추가할 수 있어요."
  ];
  $("directions").textContent=instructions[kind];
  $("next").disabled=pending!==3;
}
function choose(group,key,delta){
  if(busy||group>pendingKind())return;
  const before=pendingKind();
  if(key==="none"){
    for(const k of groups[2].keys)counts[k]=0;
    sauceSkipped=true;
  }else{
    const value=counts[key];
    if(group===0&&value&&delta>0)return;
    if(group!==3){
      for(const other of groups[group].keys)if(other!==key)counts[other]=0;
    }
    counts[key]=delta<0||value===2?Math.max(0,value-1):value+1;
    if(group===2)sauceSkipped=!counts[key];
  }
  const advance=group===before&&pendingKind()>before;
  if(advance)kind=pendingKind();
  forgetPost();
  paintStack();
  if(advance)kinds[kind].option.focus({preventScroll:true});
  if(!reduceMotion.matches && selected(0)){
    burger.getAnimations().forEach(a=>a.cancel());
    burger.animate([{transform:"translateY(-7px)"},{transform:"translateY(2px)",offset:.66},{transform:"none"}],{duration:230,easing:"ease-out"});
  }
}
for(const [group,{keys}] of groups.entries()){
  for(const key of keys){
    const name=ingredients[key],wrap=document.createElement("div");
    wrap.className="ingredient";
    const add=control(name+" 선택",()=>choose(group,key,1));
    add.className="pick";
    const icon=canvas(216,134);
    drawIcon(icon.getContext("2d"),key);
    const amount=document.createElement("output");
    amount.setAttribute("aria-hidden","true");
    add.append(icon,name,amount);
    const minus=control(name+" 한 개 빼기",()=>{choose(group,key,-1);if(minus.hidden)add.focus({preventScroll:true})});
    minus.className="minus";minus.textContent="−";
    wrap.append(add,minus);
    $("ingredients").append(wrap);
    buttons[key]={add,minus,amount,group,wrap};
  }
}
const skip=control("소스 없이 만들기",()=>choose(2,"none",1));
skip.className="pick no-sauce";
const skipIcon=canvas(216,134),ctxSkip=skipIcon.getContext("2d");
ctxSkip.beginPath();ctxSkip.arc(108,67,38,0,Math.PI*2);
ctxSkip.moveTo(81,40);ctxSkip.lineTo(135,94);
ctxSkip.lineWidth=7;ctxSkip.strokeStyle="#975736";ctxSkip.stroke();
skip.append(skipIcon,"소스 없이");
$("ingredients").append(skip);
for(const [key,value] of Object.entries(palettes)){
  const btn=control(value.name+" 카드",()=>{color=key;updateChoices()});
  const swatch=document.createElement("i");
  swatch.style.setProperty("--color",value.ink);
  btn.dataset.color=key;
  btn.append(swatch,value.name);
  $("colors").append(btn);
}
for(const [key,label] of Object.entries(stickers)){
  const btn=control(label+" 스티커",()=>{sticker=key;updateChoices()});
  btn.title=label;btn.dataset.sticker=key;
  if(key==="none")btn.textContent="없음";
  else{
    const icon=canvas(100,100);
    drawSticker(icon.getContext("2d"),key,50,50,79);
    btn.append(icon);
  }
  $("stickers").append(btn);
}
function updateChoices(){
  for(const btn of $("colors").children)btn.setAttribute("aria-pressed",String(btn.dataset.color===color));
  for(const btn of $("stickers").children)btn.setAttribute("aria-pressed",String(btn.dataset.sticker===sticker));
  forgetPost();setProof();
}
$("title").addEventListener("input",()=>{customName=Boolean($("title").value.trim());forgetPost();setProof()});
$("title").addEventListener("focus",()=>{if(!customName)$("title").select()});
function reset(){
  Object.assign(counts,emptyCounts);kind=0;color="red";sticker="none";sauceSkipped=false;customName=false;
  $("title").value="";posting=null;pinned=null;$("pin").disabled=false;updateChoices();
}
function go(target,replace=false){
  if(busy)return;
  const locationPart="#"+target;
  if(location.hash!==locationPart||location.search){
    history[replace?"replaceState":"pushState"](null,"",locationPart);
  }
  display(target);
}
function display(target,initial=false){
  if(detail.open)detail.close();
  if(!steps.includes(target)||(target!=="wall"&&target!=="build"&&(pendingKind()!==3||!ready))){
    target="build";history.replaceState(null,"","#build");
  }
  if(target==="build"&&posting?.posted)reset();
  step=target;
  const index=steps.indexOf(step);
  progress.forEach((el,i)=>{
    if(i===index)el.setAttribute("aria-current","step");else el.removeAttribute("aria-current");
    el.classList.toggle("past",i<index);
    panes[i].hidden=i!==index;
  });
  $("make-link").removeAttribute("aria-current");
  $("wall-link").removeAttribute("aria-current");
  $(target==="wall"?"wall-link":"make-link").setAttribute("aria-current","page");
  $("notice").textContent="";
  if(step==="build")paintStack();
  if(step==="decorate"){
    if(!customName)$("title").value=nameFor(counts);
    setProof();
  }
  if(step==="complete"){
    setProof();
    const ctx=finished.getContext("2d");
    ctx.clearRect(0,0,finished.width,finished.height);
    ctx.drawImage(proof,0,0);
    finished.setAttribute("aria-label",recipe().name+" 완성 카드");
    $("result").textContent=posting?.posted?"게시판에 저장한 카드예요.":FlameBoard.shared
      ?"게시판에 올리면 다른 사람도 카드 이름과 재료 조합을 볼 수 있어요."
      :"이 브라우저에 저장한 뒤 카드 링크를 공유할 수 있어요.";
    $("pin").textContent=posting?.posted?"게시판으로 이동":FlameBoard.shared?"게시판에 공유하기":"게시판에 저장하기";
    $("pin").disabled=busy;
  }
  if(step==="wall"){
    loadWall();
    const linkId=FlameBoard.currentLink();
    if(linkId)openLink(linkId);
  }
  if(!initial)panes[index].querySelector("h1").focus({preventScroll:true});
  window.scrollTo(0,0);
}
for(const el of document.querySelectorAll('header a'))el.onclick=event=>{
  if(!event.metaKey&&!event.ctrlKey&&!event.shiftKey){event.preventDefault();go(el.hash.slice(1))}
};
function route(){
  return FlameBoard.currentLink()?"wall":location.hash.slice(1)||"build";
}
window.addEventListener("popstate",()=>display(route()));
$("next").onclick=async()=>{
  if(pendingKind()!==3||busy)return;
  $("next").disabled=true;
  try{
    await artReady();ready=true;
    if(step==="build"&&pendingKind()===3)go("decorate");
  }catch{$("notice").textContent="카드 이미지를 불러오지 못했어요. 다시 눌러 주세요."}
  finally{if(step==="build")paintStack()}
};
$("back").onclick=()=>go("build");
$("finish").onclick=()=>go("complete");
$("edit").onclick=()=>go("decorate");
$("download").onclick=async()=>{
  try{
    const url=URL.createObjectURL(await png(finished));
    const a=Object.assign(document.createElement("a"),{href:url,download:recipe().name+".png"});
    a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
  }catch{$("result").textContent="저장하지 못했어요. 다시 시도해 주세요."}
};

function lock(value){
  busy=value;
  $("pin").disabled=value;$("edit").disabled=value;
  document.querySelector("header").inert=value;
}

$("pin").onclick=async()=>{
  if(busy)return;
  if(posting?.posted){go("wall");return}
  lock(true);
  $("result").textContent="카드를 저장하고 있어요.";
  try{
    const draft=posting??={id:FlameBoard.newId(),recipe:recipe()};
    pinned=await FlameBoard.save(draft.id,draft.recipe);
    draft.posted=true;
    lock(false);go("wall");
  }catch{
    $("result").textContent=FlameBoard.shared
      ?"카드를 올리지 못했어요. 연결을 확인하고 다시 눌러 주세요."
      :"브라우저에 저장할 수 없어요. PNG로 저장하거나 브라우저의 저장 설정을 확인해 주세요.";
  }finally{lock(false)}
};

function cardTile(card){
  const tile=control(card.name+" 카드 열기",()=>openCard(card));
  tile.className="tile";
  tile.dataset.id=card.id;
  const miniature=canvas(384,576);
  drawCard(miniature,card);
  tile.append(miniature);
  return tile;
}
async function loadWall(append=false){
  const version=++sequence;
  const deck=$("cards"),note=$("wall-status");
  const cursor=append?pageCursor:null;
  $("more").disabled=true;
  note.textContent="카드를 불러오는 중이에요.";
  if(!append){
    deck.replaceChildren();$("more").hidden=true;
    try{
      await artReady();ready=true;
      if(sequence!==version||step!=="wall")return;
      if(pinned)deck.append(cardTile(pinned));
      deck.append(...samples.map(cardTile));
    }catch{
      note.textContent="카드 이미지를 불러오지 못했어요. 새로고침을 눌러 주세요.";
      return;
    }
  }
  try{
    const data=await FlameBoard.list(cursor);
    if(sequence!==version||step!=="wall")return;
    pageCursor=data.cursor;
    const seen=new Set([...deck.children].map(el=>el.dataset.id));
    const anchor=[...deck.children].find(el=>el.dataset.id.startsWith("sample-"))||null;
    for(const card of data.cards){
      if(!seen.has(card.id)){
        deck.insertBefore(cardTile(card),anchor);
        seen.add(card.id);
      }
    }
    $("more").hidden=!pageCursor;
    note.textContent=FlameBoard.shared
      ?(pinned?"내 카드가 게시판에 올라갔어요. 카드를 열어 링크를 공유할 수 있어요.":"")
      :(pinned?"이 브라우저에 카드를 저장했어요. 카드를 열어 링크를 공유할 수 있어요.":"예시 카드와 이 브라우저에 저장한 카드가 보여요.");
  }catch{
    if(sequence===version)note.textContent="저장한 카드를 불러오지 못했어요. 새로고침을 눌러 주세요.";
  }finally{
    if(sequence===version)$("more").disabled=false;
  }
}
async function openLink(id){
  try{
    const card=stock.get(id)??FlameBoard.fromToken(id);
    await artReady();
    if(step==="wall"&&FlameBoard.currentLink()===id)openCard(card);
  }catch{
    if(step==="wall"&&FlameBoard.currentLink()===id)$("notice").textContent="공유 링크가 올바르지 않아요. 링크 전체를 확인해 주세요.";
  }
}
function openCard(card){
  detailCard=card;
  const c=canvas(720,1080);
  drawCard(c,card);
  const path=c.toDataURL("image/png");
  $("detail-title").textContent=card.name;
  $("detail-image").src=path;$("detail-image").alt=card.name+" 포토카드";
  $("save-pinned").href=path;
  $("save-pinned").download=card.name+".png";
  $("detail-recipe").textContent=describe(card.counts);
  $("share-status").textContent="";
  $("share-url").hidden=true;
  if(!detail.open)detail.showModal();
}
$("refresh").onclick=()=>loadWall();
$("more").onclick=()=>loadWall(true);
$("close").onclick=()=>detail.close();
detail.addEventListener("close",()=>{
  if(step==="wall"&&!detail.open&&FlameBoard.currentLink())history.replaceState(null,"","#wall");
});
$("share").onclick=async()=>{
  if(location.protocol==="file:"){
    $("share-status").textContent="링크 공유는 웹에서 열 때 사용할 수 있어요. 지금은 PNG로 저장해 주세요.";
    return;
  }
  const url=FlameBoard.shareURL(detailCard);
  try{
    if(navigator.share)await navigator.share({title:detailCard.name,url});
    else{
      await navigator.clipboard.writeText(url);
      $("share-status").textContent="카드 링크를 복사했어요.";
    }
  }catch(error){
    if(error.name==="AbortError")return;
    const input=$("share-url");
    input.value=url;input.hidden=false;input.select();
    $("share-status").textContent="이 링크를 복사해 공유하세요.";
  }
};
reset();
display(route(),true);
artReady().then(()=>{ready=true}).catch(()=>{});

})();
