const FlameCard = (() => {
"use strict";
const groups = [
  {label:"번", keys:["bun","brioche","black"]},
  {label:"패티", keys:["patty","chicken","ebi"]},
  {label:"소스", keys:["sauce","ketchup","mayo","bbq","mustard"]},
  {label:"토핑", keys:["cheese","lettuce","tomato","pickle","onion","bacon","shrimp","mushroom","egg","jalapeno"]}
];
const ingredients = {
  bun:"참깨 번", brioche:"브리오슈 번", black:"블랙 번",
  patty:"직화 비프", chicken:"크리스피 치킨", ebi:"새우 패티",
  sauce:"그릴 소스", ketchup:"케첩", mayo:"마요네즈", bbq:"바비큐", mustard:"머스터드",
  cheese:"체더치즈", lettuce:"양상추", tomato:"토마토", pickle:"피클", onion:"양파",
  bacon:"베이컨", shrimp:"구운 새우", mushroom:"양송이", egg:"달걀 프라이", jalapeno:"할라피뇨"
};
const emptyCounts = Object.fromEntries(Object.keys(ingredients).map(key=>[key,0]));
const palettes = {
  red: {name:"레드", ink:"#c21912"}, orange: {name:"오렌지",ink:"#ff7f00"}, brown:{name:"브라운",ink:"#562212"}
};
const stickers = {none:"없음",crown:"왕관",heart:"하트",fire:"불꽃"};
function describe(counts) {
  return Object.entries(ingredients).filter(([key])=>counts[key])
    .map(([key,label])=>label+(counts[key]>1?" ×"+counts[key]:"")).join(" · ") || "번";
}
// Keep the three print recipes aligned with the original photographs.
const recipes = [
  ["shrimp-bacon","패티 · 베이컨 · 새우 · 소스","red",{bun:0,brioche:1,bacon:1,shrimp:1,sauce:1}],
  ["greens","채소 듬뿍","orange",{bun:0,brioche:1,lettuce:2,tomato:1,onion:1,pickle:1}],
  ["classic","번 · 패티 · 번","brown",{}],
  ["double","더블 체더","red",{patty:2,cheese:2,sauce:1}],
  ["tomato","토마토 두 장","orange",{tomato:2,lettuce:1,cheese:1}],
  ["bacon","바삭한 베이컨","brown",{bacon:2,cheese:1,sauce:1}],
  ["ocean","새우 한가득","orange",{patty:0,shrimp:2,sauce:1,lettuce:1}],
  ["pickle","피클 두 배","red",{pickle:2,cheese:1,lettuce:1,tomato:1}],
  ["grill","직화 더블","brown",{patty:2,lettuce:1,bacon:1,sauce:1}],
  ["garden","가든 버거","orange",{lettuce:2,cheese:1,tomato:2}],
  ["twin","새우와 체더","red",{shrimp:1,cheese:1,pickle:1}],
  ["smoke","스모키 그릴","brown",{patty:2,cheese:1,bacon:1,tomato:1}]
];
const samples = recipes.map(([id,name,color,counts],i)=>({
  id:"sample-"+id,name,color,counts:{...emptyCounts,bun:1,patty:1,...counts},sample:true,
  sticker:["none","none","none","crown","heart","none","none","none","fire","none","none","none"][i],
  original:i<3
}));
function matchRecipe(c){
  return samples.find(r=>Object.keys(ingredients).every(key=>c[key]===r.counts[key]));
}
function nameFor(c) {
  const sample=matchRecipe(c);
  if (sample) return sample.name;
  if (c.chicken) return c.chicken===2?"더블 치킨 버거":c.bbq?"바비큐 치킨 버거":c.cheese?"치킨 치즈 버거":"크리스피 치킨 버거";
  if (c.ebi) return c.ebi===2||c.shrimp?"더블 새우 버거":c.mayo?"새우 마요 버거":"바삭한 새우 버거";
  if (c.shrimp) return c.bacon?"새우 베이컨 버거":"직화 새우 버거";
  if (c.patty===2) return "더블 패티 버거";
  if (c.bacon) return c.cheese?"베이컨 치즈 버거":"베이컨 버거";
  if (c.lettuce===2) return "채소 듬뿍";
  if (c.mushroom) return "머쉬룸 버거";
  if (c.jalapeno) return "할라피뇨 버거";
  if (c.egg) return "에그 버거";
  if (c.cheese) return "직화 치즈 버거";
  if (c.black) return "블랙 비프 버거";
  if (c.bbq) return "바비큐 버거";
  return "나의 직화 버거";
}
const sheets = {};
let loading;
function loadArt() {
  if (!loading) loading=Promise.all(["red","orange","brown","layers","extras"].map(async key=>{
    const img = new Image();
    img.src = FlameArt[key];
    await img.decode();
    sheets[key]=img;
  })).catch(error=>{loading=null;throw error});
  return loading;
}
// Atlas positions followed by the displayed width, height and exposed height in card units.
const food={
  bottom: [523,218,490,93,456,83,62],
  patty:  [8,409,498,121,478,105,78],
  sauce:  [518,1103,499,121,474,93,32],
  cheese: [519,426,498,119,482,91,33],
  bacon:  [519,866,497,108,513,84,46],
  shrimp: [8,1073,498,127,486,111,73],
  tomato: [520,660,497,97,475,77,47],
  pickle: [12,888,493,78,458,62,33],
  lettuce:[8,635,498,137,535,115,60],
  sesame: [12,137,492,175,462,169,144],
  plain:  [9,1306,497,180,464,172,144],
  black:  [12,130,492,180,466,170,145,1],
  heel:   [517,214,497,98,456,84,62,1],
  chicken:[9,393,498,142,495,130,81,1],
  ebi:    [520,401,494,134,482,116,85,1],
  onion:  [9,631,497,128,468,75,37,1],
  egg:    [515,621,503,138,505,110,46,1],
  mushroom:[9,852,497,120,486,98,46,1],
  jalapeno:[516,860,500,111,466,84,44,1],
  ketchup:[10,1100,498,125,474,92,33,1],
  mayo:   [516,1100,500,127,474,91,32,1],
  bbq:    [10,1332,498,129,474,91,32,1],
  mustard:[516,1333,500,130,474,92,33,1]
};
const stackOrder = [...groups[1].keys,...groups[2].keys,"cheese","bacon","shrimp","mushroom","egg","tomato","onion","pickle","jalapeno","lettuce"];
function photo(ctx,c) {
  // Stack the actual selected layers from bottom to top, keeping enough room for the title and name.
  const top = c.black?"black":c.brioche?"plain":"sesame";
  const parts = [c.black?"heel":"bottom"];
  for (const key of stackOrder) for(let j=0;j<c[key];j++) parts.push(key);
  parts.push(top);
  const overlap = {patty:5,chicken:18,ebi:11,bacon:17,lettuce:30,shrimp:14,pickle:12,tomato:12,
    cheese:10,egg:15,mushroom:15,onion:8,jalapeno:12};
  const capInset=overlap[parts.at(-2)]??7;
  const depth=parts.reduce((n,key)=>n+food[key][6],0) - capInset;
  const scale=Math.min(1,Math.pow(378/depth,.63));
  const compress=Math.min(1,378/(scale*depth));
  ctx.save();
  ctx.translate(300,493+depth*scale*compress/2);
  ctx.scale(scale,scale*compress);
  ctx.save();
  ctx.scale(1,.062);
  const shade=ctx.createRadialGradient(0,0,10,0,0,268);
  shade.addColorStop(0,"#4519008a");shade.addColorStop(.72,"#49160042");shade.addColorStop(1,"#45190000");
  ctx.fillStyle=shade;ctx.fillRect(-270,-270,540,540);
  ctx.restore();
  let y=0,prev;
  for(const key of parts){
    const [x0,y0,w,h,width,height,advance,extra]=food[key];
    ctx.save();
    ctx.translate(0,key===top ? y+capInset : y);
    if(key===prev)ctx.scale(-.98,1);
    if(prev){ctx.shadowBlur=9;ctx.shadowOffsetY=5;ctx.shadowColor="rgba(52,12,0,.46)"}
    ctx.drawImage(extra?sheets.extras:sheets.layers,x0,y0,w,h,-width/2,prev?-advance:-height,width,height);
    ctx.restore();
    y-=advance;prev=key;
  }
  ctx.restore();
}
function drawSticker(ctx,shape,x,y,width) {
  if(!shape || shape==="none")return;
  ctx.save();ctx.translate(x,y);ctx.scale(width/100,width/100);ctx.rotate(.18);
  const paths = {
    crown:"M -43 -20 L -21 -3 L 0 -32 L 21 -3 L 43 -20 L 33 27 L -33 27 Z",
    heart:"M 0 40 C -16 25 -47 9 -43 -15 C -39 -39 -12 -39 0 -19 C 15 -40 43 -39 44 -13 Q 47 10 0 40Z",
    fire:"M 7 -47 C 23 -28 25 -22 22 -12 Q 36 -13 34 -26 C 57 12 33 43 0 43 C -31 43 -48 16 -39 -14 Q -33 3 -25 -2 C -31 -30 2 -28 7 -47 Z"
  };
  const path=new Path2D(paths[shape]);
  ctx.lineJoin="round";ctx.strokeStyle="white";ctx.lineWidth=13;ctx.shadowColor="#69240940";ctx.shadowBlur=6;ctx.shadowOffsetY=3;ctx.stroke(path);
  ctx.shadowColor="transparent";ctx.strokeStyle="#9d2209";ctx.lineWidth=4;
  ctx.fillStyle=shape==="crown"?"#ffb618":"#ef2d0d";ctx.fill(path);ctx.stroke(path);
  if(shape==="fire"){
    ctx.fillStyle="#ffb316";ctx.fill(new Path2D("M4 -15 Q -26 5 -18 20 C -8 40 24 36 20 5 L 10 9 Z"));
  }
  if(shape==="crown"){
    ctx.fillStyle="#b6260a";ctx.fillRect(-29,11,58,4);
    for(const [cx,cy] of [[-43,-20],[0,-32],[43,-20]]) {ctx.beginPath();ctx.arc(cx,cy,5,0,7);ctx.fill()}
  }
  ctx.restore();
}
// Reuse the original print artwork for all three designs, including the flame borders, type and logo.
function drawCard(canvas,r) {
  const ctx=canvas.getContext("2d");
  const frame=sheets[r.color];
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.save();
  ctx.scale(canvas.width/720,canvas.height/1080);
  ctx.beginPath();ctx.roundRect(0,0,720,1080,54);ctx.clip();
  ctx.fillStyle="white";ctx.fillRect(0,0,720,1080);
  ctx.scale(720/574,1080/861);ctx.translate(-13,-13);
  ctx.drawImage(frame,0,0,600,888);
  if(!r.original){
    ctx.fillStyle="white";
    ctx.fillRect(17,302,566,402);
    const original=matchRecipe(r.counts);
    if(original?.original){
      ctx.save();
      ctx.beginPath();ctx.rect(17,302,566,402);ctx.clip();
      ctx.drawImage(sheets[original.color],0,0,600,888);
      ctx.restore();
    }else photo(ctx,r.counts);
    const red=r.color==="red";
    ctx.fillStyle=red?"#e20b09":"#fff";if(red)ctx.fillRect(136,722,347,44);
    ctx.save();
    ctx.beginPath();ctx.roundRect(red?125:145,716,red?354:310,54,26);ctx.clip();
    ctx.fillRect(120,712,360,62);
    ctx.fillStyle=red?"#ffffff":r.color==="orange"?"#b11407":"#4d1909";
    ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.font='900 37px "Campaign Pretendard",sans-serif';
    const name=r.name||nameFor(r.counts);
    if(ctx.measureText(name).width>310)ctx.font='800 29px "Campaign Pretendard",sans-serif';
    ctx.fillText(name,300,744,316);
    ctx.restore();
  }
  drawSticker(ctx,r.sticker,511,151,83);
  ctx.restore();
}

return {groups,ingredients,emptyCounts,palettes,stickers,describe,nameFor,drawCard,drawSticker,loadArt,samples};
})();
