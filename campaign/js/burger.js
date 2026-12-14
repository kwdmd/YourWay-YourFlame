const FlameBurger = (() => {
"use strict";
// Each ingredient is drawn in a 300-unit printmaking coordinate system.
// Reserve the true sum of layer heights so even a double stack fits the stage.
const ink = "#6d2c10";

function shade(ctx,y1,y2,...colors) {
  const grad=ctx.createLinearGradient(0,y1,0,y2);
  colors.forEach((color,i)=>grad.addColorStop(i/(colors.length-1),color));
  return grad;
}

function shape(ctx, path, fill, stroke = ink, lineWidth = 2.3) {
  const outline = new Path2D(path);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill(outline);
  }
  if (stroke) {
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = stroke;
    ctx.stroke(outline);
  }
}

function oval(ctx, x, y, radiusX, radiusY, rotation, color) {
  ctx.beginPath();
  ctx.ellipse(x, y, radiusX, radiusY, rotation, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

const buns = {
  bun: {
    base:["#be5914","#f19320","#ffc153"], cut:"#f3b45e", outline:"#833506",
    crust:["#f29124","#e78412","#ce5608"], crown:["#ffdf76","#ffb63b","#fa991e"],
    rim:"#ffbd56", highlight:"#fff0b0", bottomLight:"#ffdb81"
  },
  brioche: {
    base:["#9e3e07","#d66c0c","#ffc252"], cut:"#ffc96d", outline:"#742b05",
    crust:["#e57d11","#ca5001","#ec8506"], crown:["#ffb131","#e76002","#f7890a"],
    rim:"#ffba50", highlight:"#fff5c9", bottomLight:"#ffe394"
  },
  black: {
    base:["#181315","#393031","#60504d"], cut:"#5c5151", outline:"#190f0f",
    crust:["#3c3332","#282222","#171315"], crown:["#786767","#443c3b","#30292a"],
    rim:"#564741", highlight:"#ada09b", bottomLight:"#978481"
  }
};

function bottomBun(ctx, key) {
  const bun = buns[key];
  shape(ctx, "M-133,-28 C-131,-41 126,-41 133,-28 Q134,-2 99,4 Q3,20 -97,4 Q-129,0 -133,-28Z",shade(ctx,-20,10,...bun.base),bun.outline,3);
  shape(ctx, "M-123,-18 Q-118,-4 -79,0 M-69,1 L-54,3",null,bun.bottomLight,3.1);
  oval(ctx, 0, -25, 131, 12, 0, bun.cut);
}

function patty(ctx) {
  shape(ctx, "M-144,-8 Q-147,-17 -133,-22 Q-101,-33 -56,-32 Q-38,-34 -19,-31 Q24,-36 64,-30 Q101,-31 129,-23 Q151,-20 146,-7 Q147,2 130,4 Q119,11 99,8 Q86,14 57,10 Q36,15 17,10 Q-7,14 -23,12 Q-50,16 -70,10 Q-93,13 -112,6 Q-136,8 -144,-8Z",shade(ctx,-23,12,"#53230e","#8e4117","#5d2007"),"#461b0e",3);
  shape(ctx, "M-141,-14 Q-107,-31 -47,-29 Q2,-32 39,-29 Q87,-33 130,-22 L142,-15 Q123,-6 68,-9 Q35,-6 4,-7 Q-45,-6 -77,-9 Q-112,-7 -141,-14Z",shade(ctx,-26,-7,"#8d401f","#c56a31"), null);
  shape(ctx, "M-136,-5 Q-130,1 -114,1 M-88,4 L-70,5 M-11,5 L6,4 M81,5 L98,3", null, "#b76638", 3);
  for (let i = 0; i < 10; i += 1) {
    const x = -121 + i * 25;
    const y = -12 - (1 - (x / 138) ** 2) * 2;
    shape(ctx, 'M'+x+','+ y+' l13,-8',null,"#60240c",4.7);
    oval(ctx, x + 8, 1 + Math.sin(i * 2) * 2, 3.5, 1.35, .3*Math.cos(i), "#ce7843");
  }
}

// The chicken has a coarse, flaky crust. The ebi patty has a compact cut edge.
function chicken(ctx) {
  shape(ctx,"M-146,-8 L-141,-16 Q-148,-23 -134,-25 L-132,-32 L-119,-32 Q-108,-43 -91,-37 L-75,-44 L-63,-41 Q-53,-49 -35,-43 Q-14,-50 1,-44 L13,-47 L27,-42 Q37,-49 53,-42 L72,-43 L82,-38 Q94,-45 104,-36 L117,-36 L126,-30 Q145,-31 141,-19 L148,-13 L143,-2 L132,-2 Q132,6 121,4 L105,8 L96,5 Q85,14 70,7 L55,14 L45,10 Q30,17 16,10 Q-2,17 -22,12 L-42,14 L-53,8 Q-72,16 -85,6 L-102,9 L-112,4 Q-125,7 -131,-2 Q-143,3 -146,-8Z",
    shade(ctx,-43,13,"#ffce51","#ff9320","#c25005"),"#883300",3);
  shape(ctx,"M-137,-20 l16,1 8,-9 18,4 10,-10 10,9 16,-6 8,7 18,-9 8,4 9,-7 20,8 9,-7 16,10 17,-9 9,8 16,-4 13,5 12,-7 11,6 8,-3 20,13 -13,-1 -10,9 -11,-6 -14,7 -9,-6 -15,6 -12,-6 -10,6 -15,-5 -5,8 -16,-8 -20,7 -9,-8 -16,4 -8,-5 -19,5 -10,-2 -5,-7 -14,6 -8,-6 -17,5Z","#f4a228",null);
  for(let i=0;i<23;i++) {
    const x=-129+i*11.5, y=-16+Math.sin(i*4.2)*7-6*(x/135)**2;
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(Math.sin(i*5.8)*.73);
    shape(ctx,"M-5,-1 L1,-6 L7,-3 L2,3 L-5,2Z",i%3 ? "#ffbd39":"#ffe492",null);
    shape(ctx,"M-4,3 L2,5 L6,1",null,"#bc5000",2.3);
    if(i%2)shape(ctx,"M-5,9 l4,4 6,-3",null,"#ffcd64",3.3);
    ctx.restore();
  }
}

function ebi(ctx) {
  shape(ctx,"M-144,-16 Q-147,-31 -124,-36 Q-89,-45 -48,-43 Q-21,-47 20,-44 Q55,-46 91,-42 Q128,-40 142,-29 L144,-8 Q140,2 115,4 Q75,14 29,10 Q-14,14 -54,10 Q-93,11 -125,3 Q-144,0 -144,-16Z",shade(ctx,-44,10,"#ffc45b","#ff971e","#cf5404"),"#84320a",3);
  oval(ctx,0,-26,135,15,0,"#ffb742");
  shape(ctx,"M-126,-17 Q-88,-9 -58,-13 L-47,-10 Q-17,-15 3,-9 Q36,-13 60,-10 L75,-15 Q102,-11 128,-19 L123,-8 Q104,-1 83,-3 Q51,5 16,2 L-4,4 Q-19,1 -40,3 Q-94,2 -123,-7Z",shade(ctx,-16,4,"#ff9b79","#ffd3b7","#ffb28e"),"#b84d0c",1.7);
  for(let i=0;i<14;i++){
    const x=-111+i*17;
    oval(ctx,x,-4-7*(x/116)**2+Math.sin(i*3.8),5,2.6,Math.sin(i)*.42,i%2?"#ff7956":"#fff1da");
  }
  for(let i=0;i<36;i++){
    const x=-129+i*7.3;
    const y=-24-5*(x/130)**2+Math.sin(i*2.1)*6;
    oval(ctx,x,y,3.9,1.8,Math.cos(i*4),i%3?"#ffdd79":"#ce5b0a");
    oval(ctx,x,y+5,2,1.25,.2,"#e67415");
  }
}

function cheese(ctx) {
  shape(ctx, "M-141,-16 Q-135,-22 -111,-21 L-45,-26 L23,-23 L83,-23 L143,-13 L121,-4 Q117,-1 113,-3 L92,-6 Q84,-7 77,-2 L54,14 Q49,18 46,12 L40,2 Q39,-1 31,-1 L-22,1 Q-30,0 -38,6 Q-45,12 -52,6 L-63,-3 L-110,-1Z", "#ffbd29");
  shape(ctx, "M-136,-16 L-46,-23 L20,-21 L75,-21 L125,-15 L80,-14 L47,0 L36,-6 L-20,-5 L-50,0 L-65,-9Z", "#ffdb60", null);
}

function lettuce(ctx) {
  shape(ctx, "M-145,-8 Q-154,-16 -138,-21 Q-140,-28 -124,-29 Q-112,-37 -95,-28 Q-82,-36 -64,-29 Q-44,-37 -24,-29 Q-3,-37 16,-29 Q42,-36 56,-28 Q73,-34 91,-26 Q112,-33 125,-24 Q147,-25 145,-15 Q153,-8 139,-4 Q132,9 119,2 Q109,-4 99,4 Q86,16 72,8 Q62,-1 51,8 Q37,18 23,8 Q12,0 -1,10 Q-13,18 -28,8 Q-37,1 -49,7 Q-66,19 -80,7 Q-88,0 -100,4 Q-116,12 -128,2 Q-141,1 -145,-8Z",shade(ctx,-29,10,"#3c730c","#5f9811","#98bd0e"),"#3e520e",2.8);
  shape(ctx, "M-144,-12 Q-126,-25 -110,-13 Q-99,-5 -88,-14 Q-70,-23 -59,-13 Q-49,-6 -37,-13 Q-22,-23 -9,-14 Q5,-4 20,-13 Q37,-26 53,-15 Q63,-7 75,-14 Q92,-24 108,-16 Q123,-8 141,-15 Q127,0 108,-9 Q94,-16 77,-4 Q64,4 48,-7 Q34,-17 19,-5 Q3,5 -11,-5 Q-24,-16 -36,-4 Q-49,7 -61,-4 Q-76,-17 -91,-4 Q-103,5 -115,-5 Q-124,-13 -144,-12Z", "#9ec211", null);
  shape(ctx, "M-137,-15 Q-124,-21 -113,-15 M-85,-13 Q-74,-20 -64,-15 M23,-11 Q35,-21 46,-14 M90,-15 q8,-3 14,0", null, "#d2e845", 3.7);
  shape(ctx,"M-109,-3 Q-96,7 -84,-3 M-36,0 Q-16,16 -3,3 M71,3 Q87,12 99,-2",null,"#628a04",3.6);
}

function tomato(ctx) {
  shape(ctx, "M-134,-15 Q-123,-32 -68,-30 Q-18,-33 11,-21 C44,-36 114,-34 135,-18 L134,-8 Q125,3 76,3 Q32,7 0,-1 Q-31,8 -77,6 Q-119,6 -134,-4Z", shade(ctx,-22,7,"#a90703","#f0390d","#b91d00"),"#931f0b",2.8);
  oval(ctx, -62, -16, 69, 12, -0.03, "#ef5530");
  oval(ctx, 67, -17, 63, 11, 0.02, "#ef5530");
  for (const x of [-83, -70, -47, 45, 61, 78]) {
    oval(ctx, x, -15 + Math.cos(x) * 2.5, 3.6, 1.5, -0.15, "#ffbf69");
  }
}

function pickle(ctx) {
  for (const [x, rotation] of [[-57,-0.07],[56,0.06]]) {
    ctx.save();
    ctx.translate(x, -6);
    ctx.rotate(rotation);
    shape(ctx, "M-58,-7 Q-58,-19 -25,-22 Q11,-27 44,-19 Q60,-16 60,-6 Q62,5 28,9 Q-9,15 -42,7 Q-59,4 -58,-7Z", shade(ctx,-10,10,"#788011","#b9aa16","#716511"),"#584510");
    oval(ctx, 1, -8, 55, 12, -0.035, "#bcc72b");
    for (const offset of [-28,-10,9,25]) {
      oval(ctx, offset, -8 + Math.cos(offset) * 2, 4, 1.9, 0.16, "#e3d888");
    }
    ctx.restore();
  }
}

function bacon(ctx) {
  shape(ctx, "M-140,-21 Q-115,-11 -94,-23 Q-70,-34 -40,-21 Q-13,-11 9,-23 Q31,-35 64,-21 Q90,-8 127,-30 L146,-18 Q120,8 92,3 Q74,5 54,-4 Q29,-16 9,-2 Q-14,12 -44,-2 Q-70,-15 -98,-2 Q-122,9 -145,-5Z", "#a94429");
  shape(ctx, "M-139,-16 Q-119,-3 -94,-16 Q-69,-27 -41,-14 Q-14,-3 10,-16 Q32,-29 61,-15 Q90,1 130,-23", null, "#f18d6a", 5.4);
  shape(ctx, "M-128,-6 Q-115,0 -101,-7 M17,-9 Q34,-17 49,-10 M88,-4 Q101,0 116,-7", null, "#ffd49e", 2.6);
}

const sauces = {
  sauce:   { dark:"#822b0c", base:"#ca4711", light:"#fa8d2b", shine:"#ffce87" },
  ketchup: { dark:"#960a04", base:"#e31907", light:"#ff4031", shine:"#ffbfa1" },
  mayo:    { dark:"#b69568", base:"#ffefd1", light:"#fffdf6", shine:"#ffffff" },
  bbq:     { dark:"#361709", base:"#531e10", light:"#833e24", shine:"#e59865" },
  mustard: { dark:"#bc6500", base:"#ffb500", light:"#ffdf0d", shine:"#fff8a7" }
};

function sauce(ctx,key) {
  const {dark,base,light,shine}=sauces[key];
  shape(ctx, "M-129,-9 Q-104,-21 -83,-15 Q-61,-25 -31,-16 Q-11,-22 16,-17 Q43,-23 63,-17 Q88,-21 123,-12 Q134,-6 125,-2 Q115,1 106,-2 Q97,-6 95,5 Q91,18 84,6 Q81,-4 68,-3 Q41,0 21,-2 Q7,-4 6,4 Q3,21 -5,11 Q-9,4 -12,0 Q-29,-5 -41,0 Q-57,3 -73,-3 Q-88,-7 -96,2 Q-104,11 -109,4 Q-112,-3 -124,-2 Q-137,-2 -129,-9Z", shade(ctx,-14,11,light,base,dark),dark);
  shape(ctx, "M-111,-10 Q-98,-15 -85,-10 M-67,-13 Q-52,-17 -37,-11 M16,-11 Q32,-16 49,-11", null, shine, 2.4);
}

function topBun(ctx, key) {
  const bun=buns[key];
  shape(ctx, "M-134,-4 C-132,-41 -93,-80 -38,-88 C17,-99 73,-84 107,-57 C125,-42 135,-22 136,-4 Q125,12 92,16 Q46,24 -12,23 Q-91,24 -124,10 Q-135,6 -134,-4Z", shade(ctx,-90,20,...bun.crust),bun.outline,3);
  shape(ctx, "M-127,-14 C-113,-52 -80,-77 -35,-85 C22,-95 76,-79 105,-54 Q119,-40 124,-26 C98,-36 83,-29 62,-26 C21,-17 -12,-24 -42,-17 Q-97,-4 -127,-14Z", shade(ctx,-90,-14,...bun.crown), null);
  shape(ctx, "M-125,0 Q-95,12 -60,12 Q-24,18 18,15 Q93,16 127,-3", null, bun.rim, 6);
  shape(ctx, "M-95,-53 Q-75,-71 -48,-77 M-40,-79 L-33,-80", null, bun.highlight, 4.5);
  if(key==="brioche") {
    shape(ctx,"M-120,-21 Q-85,-66 -34,-71 Q20,-78 61,-62 C8,-69 -42,-51 -57,-37 Q-90,-20 -120,-21Z",shade(ctx,-73,-22,"#ffcd6e","#ff9a28"),null);
    shape(ctx,"M-95,-37 Q-74,-56 -41,-61 M-30,-65 L-17,-66 M72,-58 Q86,-53 98,-40",null,"#ffedac",5.5);
    oval(ctx,-60,-44,11,4,-.4,"#ffdb80");
    oval(ctx,91,-31,5,3,.42,"#ffcf60");
    return;
  }
  const rows = [[-69,63,6],[-54,91,8],[-38,107,9],[-23,111,8],[-10,104,7]];
  rows.forEach(([y, halfWidth, count], row) => {
    for (let i = 0; i < count; i += 1) {
      const x = -halfWidth + (i + 0.5) * 2 * halfWidth / count + Math.sin(i * 4.3 + row) * 5.4;
      const py = y + Math.sin(i * 3.7 + row * 2.2) * 3.4;
      const angle = Math.sin(i * 2.6 + row * 4.2) * 0.8;
      oval(ctx, x + 0.8, py + 1.4, 4.2, 1.96, angle, key==="black"?"#150e0c":"#c67c38");
      oval(ctx, x, py, 4.2, 1.86, angle, key==="black"?"#fffce9":"#fff0b4");
    }
  });
}

function singleShrimp(ctx) {
  shape(ctx,"M-2,-9 C-18,-10 -15,-25 5,-21 C24,-13 13,5 -9,1 L-28,-10 L-40,-5 L-33,3 L-38,12 L-23,11 L-14,8 C6,24 40,11 38,-16 C36,-42 13,-52 -11,-45 C-39,-37 -33,-5 -13,-2Z",shade(ctx,-45,19,"#ff993a","#ffdcc0","#ff792b"),"#a53a12",2.5);
  shape(ctx,"M-28,-15 Q-25,-17 -16,-14 M-29,-28 Q-24,-31 -16,-23 M-16,-41 Q-8,-37 -8,-26 M1,-45 Q11,-35 6,-25 M20,-43 Q24,-32 15,-23 M34,-29 Q31,-21 20,-19 M36,-11 Q31,-6 20,-10 M29,5 Q16,4 13,-2 M12,14 L5,5 M-3,13 L-5,6 M-35,4 L-25,4",null,"#ed641e",3.4);
  shape(ctx,"M-20,-34 L-16,-36 M-11,-38 L-5,-39 M19,-34 L22,-31",null,"#fff2c7",3);
}
function shrimp(ctx) {
  for (let i=0; i<4; i++){
    ctx.save();
    ctx.translate(-99+i*66,i===0||i===3?-6:0);
    ctx.rotate(i%2 ? -.08 : .08);
    ctx.scale(.96,.81);
    oval(ctx,0,-11,28,20,0,"#be521a");
    singleShrimp(ctx);
    ctx.restore();
  }
}

function onionRing(ctx) {
  const outline="#ad8973";
  shape(ctx,"M-65,-8 C-67,-43 67,-43 65,-8 L65,0 C65,-24 -65,-24 -65,0Z",shade(ctx,-33,0,"#fffef6","#ecd7bd"),outline,2.8);
  shape(ctx,"M-59,-14 C-43,-31 35,-32 58,-16",null,"#e8cdb8",2);
  shape(ctx,"M-65,-8 C-65,19 65,19 65,-8 L65,5 C65,42 -65,42 -65,5Z",shade(ctx,-3,33,"#fbefda","#fffef6","#e6c9b4"),outline,2.8);
  shape(ctx,"M-59,1 C-40,21 40,21 59,1 M-52,10 Q-34,20 -18,20",null,"#e7c9ad",2);
}

function onion(ctx) {
  for(const x of [-61,60]){
    ctx.save();ctx.translate(x,-9);ctx.scale(1.11,.49);ctx.rotate(x>0?.055:-.045);
    onionRing(ctx);ctx.restore();
  }
}

function egg(ctx) {
  shape(ctx,"M-137,-6 Q-148,-16 -122,-21 Q-120,-34 -71,-32 Q-46,-39 -22,-33 Q-2,-41 31,-32 Q82,-38 91,-30 Q139,-29 132,-18 C151,-8 127,2 104,1 Q94,11 54,7 Q29,16 -5,10 Q-41,15 -59,7 Q-79,12 -102,5 Q-124,7 -137,-6Z",shade(ctx,-32,11,"#fff5d8","#fffef6","#ffedc3"),"#af6218",2.7);
  shape(ctx,"M-123,-7 Q-103,1 -84,-2 M66,0 Q88,4 104,-5 M-72,-2 L-64,-1",null,"#efd19c",3);
  oval(ctx,-5,-10,53,17,0,"#ffdb7d");
  shape(ctx,"M-52,-8 C-62,-39 34,-48 44,-16 C57,9 -44,15 -52,-8Z",shade(ctx,-34,8,"#ffdf48","#ffb600","#fa8500"),"#ef8100",2.8);
  shape(ctx,"M-39,-15 Q-31,-24 -15,-26 M-6,-26 l6,0",null,"#fffab3",4);
}

function mushroomSlice(ctx) {
  shape(ctx,"M-14,-6 Q-42,4 -40,-13 Q-38,-42 -4,-43 Q31,-45 40,-14 Q44,3 12,-6 L16,15 Q0,20 -17,15Z",
    shade(ctx,-43,17,"#97552e","#dda46d","#fae1b1"),"#5d2a12",3);
  shape(ctx,"M-34,-13 Q-30,-37 -1,-38 Q25,-37 35,-13 Q9,-30 -2,-8 Q-10,-28 -34,-13Z","#fbdfae",null);
  shape(ctx,"M-36,-10 Q-29,-22 -11,-16 L-15,-7 Q-31,-2 -36,-10 M12,-15 Q30,-22 36,-10 Q34,-4 13,-8Z","#672e13",null);
  shape(ctx,"M-7,-9 L-8,9 M0,-6 L1,5",null,"#fff1cb",3.3);
  shape(ctx,"M-24,-22 Q-18,-29 -11,-29 M11,-31 L16,-28",null,"#dfaa7a",2.4);
}

function mushroom(ctx) {
  oval(ctx,0,-9,123,12,0,"#7d3b17");
  for(let i=0;i<4;i++){
    ctx.save();ctx.translate(-94+i*63,-4);ctx.scale(.92,.61);
    ctx.rotate(i%2===0?-.41:.36);mushroomSlice(ctx);ctx.restore();
  }
}

function pepperRing(ctx) {
  shape(ctx,"M-41,-7 Q-42,-26 -13,-26 Q4,-31 22,-24 Q42,-21 41,-6 L41,4 Q35,-9 5,-7 Q-26,-9 -41,4Z",shade(ctx,-29,4,"#8ec52c","#287a17"),"#1f5115",3);
  shape(ctx,"M-41,-8 Q-31,11 -10,9 Q9,16 30,4 Q39,1 41,-7 L41,7 Q39,21 15,23 Q4,28 -8,23 Q-39,21 -41,7Z",shade(ctx,-7,23,"#9ad938","#57a317","#175814"),"#204c0d",3);
  shape(ctx,"M-32,-16 Q-27,-22 -11,-22 M-32,4 Q-28,10 -19,11 M20,11 L30,7",null,"#c6ed56",3.5);
  for(const [x,y] of [[-12,-10],[3,11],[10,7],[24,-10],[-24,7]]){
    oval(ctx,x,y,4,2.9,.4,"#f5e7a3");
  }
}

function jalapeno(ctx) {
  oval(ctx,0,-9,109,10,0,"#497d1f");
  for(let i=0;i<3;i++){
    ctx.save();ctx.translate(-80+i*80,-7);ctx.scale(1.13,.55);ctx.rotate(i%2?-.12:.08);
    pepperRing(ctx);ctx.restore();
  }
}

const ingredients = [
  ["patty", patty, 27], ["chicken", chicken, 33], ["ebi", ebi, 33],
  ...Object.keys(sauces).map(key=>[key,sauce,12]),
  ["cheese", cheese, 12], ["bacon", bacon, 18], ["shrimp", shrimp, 30],
  ["mushroom", mushroom, 23], ["egg", egg, 23], ["tomato", tomato, 22],
  ["onion", onion, 15], ["pickle", pickle, 15], ["jalapeno", jalapeno, 18],
  ["lettuce", lettuce, 25]
];

function setup(ctx) {
  ctx.save();
  ctx.resetTransform();
  ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
}

function drawStack(ctx,counts) {
  setup(ctx);
  const bun=Object.keys(buns).find(key=>counts[key]);
  if (bun) {
    const layers = [];
    let height = 151;
    for (const [id, paint, rise] of ingredients) {
      for (let index=0; index < Math.min(2,counts[id]||0);index++) {
        layers.push({ id, paint, rise, index });
        height += rise;
      }
    }
    const {width,height:h}=ctx.canvas;
    const scale = Math.min(width/328,h/(height+22));
    ctx.translate(width/2, h/2+(height/2-22)*scale);
    ctx.scale(scale,scale);
    oval(ctx,0,13,133,10,0,"#f0d5b2");
    bottomBun(ctx,bun);
    ctx.translate(0,-23);
    for (const { id,paint,rise,index } of layers) {
      ctx.save();
      if(index)ctx.scale(-.98,1);
      if(paint===patty)ctx.scale(1,1.1);
      paint(ctx,id);
      ctx.restore();
      ctx.translate(0,-rise);
    }
    ctx.translate(0,-16);
    topBun(ctx,bun);
  }
  ctx.restore();
}

function tomatoIcon(ctx){
  oval(ctx,0,5,66,34,0,"#951e07");
  oval(ctx,0,3,63,33,0,"#d32608");
  oval(ctx,0,-7,66,32,0,"#ad1b00");
  oval(ctx,0,-7,63,29,0,"#ff4e2b");
  for(let j=0;j<6;j++){
    const angle=j*Math.PI/3;
    const x=Math.cos(angle)*38,y=Math.sin(angle)*17-7;
    oval(ctx,x,y,j%3?15:11,j%3?7:10,Math.sin(angle*2)*-.32,"#da2200");
    oval(ctx,x-4,y,3.5,2.3,.45,"#ffe59d");
    oval(ctx,x+4,y+2,3.3,2.1,-.3,"#ffe59d");
  }
}
function sauceIcon(ctx,key){
  const {dark,base,light,shine}=sauces[key];
  shape(ctx,"M-60,-14 L-48,23 C-40,43 38,43 48,23 L60,-14Z",shade(ctx,-13,39,"#ffdb92","#fff3cf","#efa450"),"#91360c",3);
  oval(ctx,0,-14,62,26,0,"#912d0e");
  oval(ctx,0,-14,59,23,0,"#fff0cf");
  oval(ctx,0,-12,52,18,0,shade(ctx,-30,6,dark,base,light));
  shape(ctx,"M-38,-15 Q-30,-23 -4,-22 M5,-22 L10,-22",null,shine,4);
  shape(ctx,"M-41,10 L-37,21",null,"#ffc086",4);
}

function drawIcon(ctx,key) {
  setup(ctx);
  ctx.translate(ctx.canvas.width/2,ctx.canvas.height/2);
  const scale=Math.min(ctx.canvas.width/180,ctx.canvas.height/112);
  ctx.scale(scale,scale);
  if(Object.hasOwn(buns,key)) {
    ctx.scale(.46,.5);
    ctx.translate(0,66);bottomBun(ctx,key);
    ctx.translate(0,-62);topBun(ctx,key);
  } else if(Object.hasOwn(sauces,key)){
    sauceIcon(ctx,key);
  } else switch (key) {
    case "patty": ctx.rotate(-.13);ctx.scale(.47,1.3);ctx.translate(0,10);patty(ctx);break;
    case "chicken":ctx.rotate(-.12);ctx.scale(.47,1.22);ctx.translate(0,15);chicken(ctx);break;
    case "ebi":ctx.rotate(-.08);ctx.scale(.47,1.25);ctx.translate(0,16);ebi(ctx);break;
    case "cheese":
      shape(ctx,"M-68,-9 L-6,-37 Q0,-40 7,-37 L68,-11 Q71,-7 64,-4 L51,1 Q45,3 42,20 Q37,41 29,23 Q22,15 7,28 Q1,34 -9,26 L-37,11 Q-44,7 -48,23 Q-53,37 -57,15 L-61,1 Q-75,-4 -68,-9Z",shade(ctx,-25,24,"#ffcd23","#ffab00","#ee7200"),"#b14c06",3);
      shape(ctx,"M-50,-10 L-5,-31 M9,-31 L25,-24 M6,17 L16,10",null,"#fff099",4);
      break;
    case "lettuce":
      ctx.scale(.45,1.05);ctx.translate(0,22);lettuce(ctx);
      ctx.scale(-.89,1);ctx.translate(0,-26);lettuce(ctx);break;
    case "tomato":ctx.rotate(-.12);tomatoIcon(ctx);break;
    case "pickle":
      ctx.rotate(-.08);ctx.scale(.54,1.15);ctx.translate(0,9);pickle(ctx);
      ctx.scale(.93,1);ctx.translate(0,-11);pickle(ctx);break;
    case "bacon":
      ctx.rotate(-.16);ctx.scale(.46,1.1);ctx.translate(0,20);bacon(ctx);
      ctx.translate(0,-20);bacon(ctx);break;
    case "shrimp":ctx.rotate(-.25);ctx.scale(1.37,1.25);ctx.translate(0,13);singleShrimp(ctx);break;
    case "onion":
      ctx.scale(.82,.91);ctx.rotate(-.18);ctx.translate(-19,-13);onionRing(ctx);
      ctx.translate(35,31);ctx.rotate(.28);onionRing(ctx);break;
    case "egg":
      ctx.rotate(-.14);ctx.scale(.49,1.57);ctx.translate(0,12);egg(ctx);
      oval(ctx,-4,-13,62,17,0,shade(ctx,-29,4,"#ffe77c","#ffbe05","#ee7e00"));
      shape(ctx,"M-49,-19 Q-40,-25 -18,-26 M-5,-26 L4,-26",null,"#fffac4",2.8);
      break;
    case "mushroom":
      ctx.translate(-27,9);ctx.rotate(-.38);mushroomSlice(ctx);
      ctx.translate(40,34);ctx.rotate(.72);mushroomSlice(ctx);break;
    case "jalapeno":
      ctx.translate(-27,9);ctx.rotate(-.39);pepperRing(ctx);
      ctx.translate(59,7);ctx.rotate(.62);pepperRing(ctx);break;
  }
  ctx.restore();
}

return {drawStack,drawIcon};
})();
