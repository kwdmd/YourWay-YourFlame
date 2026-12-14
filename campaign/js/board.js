"use strict";
// Shared hosting is explicitly enabled by the Pages Function when R2 is bound.
// A static host never requests a server API. Store just the recipe and redraw it.
const FlameBoard = (({groups, ingredients, palettes, stickers}) => {
  const shared = document.documentElement.dataset.wall === "shared";
  const base = new URL("./", location.href);
  const endpoint = new URL("api/cards", base);
  const key = "your-flame:v1:" + base.pathname;
  const pageSize = 12;
  const order = ["bun","brioche","black","patty","chicken","ebi","sauce","ketchup",
    "mayo","bbq","mustard","cheese","lettuce","tomato","pickle","onion","bacon",
    "shrimp","mushroom","egg","jalapeno"];
  const isId = id => typeof id === "string" && /^\d{13}-[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(id);
  function newId() {
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    bytes[6]=(bytes[6]&15)|64;
    bytes[8]=(bytes[8]&63)|128;
    const hex=Array.from(bytes,b=>b.toString(16).padStart(2,"0")).join("");
    const uuid=[hex.slice(0,8),hex.slice(8,12),hex.slice(12,16),hex.slice(16,20),hex.slice(20)].join("-");
    return String(9999999999999-Date.now()).padStart(13,"0")+"-"+uuid;
  }
  function normalize({name,color,sticker,counts}) {
    const invalid = () => {throw Error("invalid recipe")};
    if (typeof name!=="string" || !name.trim() || name.length>18 || /[\x00-\x1f\x7f]/.test(name)
        || typeof color!=="string" || !Object.hasOwn(palettes,color)
        || typeof sticker!=="string" || !Object.hasOwn(stickers,sticker)) invalid();
    const result={};
    for(const k of order){
      if (!Object.hasOwn(ingredients,k) || ![0,1,2].includes(counts[k])) invalid();
      result[k]=counts[k];
    }
    const countSelected=i=>groups[i].keys.filter(k=>result[k]>0).length;
    if(groups[0].keys.reduce((n,k)=>n+result[k],0)!==1 || countSelected(1)!==1 || countSelected(2)>1) invalid();
    return {name:name.trim(),color,sticker,counts:result};
  }
  // Keep a stable, versioned recipe in the fragment. No image, database ID,
  // local file location or device data needs to be sent to the recipient.
  function token(card) {
    if(card.sample) return card.id;
    const {name,color,sticker,counts}=normalize(card);
    const payload=JSON.stringify([name,color,sticker,order.map(k=>counts[k]).join("")]);
    return "v1."+btoa(String.fromCharCode(...new TextEncoder().encode(payload)))
       .replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
  }
  function fromToken(value) {
    if(typeof value!=="string" || !/^v1\.[A-Za-z0-9_-]{1,420}$/.test(value))throw Error("link");
    const bytes = Uint8Array.from(atob(value.slice(3).replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0));
    const data=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes));
    if(!Array.isArray(data)||data.length!==4||typeof data[3]!=="string"||!/^[0-2]{21}$/.test(data[3]))throw Error("link");
    const [name,color,sticker,digits]=data;
    return normalize({name,color,sticker,counts:Object.fromEntries(order.map((k,i)=>[k,Number(digits[i])]))});
  }
  function shareURL(card) {
    const url=new URL(location.href);
    url.search="";
    url.hash="wall?card="+token(card);
    return url.href;
  }
  function currentLink(){
    if(!location.hash.startsWith("#wall?"))return null;
    return new URLSearchParams(location.hash.slice(6)).get("card");
  }
  function row(data) {
    if(!data || !isId(data.id))throw Error("id");
    return {id:data.id,...normalize(data)};
  }
  async function save(id,recipe){
    const card=row({id,...normalize(recipe)});
    if(shared){
      const response=await fetch(endpoint.href+"/"+id,{
        method:"PUT",headers:{"Content-Type":"application/json"},
        body:JSON.stringify(normalize(card))
      });
      if(!response.ok || (await response.json()).id!==id)throw Error("post");
    }else{
      localStorage.setItem(key+id,JSON.stringify(card));
    }
    return card;
  }
  async function list(cursor){
    if(shared){
      const url=new URL(endpoint);
      if(cursor)url.searchParams.set("cursor",cursor);
      const res=await fetch(url,{cache:"no-store"});
      if(!res.ok)throw Error("load");
      const data=await res.json();
      return {cards:data.cards.map(row),cursor:data.cursor||null};
    }
    const ids=[];
    for(let i=0;i<localStorage.length;i++){
      const entry=localStorage.key(i);
      if(!entry?.startsWith(key))continue;
      const id=entry.slice(key.length);
      if(isId(id) && (!cursor||id>cursor))ids.push(id);
    }
    const cards=[];
    for(const id of ids.sort()){
      try{
        const card=row(JSON.parse(localStorage.getItem(key+id)));
        if(card.id===id)cards.push(card);
        if(cards.length>pageSize)break;
      }catch{/* Ignore an invalid record without discarding other cards. */}
    }
    return {cards:cards.slice(0,pageSize),cursor:cards.length>pageSize?cards[pageSize-1].id:null};
  }
  return {shared,newId,save,list,fromToken,shareURL,currentLink};
})(FlameCard);
