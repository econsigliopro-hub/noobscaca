// === State ===
const state = {
  players: [], // {name, avatar, team: 'A'|'B'|null, points:0, sips:0}
  mode: 'classic', // classic|duo|teams
  theme: localStorage.getItem('theme') || 'neon',
  deck: {Soft:[], Hot:[], Ultra:[], Custom:[]},
  currentCat: 'Soft',
  currentIndex: 0,
  lastCard: null,
  timer: {interval:null, nextAt: null, minutes: 10},
};

// === Elements ===
const el = sel => document.querySelector(sel);
const els = sel => [...document.querySelectorAll(sel)];

const playersDiv = el('#players');
const pointsEl = el('#points');
const sipsEl = el('#sips');
const turnNameEl = el('#turnName');
const catLabelEl = el('#catLabel');
const card = el('#card');
const cardText = el('#cardText');
const confettiCanvas = el('#confetti');
const ctx = confettiCanvas.getContext('2d');
const sndPop = el('#sndPop');
const sndClick = el('#sndClick');

// simple sounds
function initSounds(){
  const blip = new Audio();
  blip.src = 'data:audio/wav;base64,UklGRlYAAABXQVZFZm10IBAAAAABAAEAESsAACJWAAACABYAAAAA//8AAP//AAD//wAA'; // tiny
  sndClick.src = blip.src;
  const pop = new Audio();
  pop.src = blip.src;
  sndPop.src = pop.src;
}

// === THEMES ===
document.documentElement.dataset.theme = state.theme;
el('#themeSelect').value = state.theme;
el('#themeSelect').addEventListener('change',(e)=>{
  const v = e.target.value;
  document.documentElement.dataset.theme = v==='neon'?'':(v);
  if(v==='neon') delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = v;
  localStorage.setItem('theme', v);
});

// === Splash ===
window.addEventListener('load', ()=> {
  setTimeout(()=> el('#splash').style.display='none', 900);
  resizeCanvas();
  initSounds();
  loadFromStorage();
});

// === Storage ===
function save(){
  localStorage.setItem('vraisNoobs', JSON.stringify({
    players: state.players,
    deck: state.deck,
    mode: state.mode,
    theme: state.theme
  }));
}
function loadFromStorage(){
  const raw = localStorage.getItem('vraisNoobs');
  if(!raw){
    seedDecks();
    return;
  }
  try{
    const d = JSON.parse(raw);
    state.players = d.players || [];
    state.deck = d.deck || state.deck;
    state.mode = d.mode || 'classic';
    renderPlayers();
    seedDecks(true);
  }catch(e){ seedDecks(); }
}

