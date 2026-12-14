'use strict';
const $ = s => document.querySelector(s);
const demos = {
  madie: ['Korean with Madie', '01 / Hangul Lab', 'Pick a consonant and a vowel. See the syllable they form, then listen to it.', 'https://koreanmadie.study/', 'krwm', madie],
  glow: ['GLOW', '02 / Music game', 'Swap two neighboring tiles to line up three of a kind. Each match plays a note.', 'https://shakhzodmir.github.io/game/', 'game', glow],
  aion: ['AION', '03 / Smart bus stop', 'Switch between the four tabs on the kiosk. This preview uses sample data from the prototype.', 'https://shakhzodmir.github.io/smartcity/', 'smartcity', aion]
};
const stage = $('#stage'), actions = $('#actions');
function render(){
  const key = Object.hasOwn(demos,location.hash.slice(1)) ? location.hash.slice(1) : 'madie';
  const [title,meta,instructions,url,repo,start] = demos[key];
  document.title = title+' · Shakhzod Miraliev';
  document.body.dataset.page = key;
  document.querySelectorAll('nav a').forEach(a=>{
    if(a.hash==='#'+key)a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  $('h1').textContent=title;
  $('#meta').textContent=meta;
  $('#instruction').textContent=instructions;
  $('#full').href=url;
  $('#code').href='https://github.com/Shakhzodmir/'+repo;
  actions.replaceChildren();
  stage.replaceChildren();
  if(window.speechSynthesis)speechSynthesis.cancel();
  start();
}
function action(text,handler){
  const btn=document.createElement('button');
  btn.textContent=text;
  btn.onclick=handler;
  actions.append(btn);
  return btn;
}
function madie(){
  const initials=[['ㄱ',0,'g'],['ㄴ',2,'n'],['ㄷ',3,'d'],['ㅁ',6,'m'],['ㅎ',18,'h']];
  const vowels=[['ㅏ',0,'a'],['ㅓ',4,'eo'],['ㅗ',8,'o'],['ㅜ',13,'u'],['ㅣ',20,'i']];
  let i=0,v=0;
  stage.innerHTML='<div class="panel madie"><div class="row">한글 Lab <small>Build a syllable</small></div><div class="syllable" aria-live="polite"><div id="hangul" lang="ko"></div><span id="reading"></span><img src="img/bear.webp" alt="Komdori"></div><label id="cl">Consonant</label><div role="group" aria-labelledby="cl" class="letters" id="initials"></div><label id="vl">Vowel</label><div role="group" aria-labelledby="vl" class="letters" id="vowels"></div><button class="listen">▶ &nbsp; Listen</button><div role="status" class="note" hidden></div></div>';
  function update(){
    const a=initials[i],b=vowels[v];
    $('#hangul').textContent=String.fromCharCode(0xac00+28*(21*a[1]+b[1]));
    $('#reading').textContent=a[0]+' + '+b[0]+'  ·  '+a[2]+b[2];
    for(const [id,active] of [['initials',i],['vowels',v]])
      document.querySelectorAll('#'+id+' button').forEach((button,j)=>button.setAttribute('aria-pressed',String(active===j)));
    $('.note').hidden=true;
  }
  [initials,vowels].forEach((list,k)=>list.forEach(([letter],j)=>{
    const button=document.createElement('button');
    button.textContent=letter; button.lang='ko';
    button.onclick=()=>{if(k)v=j;else i=j;update()};
    $(k?'#vowels':'#initials').append(button);
  }));
  $('.listen').onclick=()=>{
    const note=$('.note');
    const unavailable=()=>{note.hidden=false;note.textContent='Korean audio needs a Korean voice on this device.'};
    if(!window.speechSynthesis)return unavailable();
    speechSynthesis.cancel();
    const utterance=new SpeechSynthesisUtterance($('#hangul').textContent);
    const voices=speechSynthesis.getVoices();
    const voice=voices.find(x=>x.lang.startsWith('ko'));
    if(voices.length && !voice)return unavailable();
    if(voice)utterance.voice=voice;
    utterance.lang='ko-KR';utterance.rate=.77;
    utterance.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))unavailable()};
    speechSynthesis.speak(utterance);
  };
  action('Shuffle letters',()=>{let n=(i*5+v+1+Math.floor(Math.random()*24))%25;i=Math.floor(n/5);v=n%5;update()});
  action('Reset',()=>{i=v=0;update()});
  update();
}
function aion(){
  const pages=['transit','weather','news','culture'];
  const names=['Transport','Weather','News','Culture'];
  stage.innerHTML='<div class="kiosk"><img alt=""></div>';
  const kiosk=$('.kiosk'), view=$('.kiosk img');
  function setTab(i){
    view.src='img/'+pages[i]+'.webp';
    view.alt='AION — '+names[i]+' screen, sample data';
    for(const parent of [actions,kiosk])parent.querySelectorAll('button').forEach((btn,n)=>btn.setAttribute('aria-pressed',String(i===n)));
  }
  pages.forEach((page,i)=>{
    const btn=action(names[i],()=>setTab(i));
    const hit=document.createElement('button');
    hit.setAttribute('aria-label',names[i]+' screen');
    hit.style.left=(12.2+19.25*i)+'%';
    hit.onclick=btn.onclick;
    kiosk.append(hit);
    const preload=new Image();
    preload.src='img/'+page+'.webp';
  });
  setTab(0);
}
let audio;
function glow(){
  const icons=['yellow','purple','blue','red','green'];
  const names=['star','headphones','cassette','pick','note'];
  const notes=[523.25,587.33,659.25,784,880];
  let board=[],selection=-1,locked=false,score=0,moves=0,sound=true;
  stage.innerHTML='<div class="panel glow"><div class="row"><img src="img/happy.png" alt="Bit"><span id="score">0 points</span><span id="moves">0 moves</span></div><div class="board" role="group" aria-label="Match three board"></div><div class="note" role="status"></div></div>';
  const grid=$('.board'),status=$('.note'),panel=$('.glow');
  const random=()=>Math.floor(Math.random()*5);
  const swap=(a,b)=>{[board[a],board[b]]=[board[b],board[a]]};
  const near=(a,b)=>Math.abs(a%5-b%5)+Math.abs(Math.floor(a/5)-Math.floor(b/5))===1;
  function matches(){
    const hit=new Set();
    for(let n=0;n<25;n++)for(const d of [1,5]){
      if(d===1?n%5>2:n>=15)continue;
      if(board[n]===board[n+d]&&board[n]===board[n+2*d]){hit.add(n);hit.add(n+d);hit.add(n+2*d)}
    }
    return [...hit];
  }
  function findMove(){
    for(let a=0;a<25;a++)for(const b of [a+1,a+5]){
      if(b>24||!near(a,b))continue;
      swap(a,b);const ok=matches().length;swap(a,b);
      if(ok)return [a,b];
    }
    return [];
  }
  function fill(){
    do{board=Array.from({length:25},random)}while(matches().length||!findMove().length);
  }
  function paint(){
    grid.querySelectorAll('button').forEach((btn,n)=>{
      btn.className=selection===n?'selected':'';
      btn.setAttribute('aria-pressed',String(selection===n));
      btn.setAttribute('aria-label',names[board[n]]+', row '+(1+Math.floor(n/5))+', column '+(1+n%5));
      btn.firstChild.src='img/'+icons[board[n]]+'.png';
    });
    panel.querySelector('#score').textContent=score+' points';
    panel.querySelector('#moves').textContent=moves+(moves===1?' move':' moves');
  }
  function ring(k,delay){
    if(!audio||!sound)return;
    const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+delay;
    o.frequency.value=notes[k];o.connect(g);g.connect(audio.destination);
    g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.115,t+.018);g.gain.exponentialRampToValueAtTime(.001,t+.44);
    o.start(t);o.stop(t+.47);
  }
  const pause=ms=>new Promise(r=>setTimeout(r,ms));
  async function pick(n){
    if(locked)return;
    if(sound&&window.AudioContext){audio??=new AudioContext();audio.resume()}
    if(selection===n){selection=-1;paint();return}
    if(selection<0||!near(selection,n)){selection=n;paint();status.textContent='Pick a neighboring tile.';return}
    const a=selection;selection=-1;locked=true;swap(a,n);paint();
    let hit=matches();
    if(!hit.length){
      status.textContent='No match. Try a different pair.';
      await pause(225);swap(a,n);paint();locked=false;return;
    }
    moves++;let chain=0;
    while(hit.length&&panel.isConnected){
      chain++;
      const points=hit.length*10*chain;score+=points;
      status.textContent='+'+points+(chain>1?' · Combo ×'+chain:' · Nice match!');
      hit.forEach((j,i)=>{grid.children[j].classList.add('pop');ring(board[j],.075*i)});
      await pause(285);
      for(let col=0;col<5;col++){
        const kept=[];
        for(let n=20+col;n>=0;n-=5)if(!hit.includes(n))kept.push(board[n]);
        for(let n=20+col;n>=0;n-=5)board[n]=kept.length?kept.shift():random();
      }
      paint();
      for(let n=0;n<25;n++)if(hit.some(h=>h%5===n%5&&h>=n))grid.children[n].classList.add('drop');
      await pause(310);hit=matches();
    }
    if(!findMove().length){fill();paint();status.textContent='Fresh board. Your score stays.'}
    locked=false;
  }
  let start;
  for(let n=0;n<25;n++){
    const btn=document.createElement('button');
    btn.innerHTML='<img alt="" draggable="false">';
    btn.onclick=()=>pick(n);
    btn.onpointerdown=e=>{start=n;btn.setPointerCapture(e.pointerId)};
    btn.onpointerup=e=>{
      const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('.board button');
      const end=Array.from(grid.children).indexOf(target);
      if(!locked&&start===n&&end>=0&&near(n,end)){selection=n;pick(end)}
      start=null;
    };
    grid.append(btn);
  }
  action('Hint',()=>{if(locked)return;selection=-1;paint();findMove().forEach(n=>grid.children[n].classList.add('hint'));status.textContent='Swap the two bouncing tiles.'});
  const toggle=action('Sound on',()=>{sound=!sound;toggle.textContent=sound?'Sound on':'Sound off';toggle.setAttribute('aria-pressed',String(sound))});
  toggle.setAttribute('aria-pressed','true');
  function reset(){if(locked)return;selection=-1;score=moves=0;fill();paint();status.textContent='Tap two tiles or swipe to swap.'}
  action('Restart',reset);reset();
}
window.addEventListener('hashchange',render);
render();
