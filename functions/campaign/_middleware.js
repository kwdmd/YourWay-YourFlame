// Optional Cloudflare Pages Function. Static hosts keep the browser-only board.
const prefix = "your-flame/recipes/v1/";
const api = "/campaign/api/cards";
const idPattern = /^\d{13}-[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const buns = ["bun","brioche","black"];
const patties = ["patty","chicken","ebi"];
const sauces = ["sauce","ketchup","mayo","bbq","mustard"];
const layers = [...buns,...patties,...sauces,"cheese","lettuce","tomato","pickle","onion","bacon","shrimp","mushroom","egg","jalapeno"];
const json = (value,status=200) => Response.json(value,{status,headers:{"Cache-Control":"no-store"}});
const limit = 2048;

function recipeOf(value) {
  if (!value || typeof value !== "object" || Object.keys(value).length !== 4) return null;
  const {name,color,sticker,counts} = value;
  if (typeof name !== "string" || !name.trim() || name.length > 18 || /[\u0000-\u001f\u007f]/u.test(name)) return null;
  if (!["red","orange","brown"].includes(color) || !["none","crown","heart","fire"].includes(sticker)) return null;
  if (!counts || typeof counts !== "object" || Object.keys(counts).length !== layers.length) return null;
  const normalized = {};
  for (const key of layers) {
    if (![0,1,2].includes(counts[key])) return null;
    normalized[key] = counts[key];
  }
  const selected = group => group.filter(key => normalized[key] > 0).length;
  if (buns.reduce((n,key) => n+normalized[key],0) !== 1 || selected(patties) !== 1 || selected(sauces) > 1) return null;
  return {name:name.trim(),color,sticker,counts:normalized};
}

async function readRecipe(request) {
  if (!request.body || Number(request.headers.get("Content-Length")) > limit) return null;
  const reader = request.body.getReader();
  const bytes = new Uint8Array(limit);
  let size = 0;
  while (true) {
    const {done,value} = await reader.read();
    if (done) break;
    if (size+value.length > limit) { await reader.cancel(); return null; }
    bytes.set(value,size);
    size += value.length;
  }
  return recipeOf(JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes.subarray(0,size))));
}

async function save(request,url,bucket,id) {
  const origin = request.headers.get("Origin");
  if (origin && origin !== url.origin) return json({error:"origin"},403);
  if (request.headers.get("Content-Type")?.split(";")[0].trim().toLowerCase() !== "application/json") return json({error:"type"},415);
  const recipe = await readRecipe(request).catch(()=>null);
  if (!recipe) return json({error:"recipe"},400);

  // R2 lists this compact copy with the keys, without fetching each object.
  const body = JSON.stringify(recipe);
  const metadata = encodeURIComponent(body);
  if (metadata.length+6 > limit) return json({error:"recipe"},400);
  const key = prefix+id+".json";
  // The reverse timestamp makes R2's lexicographic listing newest first.
  const created = 9999999999999-Number(id.slice(0,13));
  if (Math.abs(Date.now()-created) <= 86400000) {
    const saved = await bucket.put(key,body,{
      onlyIf:{etagDoesNotMatch:"*"},
      customMetadata:{recipe:metadata},
      httpMetadata:{contentType:"application/json"}
    });
    if (saved) return json({id},201);
  }
  const existing = await bucket.head(key);
  return existing?.customMetadata?.recipe === metadata ? json({id}) : json({error:"conflict"},409);
}

async function list(url,bucket) {
  const cursor = url.searchParams.get("cursor");
  if (cursor && cursor.length > limit) return json({error:"cursor"},400);
  const page = await bucket.list({prefix,limit:12,include:["customMetadata"],...(cursor ? {cursor} : {})});
  const cards = [];
  for (const object of page.objects) {
    const id = object.key.slice(prefix.length,-5);
    if (!object.key.endsWith(".json") || !idPattern.test(id)) continue;
    try {
      const recipe = recipeOf(JSON.parse(decodeURIComponent(object.customMetadata.recipe)));
      if (recipe) cards.push({id,...recipe});
    } catch { /* Ignore an incomplete record without hiding other cards. */ }
  }
  return json({cards,cursor:page.truncated ? page.cursor : null});
}

export async function onRequest({request,env,next}) {
  const url = new URL(request.url);
  const path = url.pathname;
  if (path.startsWith("/campaign/api/")) {
    if (!env.BUCKET) return json({error:"storage unavailable"},503);
    try {
      if (path === api) return request.method === "GET" ? await list(url,env.BUCKET) : json({error:"method"},405);
      const id = path.slice(api.length+1);
      if (!path.startsWith(api+"/") || !idPattern.test(id)) return json({error:"missing"},404);
      return request.method === "PUT" ? await save(request,url,env.BUCKET,id) : json({error:"method"},405);
    } catch {
      return json({error:"storage unavailable"},503);
    }
  }

  const response = await next();
  if (!env.BUCKET || request.method !== "GET" || response.status !== 200 ||
      !["/campaign/","/campaign/index","/campaign/index.html"].includes(path) ||
      !/^text\/html\b/i.test(response.headers.get("content-type") || "")) return response;
  const html = (await response.text()).replace('<html lang="ko">','<html lang="ko" data-wall="shared">');
  const headers = new Headers(response.headers);
  for (const key of ["Content-Length","Content-Encoding","ETag","Last-Modified","Content-Range","Content-MD5","Digest","Accept-Ranges"]) headers.delete(key);
  headers.set("Content-Type","text/html; charset=UTF-8");
  headers.set("Cache-Control","no-store");
  return new Response(html,{status:response.status,statusText:response.statusText,headers});
}