// === Seed Cards (50 per category kept playful & spicy but non-explicit) ===
function seedDecks(keepCustom=false){
  const Soft = [
    "Fais un compliment stylé à {target}.",
    "Raconte un moment gênant de collège.",
    "Montre ta dernière photo (non privée) et explique.",
    "Imite un emoji pendant 10 secondes.",
    "Fais rire {target} en 15 secondes : si ça marche → +2 points.",
    "Danse 10 secondes sans musique.",
    "Avoue ton talent le plus inutile.",
    "Change ta bio Instagram (factice) à voix haute.",
    "Fais une grimace et garde-la 5 secondes.",
    "Dis une vérité sur toi que personne ne sait.",
    "Complimente la tenue de {target}.",
    "Décris ta boisson parfaite.",
    "Partage une petite fierté récente.",
    "Mime ta musique préférée.",
    "Fais un high five à tout le monde.",
    "Montre un mème favori (si tu en as).",
    "Dis un mot interdit pour le reste du tour (choisi par {target}).",
    "Parle avec un accent jusqu'à ton prochain tour.",
    "Invente un slogan pour la soirée.",
    "Écris un haïku sur la boisson.",
    "Change de place avec {target}.",
    "Invente un toast et porte-le !",
    "Montre ta meilleure pose photo.",
    "Décris ton dernier fou rire.",
    "Signe un autographe à {target}.",
    "Chuchote une blague à {target}.",
    "Tire une tête de mannequin et tiens-la 8 sec.",
    "Épelle ton prénom à l'envers.",
    "Choisis un DJ pour une musique.",
    "Fais la météo de la soirée.",
    "Fais une prédiction sur {target}.",
    "Fais une rime avec chaque mot pendant 15 sec.",
    "Raconte une habitude bizarre (inoffensive).",
    "Échange ton verre avec {target}.",
    "Fais le cri de victoire de ton équipe.",
    "Mime ta passion secrète.",
    "Donne un surnom à {target}.",
    "Complimente-toi sincèrement.",
    "Pose une question Soft à tout le monde.",
    "Fais un selfie de groupe (si OK).",
    "Décris ton plat préféré comme à MasterChef.",
    "Fais une passe de danse inventée.",
    "Explique ta journée en 3 émojis.",
    "Imite un influenceur.",
    "Fais un slow clap dramatique.",
    "Écris un message d'encouragement à {target}.",
    "Raconte une mini-victoire de la semaine.",
    "Propose un toast original.",
    "Choisis la prochaine catégorie.",
    "Distribue +1 point à quelqu'un.",
    "Respire, souris, profite (free card)."
  ];

  const Hot = [
    "Dévoile ton plus grand turn-on **non explicite**.",
    "Regarde {target} dans les yeux 10 sec sans rire.",
    "Donne un compliment audacieux à {target}.",
    "Décris ton rendez‑vous idéal en 20 sec.",
    "Envoie un emoji 🔥 à un ami au hasard (si OK).",
    "Fais un clin d’œil dramatique à {target}.",
    "Raconte un flirt embarrassant (soft).",
    "Donne un gage “séduisant” à {target} (soft).",
    "Imite une pub de parfum sexy.",
    "Fais une déclaration exagérée à {target}.",
    "Danse lente 8 sec avec consentement.",
    "Écris un pseudo de séduction pour toi.",
    "Choisis: vérité pimentée ou gage soft par {target}.",
    "Dis: \"Je suis irrésistible parce que…\"",
    "Raconte le date le plus drôle que tu imagines.",
    "Offre un massage des épaules (10 sec, si OK).",
    "Fais un toast sensuel au groupe.",
    "Décris un parfum qui te rend fou/folle.",
    "Inventez un code secret avec {target}.",
    "Fais un compliment sur le style de {target}.",
    "Imite une scène de film romantique.",
    "Chuchote quelque chose de gentil à {target}.",
    "Montre ta démarche la plus confiante.",
    "Propose un défi Hot au groupe (soft).",
    "Fais une pose magazine pendant 5 sec.",
    "Dis ta meilleure phrase d'accroche (drôle).",
    "Choisis deux personnes pour jouer à PFC.",
    "Rouge à lèvres imaginaire: applique-le en pro.",
    "Regard caméra et dis: “Bonsoir…”",
    "Laisse {target} choisir ta prochaine action.",
    "Écris une “note secrète” (bienveillante) à {target}.",
    "Raconte “le coup de foudre” le plus cliché.",
    "Choisis une musique 🔥 pour 20 sec.",
    "Demande à {target} son love language.",
    "Propose un mini jeu Hot acceptable.",
    "Fais une pub pour la soirée la plus sexy.",
    "Regarde {target} et dis 3 qualités à haute voix.",
    "Fixe un point et fais un sourire mystérieux.",
    "Choisis un duo ❤️ pour la prochaine carte.",
    "Fais un selfie “cover” avec {target} (si OK).",
    "Dessine un cœur dans l’air pour {target}.",
    "Compose un compliment poétique à {target}.",
    "Fais un toast à la plus belle rencontre.",
    "Raconte ton meilleur fou rire romantique.",
    "Imite cupidon en 5 sec.",
    "Pose une question spicy (soft) à {target}.",
    "Inventez un handshake flirt (soft) avec {target}.",
    "Choisis qui mérite +2 points pour le style.",
    "Dis: “Ce soir, je suis 🔥” et assume."
  ];

  const Ultra = [
    "Truth or Dare ++ : {target} choisit pour toi.",
    "Regard défi 15 sec avec {target}.",
    "Demande à {target} un défi audacieux (soft+).",
    "Impro de séduction (non explicite) 10 sec.",
    "Fais un toast “Ultra Spicy” au groupe.",
    "Twist: si tu refuses → 7 gorgées.",
    "Spin the bottle maintenant !",
    "PFC contre {target} → perdant boit 3.",
    "Échange de place avec {target} + pose photo.",
    "Donne 3 points à l’équipe adverse (mode équipe).",
    "Duo ❤️ obligatoire pour la prochaine carte.",
    "Gage musical: chante une note 🎶",
    "Choisis quelqu’un pour déclamer ton éloge.",
    "Invente un “challenge” pour tout le monde.",
    "Fais un regard “cinéma” caméra 5 sec.",
    "Les yeux fermés, pointe quelqu’un: +2 points.",
    "Choisis une personne pour un défi mystère.",
    "Shot Time immédiat (tout le monde trinque).",
    "Dévoile un secret spicy (non explicite).",
    "Choisis le prochain thème visuel.",
    "Parle en ASMR 10 sec au micro… imaginaire.",
    "Propose une règle jusqu’à la fin du tour.",
    "Le groupe choisit ta prochaine catégorie.",
    "Impose 2 gorgées à qui tu veux.",
    "Offre un compliment épicé à {target}.",
    "Désigne le/la plus audacieux·se → +3 points.",
    "Mini-débat: qui est le/la plus mystique ?",
    "Invente un cocktail à ton nom.",
    "Choisis un duo pour un défi commun.",
    "Écris un message mystérieux à toi-même.",
    "Fais semblant de gagner un award 🔥.",
    "Propose un Icebreaker surprenant.",
    "Joue les présentateurs 10 sec.",
    "Choisis 3 personnes: chacune +1 gorgée.",
    "Tout le monde se lève et crie “Noobs!”",
    "Le prochain refus double les gorgées.",
    "Décrète un “silence de 5 sec” collectif.",
    "Dessine dans l’air le logo de l’app.",
    "Lance un pierre-feuille-ciseaux général.",
    "Fais le meilleur toast de la soirée.",
    "Désigne un/une Joker (une relance gratuite).",
    "Mélange les équipes (mode équipe).",
    "Le groupe t’applaudit… ou pas 😉",
    "Choisis un thème pour 2 tours (ex: cinéma).",
    "Partage une reco film/série spicy (PG).",
    "Invente un nouveau geste de victoire.",
    "Désigne la ‘Reine/Roi’ provisoire (+2).",
    "Demande à {target} une vérité pimentée.",
    "Propose un mini-jeu éclair au hasard."
  ];

  if(!keepCustom) state.deck.Custom = JSON.parse(localStorage.getItem('customDeck')||'[]');
  state.deck.Soft = Soft;
  state.deck.Hot = Hot;
  state.deck.Ultra = Ultra;
}

