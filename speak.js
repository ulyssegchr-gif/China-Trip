/* Listen: a small button beside each Chinese word on "The trip" page reads it aloud with the device's own voice
   (Mandarin, or Cantonese for the Cantonese column). Nothing is downloaded: it uses the voices already on the phone
   or computer. Where a device has no voice for a language, the button says so instead of reading it wrongly. */
(function(){
const EN=window.TRIP_LANG==='en';
const ok='speechSynthesis' in window&&'SpeechSynthesisUtterance' in window;
// the words of the phrase table, row by row: Mandarin (simplified) and Cantonese (traditional)
const ROWS=[['你好','你好'],['谢谢','唔該'],['再见','再見'],['干杯','飲勝']];
const SPK='<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18.2 6.6a7.6 7.6 0 0 1 0 10.8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
const NOVOICE=EN?{'zh-CN':'No Mandarin voice on this device','zh-HK':'No Cantonese voice on this device'}:{'zh-CN':'Pas de voix mandarin sur cet appareil','zh-HK':'Pas de voix cantonaise sur cet appareil'};
const LISTEN=EN?'Listen':'Écouter';
// the best voice the device has for this language: a premium, enhanced or online (Google, Microsoft "Natural") voice before the basic one
const RANK=v=>(/premium/i.test(v.name)?50:0)+(/enhanced|améliorée|neural|natural|natürlich/i.test(v.name)?40:0)+(/google|microsoft/i.test(v.name)?30:0)+(v.localService===false?10:0);
function voice(lang){const vs=speechSynthesis.getVoices(),code=v=>v.lang.replace('_','-').toLowerCase();
  const cant=v=>code(v)==='zh-hk'||code(v).startsWith('yue')||/cantonese|粤|粵/i.test(v.name);
  const pool=lang==='zh-HK'?vs.filter(cant):vs.filter(v=>(code(v)==='zh-cn'||code(v)==='cmn-cn'||code(v)==='zh'||code(v)==='zh-hans'||(code(v).startsWith('zh-')&&code(v)!=='zh-tw'))&&!cant(v));
  return pool.sort((a,b)=>RANK(b)-RANK(a))[0];}
const live=[];   // keeps each utterance alive until it ends (Chrome can otherwise drop it half-way)
function say(btn){if(!ok)return;const lang=btn.dataset.lang,v=voice(lang);
  if(!v&&speechSynthesis.getVoices().length){btn.classList.add('nov');btn.dataset.tip=NOVOICE[lang];setTimeout(()=>btn.classList.remove('nov'),3200);return;}
  const u=new SpeechSynthesisUtterance(btn.dataset.say);u.lang=lang;if(v)u.voice=v;u.rate=.9;u.pitch=1;u.volume=1;
  document.querySelectorAll('.say.on').forEach(b=>b.classList.remove('on'));btn.classList.add('on');
  u.onend=u.onerror=()=>{btn.classList.remove('on');live.splice(live.indexOf(u),1);};live.push(u);
  // a word tapped while another is still being read: stop that one first, then speak a moment later
  // (cancel followed at once by speak makes some browsers skip the new word)
  if(speechSynthesis.speaking||speechSynthesis.pending){speechSynthesis.cancel();setTimeout(()=>{speechSynthesis.resume();speechSynthesis.speak(u);},120);}
  else{speechSynthesis.resume();speechSynthesis.speak(u);}}
const B=(zh,lang)=>`<button type="button" class="say" data-say="${zh}" data-lang="${lang}" lang="${lang}" aria-label="${LISTEN} : ${zh}">${SPK}<span>${zh}</span></button>`;
function decorate(root){if(!ok||!root)return;
  const t=root.querySelector('table.phrases');
  if(t)t.querySelectorAll('tbody tr').forEach((tr,i)=>{const r=ROWS[i];if(!r)return;
    tr.querySelectorAll('td').forEach((td,j)=>{const b=td.querySelector('b');if(b&&r[j])b.insertAdjacentHTML('afterend',B(r[j],j?'zh-HK':'zh-CN'));});});
  root.addEventListener('click',e=>{const b=e.target.closest('.say');if(b)say(b);});
  speechSynthesis.getVoices();   // some browsers load their voices on the first ask
}
window.TripSpeak={decorate};
})();
