/* The playable floor fills the room; all furniture belongs to map cells. */
const clinicBoundsCache=new WeakMap();
function clinicPlayableBounds(map){if(clinicBoundsCache.has(map))return clinicBoundsCache.get(map);let minX=Infinity,minY=Infinity,maxX=-1,maxY=-1;map.forEach((row,y)=>row.forEach((v,x)=>{if(v!==0){minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);}}));const bounds={minX,minY,maxX,maxY};clinicBoundsCache.set(map,bounds);return bounds;}
function clinicRoomLayout(width,height,rows,cols,map){const room={x:width*.025,y:height*.16,width:width*.95,height:height*.81},bounds=map?clinicPlayableBounds(map):{minX:1,minY:1,maxX:cols-2,maxY:rows-2},cellX=room.width/(bounds.maxX-bounds.minX+1),cellY=room.height/(bounds.maxY-bounds.minY+1);return {cell:Math.min(cellX,cellY,90),cellX,cellY,x:room.x-bounds.minX*cellX,y:room.y-bounds.minY*cellY,room,bounds};}

function drawClinicBackground(width,height){const im=images[theme===9?'clinic-shell-stance-v3.png':'clinic-shell-v2.png'];if(!im)return;const slices=[[0,.18,0,.16],[.18,.715,.16,.81],[.895,.105,.97,.03]];for(const [sy,sh,dy,dh] of slices)ctx.drawImage(im,0,im.height*sy,im.width,im.height*sh,0,height*dy,width,height*dh);}

if(typeof module!=='undefined')module.exports=clinicRoomLayout;

// Static obstacles use the exact occupied floor cells; scenery never blocks play.
const clinicFurnitureCache=new WeakMap();
function clinicFurniture(map){if(clinicFurnitureCache.has(map))return clinicFurnitureCache.get(map);const h=map.length,w=Math.max(...map.map(r=>r.length)),bounds=clinicPlayableBounds(map),taken=new Set(),out=[];const available=(x,y)=>x>=bounds.minX&&x<=bounds.maxX&&y>=bounds.minY&&y<=bounds.maxY&&map[y]?.[x]===0&&!taken.has(x+','+y);for(let y=bounds.minY;y<=bounds.maxY;y++)for(let x=bounds.minX;x<=bounds.maxX;x++){if(!available(x,y))continue;let prop={x,y,w:1,h:1,name:(x+y)%3===0?'desk':'cabinet'};if(available(x+1,y)){prop.w=2;prop.name='bed-horizontal';}else if(available(x,y+1)){prop.h=2;prop.name='bed-vertical';}for(let dy=0;dy<prop.h;dy++)for(let dx=0;dx<prop.w;dx++)taken.add((x+dx)+','+(y+dy));out.push(prop);}const result={items:out,occupied:taken};clinicFurnitureCache.set(map,result);return result;}
function clinicFurnitureSprite(name){const slots={'bed-horizontal':[0,0],'bed-vertical':[1,0],cabinet:[0,1],desk:[1,1]},key='clinic-furniture:'+name;if(sprites[key])return sprites[key];const slot=slots[name],im=images['clinic-furniture-v1.png'];if(!slot||!im)return null;const c=document.createElement('canvas'),w=Math.floor(im.width/2),h=Math.floor(im.height/2);c.width=w;c.height=h;const a=c.getContext('2d');a.drawImage(im,slot[0]*w,slot[1]*h,w,h,0,0,w,h);const pixels=a.getImageData(0,0,w,h).data;let left=w,top=h,right=0,bottom=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(pixels[(y*w+x)*4+3]>20){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);}if(right<left)return null;const cropped=document.createElement('canvas');cropped.width=right-left+1;cropped.height=bottom-top+1;cropped.getContext('2d').drawImage(c,left,top,cropped.width,cropped.height,0,0,cropped.width,cropped.height);sprites[key]=cropped;return cropped;}
if(typeof module!=='undefined')module.exports={clinicRoomLayout,clinicPlayableBounds,clinicFurniture};
function clinicSceneFurniture(){return [];}
function clinicBedPlacements(map,layout){return clinicFurniture(map).items.filter(f=>f.name.startsWith('bed-')).map(f=>({name:f.name,index:f.name==='bed-vertical'?0:1,x:layout.x+f.x*layout.cellX+(layout.cellX-layout.cell)*f.w/2,y:layout.y+f.y*layout.cellY+(layout.cellY-layout.cell)*f.h/2,w:layout.cell*f.w,h:layout.cell*f.h}));}
function drawClinicFurnitureImage(name,x,y,w,h){const im=clinicFurnitureSprite(name);if(!im)return;const scale=Math.min(w/im.width,h/im.height);ctx.drawImage(im,x+(w-im.width*scale)/2,y+(h-im.height*scale)/2,im.width*scale,im.height*scale);}
if(typeof module!=='undefined')module.exports={clinicRoomLayout,clinicPlayableBounds,clinicFurniture,clinicSceneFurniture};