// === Helpers ===
function rand(arr){ return arr[Math.floor(Math.random()*arr.length)]; }
function randomPlayer(){ if(!state.players.length) return null; return rand(state.players); }
function randomOtherThan(name){
  const list = state.players.filter(p=>p.name!==name);
  return list.length? rand(list): rand(state.players);
}
function sipsFor(cardCat){
  return Math.floor(Math.random()*6)+2; // 2..7
}

// === Render Players ===
function renderPlayers(){
  playersDiv.innerHTML = '';
  state.players.forEach((p,idx)=>{
    const div = document.createElement('div');
    div.className='player';
    div.innerHTML = `<span class="av">${p.avatar||'🙂'}</span><span>${p.name}</span>
      <button class="rm">×</button>`;
    div.querySelector('.rm').onclick=()=>{ state.players.splice(idx,1); save(); renderPlayers(); };
    playersDiv.appendChild(div);
  });
  updateTurn();
  save();
}
el('#addPlayer').onclick=()=>{
  const name = el('#playerName').value.trim();
  if(!name) return;
  const avatar = el('#playerAvatar').value.trim() || '🙂';
  state.players.push({name, avatar, team:null, points:0, sips:0});
  el('#playerName').value=''; el('#playerAvatar').value='';
  renderPlayers();
};

