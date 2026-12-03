/* STANCE / Takasu-sensei character sheet. */
function stanceSprite(name,frame=0){const slots={block:[0,1],move:[1,1],must_stay:[2,1],leaf:[3,1],bg:[0,2],plant:[1,2],back:[2,2],restart:[3,2]};let slot=name==='player'?[((frame%4)+4)%4,0]:slots[name];if(!slot)return null;let key='stance:'+name+':'+(name==='player'?frame:0);if(sprites[key])return sprites[key];let im=images['stance-atlas-v2.png'];if(!im)return null;let w=im.width/4,h=im.height/3,c=document.createElement('canvas');c.width=256;c.height=256;let a=c.getContext('2d'),inset=name==='block'?.05:name==='bg'?.07:0;a.drawImage(im,slot[0]*w+w*inset,slot[1]*h+h*inset,w*(1-inset*2),h*(name==='move'?.94:1-inset*2),0,0,256,256*(name==='move'?.94:1));sprites[key]=c;return c;}
function warmAtlas(){return theme===9?'stance':theme===8?'bakery':'clinic';}
// All rows share a baseline: walk A, walk B, push. Columns: up/right/down/left.
function stanceActorFrame(direction,action,elapsed,active,reduced=false){const column=direction===0?0:direction===90?1:direction===180?2:3;return {column,row:active&&action==='push'?2:active&&elapsed>=0&&elapsed<180&&!reduced?(elapsed<90?0:1):0};}
// Anchors are in the untrimmed atlas cells: palms and the cart's visible edge.
const STANCE_PUSH_ANCHORS={
 0:{hand:[.50,.51],cart:[.50,.84]},
 90:{hand:[.76,.51],cart:[.19,.57]},
 180:{hand:[.50,.53],cart:[.50,.16]},
 '-90':{hand:[.25,.51],cart:[.87,.57]}
};
function stancePushPosition(cartX,cartY,size,direction){const a=STANCE_PUSH_ANCHORS[direction];return {x:cartX+(a.cart[0]-a.hand[0])*size,y:cartY+(a.cart[1]-a.hand[1])*size};}
function stancePushTiming(elapsed,reduced=false){const clamp=v=>Math.max(0,Math.min(1,v));return reduced?{approach:1,travel:1}:{approach:clamp(elapsed/60),travel:1-(1-clamp((elapsed-60)/180))**3};}
function drawStancePushHands(x,y,size,direction,now){if(direction!==180)return;ctx.save();ctx.beginPath();ctx.rect(x+size*.28,y+size*.49,size*.44,size*.14);ctx.clip();drawStanceActor(x,y,size,direction,now);ctx.restore();}
function drawStanceActor(x,y,size,direction,now){const f=stanceActorFrame(direction,pushContact?'push':playerAction,now-movingAt,!!pushContact||!!lastState,reduceMotion()),key='stance-actor:'+f.column+':'+f.row;let s=sprites[key];if(!s){const im=images['stance-actor-v4.png'];if(!im)return;s=document.createElement('canvas');s.width=256;s.height=256;s.getContext('2d').drawImage(im,f.column*im.width/4,f.row*im.height/3,im.width/4,im.height/3,0,0,256,256);sprites[key]=s;}ctx.drawImage(s,x,y,size,size);}
if(typeof module!=='undefined')module.exports={stanceActorFrame,stancePushPosition,stancePushTiming,STANCE_PUSH_ANCHORS};