// Trace the actual engine floor, including notches at the edge of the room.
// Background tiles and decorative furniture must never imply extra walkable cells.
const clinicFloorCache=new WeakMap();
function clinicFloorPlan(map){
 if(clinicFloorCache.has(map))return clinicFloorCache.get(map);
 const cells=[],edges=[],open=(x,y)=>map[y]?.[x]!==undefined&&map[y][x]!==0;
 map.forEach((row,y)=>row.forEach((v,x)=>{if(!open(x,y))return;cells.push({x,y});
  if(!open(x-1,y))edges.push([x,y,x,y+1]);
  if(!open(x+1,y))edges.push([x+1,y,x+1,y+1]);
  if(!open(x,y-1))edges.push([x,y,x+1,y]);
  if(!open(x,y+1))edges.push([x,y+1,x+1,y+1]);
 }));
 const plan={cells,edges};clinicFloorCache.set(map,plan);return plan;
}
function drawClinicFloorZones(width,height,layout,map){
 const {cells,edges}=clinicFloorPlan(map),{x:bx,y:by,cellX:sx,cellY:sy}=layout;
 ctx.save();
 // A quieter sage floor marks the treatment/scenery area outside the route.
 ctx.beginPath();ctx.rect(0,layout.room.y,width,layout.room.height);
 for(const p of cells)ctx.rect(bx+p.x*sx,by+p.y*sy,sx,sy);
 ctx.fillStyle='rgba(92,125,109,.30)';ctx.fill('evenodd');
 // Full-size wooden bases communicate each piece of furniture's solid footprint.
 for(const f of clinicFurniture(map).items){
  ctx.fillStyle='#c5ad84';ctx.strokeStyle='#a58a61';ctx.lineWidth=1;
  ctx.beginPath();ctx.roundRect(bx+f.x*sx+.8,by+f.y*sy+.8,f.w*sx-1.6,f.h*sy-1.6,2);ctx.fill();ctx.stroke();
 }
 // Continuous floor inlay follows every concave corner, not just a bounding box.
 ctx.beginPath();for(const [x1,y1,x2,y2] of edges){ctx.moveTo(bx+x1*sx,by+y1*sy);ctx.lineTo(bx+x2*sx,by+y2*sy);}
 ctx.lineWidth=4;ctx.lineCap='round';ctx.strokeStyle='#8c7957';ctx.stroke();
 ctx.lineWidth=1.2;ctx.strokeStyle='#eee0be';ctx.stroke();
 ctx.restore();
}
function resetClinicMovementHint(){const hint=document.querySelector('#movement-hint');if(hint){hint.textContent=theme===7||theme===9?'縁の内側をスワイプして移動':'盤面をスワイプして移動';hint.classList.remove('movement-blocked');}clearTimeout(showClinicBlockedMove.timer);}
function showClinicBlockedMove(dx,dy){
 if(theme!==7&&theme!==9)return;
 const hint=document.querySelector('#movement-hint');if(!hint)return;
 hint.textContent=game.boxes.some(b=>b.x===game.player.x+dx&&b.y===game.player.y+dy)?'ワゴンの先がふさがっています':'縁の外や家具の上へは進めません';
 hint.classList.add('movement-blocked');clearTimeout(showClinicBlockedMove.timer);showClinicBlockedMove.timer=setTimeout(resetClinicMovementHint,1400);effect('blocked');
}
if(typeof module!=='undefined')module.exports={clinicRoomLayout,clinicPlayableBounds,clinicFurniture,clinicSceneFurniture,clinicFloorPlan,clinicBedPlacements};