// === Modes ===
els('.mode').forEach(b=>b.addEventListener('click',()=>{
  els('.mode').forEach(x=>x.classList.remove('active'));
  b.classList.add('active');
  state.mode = b.dataset.mode;
  el('#teamRow').hidden = state.mode!=='teams';
  save();
  toast(`Mode: ${state.mode}`);
}));

// === Categories ===
els('.cat').forEach(b=>b.addEventListener('click',()=>{
  els('.cat').forEach(x=>x.classList.remove('active'));
  b.classList.add('active');
  state.currentCat = b.dataset.cat;
  catLabelEl.textContent = state.currentCat;
}));

el('#addCustom').onclick=()=>{
  const t = el('#customText').value.trim();
  if(!t) return;
  state.deck.Custom.push(t);
  localStorage.setItem('customDeck', JSON.stringify(state.deck.Custom));
  el('#customText').value='';
  toast('Ajouté à Custom ✓');
};

// === Turn handling ===
function updateTurn(){
  if(!state.players.length){ turnNameEl.textContent='—'; return; }
  const current = state.players[state.currentIndex % state.players.length];
  turnNameEl.textContent = `${current.avatar||'🙂'} ${current.name}`;
  pointsEl.textContent = current.points;
  sipsEl.textContent = current.sips;
}
function nextTurn(){
  state.currentIndex = (state.currentIndex+1) % state.players.length;
  updateTurn();
}

// === Draw card with flip animation ===
el('#drawBtn').onclick=()=>{
  if(!state.players.length) return toast('Ajoute des joueurs 🙂');
  const pool = state.deck[state.currentCat] || [];
  if(pool.length===0) return toast('Pas de cartes dans cette catégorie.');
  const current = state.players[state.currentIndex % state.players.length];
  const target = randomOtherThan(current.name);
  let text = rand(pool);
  text = text.replaceAll('{target}', `${target.avatar||'🙂'} ${target.name}`);
  state.lastCard = {text, cat: state.currentCat, sips:sipsFor(state.currentCat)};

  card.classList.remove('flip');
  sndClick.play().catch(()=>{});
  setTimeout(()=>{
    cardText.textContent = `${current.name}, ${text}\n(Refus → ${state.lastCard.sips} gorgées)`;
    card.classList.add('flip');
    confettiBurst(state.currentCat);
  },120);
};

el('#acceptBtn').onclick=()=>{
  if(!state.lastCard) return;
  const p = state.players[state.currentIndex % state.players.length];
  p.points += 2;
  sndPop.play().catch(()=>{});
  save(); updateTurn(); nextTurn();
};

el('#refuseBtn').onclick=()=>{
  if(!state.lastCard) return;
  const p = state.players[state.currentIndex % state.players.length];
  p.sips += state.lastCard.sips;
  p.points -= 1;
  save(); updateTurn(); nextTurn();
};

// === Minigames ===
el('#miniBtn').onclick=()=> openMini();

function openMini(){
  const body = el('#modalBody');
  body.innerHTML = `
    <h3>Minijeux</h3>
    <div class="row">
      <button class="secondary" id="bottle">🍾 Spin the bottle</button>
      <button class="secondary" id="pfc">✊✋✌️ PFC</button>
      <button class="secondary" id="music">🎶 Gage musical</button>
    </div>
    <div id="miniZone" style="margin-top:10px"></div>
  `;
  showModal();
  // handlers
  el('#bottle').onclick = bottleGame;
  el('#pfc').onclick = pfcGame;
  el('#music').onclick = musicGame;
}

