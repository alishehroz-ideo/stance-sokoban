/* Presentation only: life charges and unlock rules remain in the adapter. */
let sceneChanging=false,clearTimer=null,clearKey=null,previousBalance=null;
const reduceMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const pausePresentation=ms=>new Promise(resolve=>setTimeout(resolve,reduceMotion()?0:ms));
let sceneTail=Promise.resolve();
function transitionScene(change){const run=async()=>{sceneChanging=true;const shell=document.querySelector('.game-shell');shell.classList.add('scene-leaving');try{await pausePresentation(150);change();shell.classList.remove('scene-leaving');shell.classList.add('scene-entering');await pausePresentation(300);return true;}finally{shell.classList.remove('scene-leaving','scene-entering');sceneChanging=false;}};const result=sceneTail.then(run,run);sceneTail=result.catch(()=>{});return result;}

async function requestStage(id){if(!session||busy||sceneChanging)return;await transitionScene(()=>setRequestedStage(id));}
function updateExperience(){
 if(!game||!session)return;updateClinicSceneState();document.querySelector('#stage-number').textContent=String(selected).padStart(2,'0');document.querySelector('#stage-difficulty').textContent=LEVELS[selected-1].difficulty;
 const goals=game.targets.filter(t=>!t.blue).length;
 document.querySelector('#metric-goals').innerHTML=game.filled+' <small>/ '+goals+'</small>';
 document.querySelector('#metric-moves').textContent=game.moves;

 document.querySelector('#goal-progress').style.width=(goals?100*game.filled/goals:0)+'%';
 if(previousBalance!==null&&session.balance<previousBalance){const el=document.querySelector('#gb-live');el.classList.remove('life-spent');void el.offsetWidth;el.classList.add('life-spent');}previousBalance=session.balance;
 const win=document.querySelector('#win'),key=session.attempt?.id+':'+selected;
 if(!game.won||joinStage){clearTimeout(clearTimer);clearTimer=null;clearKey=null;win.hidden=true;return;}
 if(!document.querySelector('#selection').hidden){clearTimeout(clearTimer);clearTimer=null;win.hidden=true;return;}
 if(clearKey===key){win.hidden=false;return;}if(clearTimer)return;
 clearTimer=setTimeout(()=>{clearTimer=null;if(!game.won||joinStage||!document.querySelector('#selection').hidden)return;clearKey=key;
 document.querySelector('#result').textContent=game.moves+' 歩 · '+game.pushes+' プッシュ';
 document.querySelector('#win-stars').hidden=true;
 const finalStage=selected===LEVELS.length;document.querySelector('#next').hidden=finalStage;document.querySelector('.clear-message').textContent=finalStage?'600ステージ、すべて整いました。':'きれいに整いました。';showClinicOutcome();win.hidden=false;document.querySelector(finalStage?'#win-menu':'#next').focus({preventScroll:true});
 },reduceMotion()?0:300);
}
function initializeExperience(){
 resetClinicMovementHint();
 document.body.classList.toggle('clinic-interior',theme===7||theme===9);if(theme===9)document.querySelector('#gb-company').textContent='STANCE';
 if(theme===7||theme===9){document.querySelector('.stage-heading .eyebrow').textContent=theme===9?'たかす先生の鍼灸整体院':'鍼灸整体院のお片づけ';document.querySelector('.board-caption').textContent='タオルのワゴンを緑のマットへ';document.querySelector('.scoreboard .metric-label').textContent='タオル';document.querySelector('meta[name="theme-color"]').content='#f4f0e5';}

 document.querySelector('#close-settings').onclick=()=>{document.querySelector('.browser-controls').classList.remove('settings-open');document.querySelector('#phone-settings').setAttribute('aria-expanded','false');};
 document.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{if(b.disabled)return;b.classList.remove('button-tap');void b.offsetWidth;b.classList.add('button-tap');},{passive:true}));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){document.querySelector('.browser-controls').classList.remove('settings-open');document.querySelector('#phone-settings').setAttribute('aria-expanded','false');updateUI();}});
 if(theme!==9){document.querySelector('.brand-mark').hidden=true;document.querySelector('.eyebrow').textContent=ENTERPRISE_CONFIG.companyName;document.querySelector('.brand-footer').firstChild.textContent=ENTERPRISE_CONFIG.companyName+' ';}
}
