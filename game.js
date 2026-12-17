"use strict";
const sets = {
  animals:[["🐱","貓","cat"],["🐶","狗","dog"],["🐰","兔仔","rabbit"],["🐘","大象","elephant"],["🐒","馬騮","monkey"],["🦊","狐狸","fox"],["🐼","熊貓","panda"],["🦆","鴨仔","duck"]],
  foods:[["🍎","蘋果","apple"],["🍌","香蕉","banana"],["🍉","西瓜","watermelon"],["🍇","提子","grapes"],["🍓","士多啤梨","strawberry"],["🍚","飯","rice"],["🥚","雞蛋","egg"],["🍊","橙","orange"]],
  stationery:[["✏️","鉛筆","pencil"],["🖊️","原子筆","ballpoint-pen"],["📏","間尺","ruler"],["✂️","鉸剪","scissors"],["📒","簿","notebook"],["📎","萬字夾","paper-clip"],["🖍️","蠟筆","crayon"],["eraser-icon","擦膠","eraser"]],
  places:[["🌳","公園","park"],["🏫","學校","school"],["🏡","屋企","home"],["🏥","醫院","hospital"],["📚","圖書館","library"],["🏖️","沙灘","beach"],["🛝","遊樂場","playground"],["🚉","火車站","train-station"]],
  colours:[["#de323f","紅色","red"],["#2865d5","藍色","blue"],["#f6d52d","黃色","yellow"],["#27a357","綠色","green"],["#f28a26","橙色","orange-colour"],["#9d58cb","紫色","purple"],["#ef86ab","粉紅色","pink"],["#fff","白色","white"]],
  jobs:[["🩺","醫生","doctor"],["🧑‍⚕️","護士","nurse"],["🧑‍🏫","老師","teacher"],["🧑‍🚒","消防員","firefighter"],["👮","警察","police-officer"],["🧑‍🍳","廚師","chef"],["🧑‍✈️","機師","pilot"],["🧑‍🌾","農夫","farmer"]]
};
function shuffle(arr,rng=Math.random){
  const out=arr.slice();
  for(let i=out.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[out[i],out[j]]=[out[j],out[i]];}
  return out;
}
function deckFor(theme,n,rng=Math.random){
  const chosen=shuffle(sets[theme],rng).slice(0,n);
  return shuffle([...chosen,...chosen],rng);
}
function makeVoiceSelector(synth){
  const femaleVoice = /sin[ -]?ji|hiu[ -]?(maan|gaai)|曉曼|曉佳|樂怡|lok[ -]?yi|female|woman/i;
  const maleVoice = /wan[ -]?lung|雲龍|\bmale\b|\bman\b/i;
  const voiceName=v=>(v.name || "") + " " + (v.voiceURI || "");
  function quality(v){
    const name = voiceName(v);
    return (femaleVoice.test(name)?30:0)+(/premium/i.test(name)?8:/enhanced/i.test(name)?6:0)
      + (/sin[ -]?ji/i.test(name)?2:0) + (v.default?1:0);
  }
  return function selectVoice(){
    try {
      return synth?.getVoices().filter(v=>v.localService===true&&
        (/^(yue(?:-|$)|zh[-_]HK(?:-|$))/i.test(v.lang)||/Cantonese|Sin[- ]?ji/i.test(v.name)) &&
        !maleVoice.test(voiceName(v)) && femaleVoice.test(voiceName(v)))
        .sort((a,b)=>quality(b)-quality(a))[0];
    } catch { return undefined; }
  };
}
if(typeof module!=="undefined")module.exports={sets,deckFor,makeVoiceSelector};
if(typeof document!=="undefined") run();
function drawSymbol(node, icon, shown){
  if(!shown){node.textContent="✦";return;}
  if(icon.startsWith("#")) {
    node.classList.add("swatch");node.style.backgroundColor=icon;return;
  }
  if(icon==="eraser-icon") {node.classList.add("eraser");return;}
  node.textContent=icon;
}
function run(){
  const el=id=>document.getElementById(id);
  const synth=window.speechSynthesis;
  let state, sound=true, player=null, voice=null, backupMode=false;
  const getVoice=makeVoiceSelector(synth);
  const note=el("voice-note"), stockNote=note.textContent;
  const apple=/iPad|iPhone|iPod|Macintosh/i.test(window.navigator?.userAgent || "");
  const deadline=Date.now()+(apple?4500:1500);
  let waiting=!!(synth&&window.SpeechSynthesisUtterance&&!getVoice());
  let poll;
  function refreshVoice(){
    clearTimeout(poll);
    const native=getVoice();
    waiting=!native&&!!(synth&&window.SpeechSynthesisUtterance)&&Date.now()<deadline;
    if(waiting)poll=setTimeout(refreshVoice,100);
    el("backup").hidden=!sound||waiting||(!backupMode&&!!(native||voice));
    el("backup").textContent=backupMode?"Use device voice":"Use backup audio";
    el("hear").disabled=!sound||!state?.last||!(backupMode||native||voice);
    note.textContent=!sound?stockNote : waiting?"Getting the Cantonese voice ready…":
      backupMode?"Using built-in Cantonese audio, not the iPad voice.":(native||voice)?stockNote:
      "The Number Quest voice isn’t available in this browser. You can keep playing or turn on backup audio.";
    if(state)render();
  }
  synth?.addEventListener?.("voiceschanged",refreshVoice);
  function stopAudio(){
    if(player){player.pause();player=null;}
    try{synth?.cancel();}catch{}
  }
  function speak(card){
    if(!sound)return;
    stopAudio();
    if(backupMode){
      player=new Audio("audio/"+card[2]+".mp3");
      player.play().catch(()=>{});
      return;
    }
    voice=voice||getVoice();
    if(!voice||!window.SpeechSynthesisUtterance){refreshVoice();return;}
    const u=new SpeechSynthesisUtterance(card[1]);u.voice=voice;u.lang=voice.lang;u.rate=.9;
    u.onerror=e=>{if(e.error!=="canceled"&&e.error!=="interrupted"&&sound&&state.last===card){
      note.textContent="Tap Hear last word to try the Cantonese voice again.";
    }};
    try{synth.speak(u);}catch{note.textContent="Tap Hear last word to try the Cantonese voice again.";}
  }
  function start(){
    if(state)clearTimeout(state.timer);
    stopAudio();voice=null;
    const n=Number(el("pairs").value);
    state={n,deck:deckFor(el("theme").value,n),first:null,open:new Set(),matched:new Set(),turns:0,locked:false,timer:0,last:null};
    const b=el("board");
    b.replaceChildren(...state.deck.map((card,i)=>{
      const btn=document.createElement("button");btn.type="button";btn.className="card";
      btn.addEventListener("click",()=>flip(i));
      return btn;
    }));
    el("status").textContent="Pick a card to begin.";el("done").hidden=true;el("hear").disabled=true;
    refreshVoice();
  }
  function render(){
    const s=state;const b=el("board");
    [...b.children].forEach((button,i)=>{
      const card=s.deck[i], matched=s.matched.has(i), shown=matched||s.open.has(i);
      button.dataset.show=String(shown);button.dataset.match=String(matched);
      button.setAttribute("aria-label",shown?(matched?"Matched: ":"Face up: ")+card[2].replace(/-/g," "):"Face-down card "+(i+1));
      button.setAttribute("aria-disabled",String(matched||s.locked||(waiting&&sound)));
      if(button.dataset.face!==String(shown)){
        button.dataset.face=String(shown);
        const symbol=document.createElement("span");symbol.className="symbol";symbol.setAttribute("aria-hidden","true");drawSymbol(symbol,card[0],shown);
        button.replaceChildren(symbol);
        if(shown){const word=document.createElement("span");word.className="word";word.lang="yue-HK";word.textContent=card[1];button.append(word);}
      }
    });
    el("progress").textContent=(s.matched.size/2)+" / "+s.n+" pairs";
    el("moves").textContent=s.turns+(s.turns===1?" turn":" turns");
  }
  function flip(i){
    const s=state;
    if((waiting&&sound)||s.locked||s.matched.has(i)||s.open.has(i))return;
    const card=s.deck[i];s.open.add(i);s.last=card;el("hear").disabled=!sound||!(backupMode||voice||getVoice());speak(card);
    if(s.first===null){s.first=i;el("status").textContent="Find its match.";render();return;}
    const first=s.first;s.turns++;s.first=null;
    if(s.deck[first]===card){
      s.matched.add(first);s.matched.add(i);s.open.clear();
      if(s.matched.size===s.deck.length){
        el("status").textContent="Round complete!";
        el("result").textContent="You found all "+s.n+" pairs in "+s.turns+" turns!";
        el("done").hidden=false;
      }else el("status").textContent="You found a match!";
    }else{
      s.locked=true;el("status").textContent="Not a pair. Try again!";
      s.timer=setTimeout(()=>{if(state!==s)return;s.open.clear();s.locked=false;render();},950);
    }
    render();
  }
  el("new").addEventListener("click",start);el("again").addEventListener("click",()=>{start();el("board").firstElementChild.focus();});
  el("theme").addEventListener("change",start);el("pairs").addEventListener("change",start);
  el("hear").addEventListener("click",()=>{if(state.last)speak(state.last);});
  el("sound").addEventListener("click",()=>{sound=!sound;el("sound").setAttribute("aria-pressed",String(sound));el("sound").textContent=sound?"🔊 Sound on":"Sound off";if(!sound)stopAudio();refreshVoice();});
  el("backup").addEventListener("click",()=>{backupMode=!backupMode;voice=null;stopAudio();refreshVoice();if(state.last&&sound)speak(state.last);});
  start();
}