function bottleGame(){
  const zone = el('#miniZone');
  zone.innerHTML = `
    <div style="display:flex;flex-direction:column;align-items:center;gap:10px">
      <div id="bottle" style="width:160px;height:40px;border-radius:20px;background:linear-gradient(90deg,#ff7aa7,#ff3ba5);transform-origin:50% 50%;box-shadow:0 10px 25px rgba(0,0,0,.3)"></div>
      <button class="primary" id="spin">Tourner</button>
      <div id="result"></div>
    </div>`;
  el('#spin').onclick = ()=>{
    const turns = Math.floor(Math.random()*4)+3;
    const deg = turns*360 + Math.floor(Math.random()*360);
    el('#bottle').style.transition='transform 1.5s cubic-bezier(.2,.8,.2,1)';
    el('#bottle').style.transform=`rotate(${deg}deg)`;
    setTimeout(()=>{
      const chosen = randomPlayer();
      el('#result').textContent = `→ ${chosen? chosen.avatar+' '+chosen.name : 'personne'}`;
    },1600);
  };
}

function pfcGame(){
  const a = randomPlayer(), b = randomOtherThan(a?.name||'');
  const zone = el('#miniZone');
  zone.innerHTML = `
    <div style="text-align:center">
      <div style="margin-bottom:8px">Duel: ${(a?a.avatar+' '+a.name:'?')} vs ${(b?b.avatar+' '+b.name:'?')}</div>
      <div class="row" style="justify-content:center">
        <button class="secondary" data-m="pierre">✊ Pierre</button>
        <button class="secondary" data-m="feuille">✋ Feuille</button>
        <button class="secondary" data-m="ciseaux">✌️ Ciseaux</button>
      </div>
      <div id="pfcOut" style="margin-top:10px"></div>
    </div>`;
  els('#miniZone [data-m]').forEach(btn=>btn.onclick=()=>{
    const moves = ['pierre','feuille','ciseaux'];
    const ai = moves[Math.floor(Math.random()*3)];
    const you = btn.dataset.m;
    const res = (you===ai)? 'Égalité': 
      (you==='pierre'&&ai==='ciseaux'||you==='feuille'&&ai==='pierre'||you==='ciseaux'&&ai==='feuille')? 'Gagné' : 'Perdu';
    el('#pfcOut').textContent = `${you} vs ${ai} → ${res}`;
  });
}

function musicGame(){
  const zone = el('#miniZone');
  zone.innerHTML = `
    <div style="text-align:center">
      <p>Chante une note 🎶 (10 sec). On te regarde !</p>
      <div class="eq">
        <span></span><span></span><span></span><span></span><span></span>
      </div>
    </div>`;
  const bars = els('.eq span');
  bars.forEach((b,i)=>{
    b.style.animation = `eq 1s ${i*0.1}s infinite`;
  });
}

const style = document.createElement('style');
style.textContent = `
.eq{display:flex;gap:6px;justify-content:center;margin-top:10px}
.eq span{width:6px;height:6px;background:var(--primary);display:inline-block;border-radius:3px}
@keyframes eq{0%,100%{height:6px}50%{height:22px}}
`;
document.head.appendChild(style);

// === Modal ===
const modal = el('#modal');
el('#closeModal').onclick=()=>hideModal();
function showModal(){ modal.hidden=false; }
function hideModal(){ modal.hidden=true; }

// === Confetti ===
function resizeCanvas(){ confettiCanvas.width=innerWidth; confettiCanvas.height=innerHeight; }
window.addEventListener('resize', resizeCanvas);
function confettiBurst(cat){
  const colors = {
    Soft: ['#a0a0ff','#ff9bd1','#9be7ff'],
    Hot: ['#ff3ba5','#ff9b9b','#ffd166'],
    Ultra:['#ffd166','#ff3b3b','#fff06a']
  }[cat]||['#fff'];
  const pieces = 100;
  const arr = [];
  for(let i=0;i<pieces;i++){
    arr.push({
      x: confettiCanvas.width/2,
      y: confettiCanvas.height/2,
      vx: (Math.random()-0.5)*6,
      vy: (Math.random()-1.2)*8,
      g: .15+Math.random()*.2,
      c: colors[i%colors.length],
      s: 2+Math.random()*3,
      a: 1
    });
  }
  let t=0;
  function tick(){
    ctx.clearRect(0,0,confettiCanvas.width,confettiCanvas.height);
    arr.forEach(p=>{
      p.vy+=p.g; p.x+=p.vx; p.y+=p.vy; p.a-=.007;
      ctx.globalAlpha = Math.max(p.a,0);
      ctx.fillStyle = p.c;
      ctx.fillRect(p.x,p.y,p.s,p.s*2);
    });
    ctx.globalAlpha=1;
    t++;
    if(t<180) requestAnimationFrame(tick);
  }
  tick();
}

// === Shot Timer ===
el('#startTimer').onclick=()=>{
  const m = parseInt(el('#shotEvery').value||'0',10);
  if(!m){ toast('Choisis une durée (min)'); return; }
  if(state.timer.interval) clearInterval(state.timer.interval);
  state.timer.minutes = m;
  state.timer.nextAt = Date.now() + m*60000;
  state.timer.interval = setInterval(timerTick, 500);
  toast('Shot timer lancé ⏱️');
};
el('#stopTimer').onclick=()=>{
  if(state.timer.interval) clearInterval(state.timer.interval);
  state.timer.interval=null; el('#timerLeft').textContent='';
  toast('Shot timer stoppé');
};
function timerTick(){
  const left = state.timer.nextAt - Date.now();
  if(left<=0){
    toast('SHOT TIME 🍻 Tout le monde boit !');
    confettiBurst('Ultra');
    state.timer.nextAt = Date.now() + state.timer.minutes*60000;
  }else{
    const s = Math.ceil(left/1000);
    el('#timerLeft').textContent = `Prochain shot dans ${Math.floor(s/60)}:${(''+(s%60)).padStart(2,'0')}`;
  }
}

// === Stats ===
el('#endGame').onclick=()=>{
  if(!state.players.length) return;
  const sorted = [...state.players].sort((a,b)=>b.points-a.points);
  const king = sorted[0];
  const bigDrinker = [...state.players].sort((a,b)=>b.sips-a.sips)[0];
  const spicy = king; // simple proxy
  el('#stats').innerHTML = `
    <div>👑 Roi/Reine: <b>${king.avatar} ${king.name}</b> (${king.points} pts)</div>
    <div>🍺 Plus gros buveur: <b>${bigDrinker.avatar} ${bigDrinker.name}</b> (${bigDrinker.sips} gorgées)</div>
  `;
  toast('Fin de partie • GG !');
};

// === Toast ===
let toastEl;
function toast(msg){
  if(!toastEl){
    toastEl = document.createElement('div');
    toastEl.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:20px;background:#11182a;border:1px solid #2a2a4e;color:#fff;padding:10px 14px;border-radius:12px;box-shadow:0 10px 25px rgba(0,0,0,.4);z-index:20';
    document.body.appendChild(toastEl);
  }
  toastEl.textContent = msg;
  toastEl.style.opacity='1';
  setTimeout(()=>toastEl.style.opacity='0', 1800);
}

// === Turn init ===
updateTurn();

// === Install/PWA ===
let deferredPrompt=null;
window.addEventListener('beforeinstallprompt',(e)=>{ e.preventDefault(); deferredPrompt = e; el('#installBtn').style.display='inline-block'; });
el('#installBtn').onclick=async()=>{
  if(!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt=null;
  el('#installBtn').style.display='none';
};
if('serviceWorker' in navigator){ navigator.serviceWorker.register('sw.js'); }

// === Reset ===
el('#resetBtn').onclick=()=>{
  if(confirm('Tout réinitialiser ?')){
    localStorage.clear(); location.reload();
  }
};
