const dialogues = [
"يلا، لازمني نوصل للفاك قبل الثمانية ونص.",
"يا ولدي، وقتاش باش يجي المترو؟",
"هيا نجرب وصلني، نشوف وقتاش يجي.",
"آه باهي، مازال ستة دقايق برك!",
"الحمد لله، المترو جا في الوقت!",
"نعاون الناس ونربح نقاط زادة!",
"وصلت قبل الكور! يعطيك الصحة وصلني."
];
const step = document.querySelector('.step');
const controls = document.querySelector('.controls');
const play = document.getElementById('play');
const pause = document.getElementById('pause');
const restart = document.getElementById('restart');
const audio = new Audio(); audio.preload = 'auto'; audio.volume = .9;
let enabled = true, index = -1, phase = 'done', running = false;
window.wselniSlimSpeaking = false;
const bubble = document.createElement('div');
bubble.dir = 'rtl';
bubble.style.cssText = 'position:absolute;top:65px;left:50%;transform:translateX(-50%);width:max-content;max-width:75%;padding:15px 22px;background:#fff;border:2px solid #087e70;border-radius:18px;color:#153c34;font-size:18px;font-weight:bold;text-align:center;z-index:25;pointer-events:none;display:none';
document.getElementById('scene-container').append(bubble);
function speech(active) {
    window.wselniSlimSpeaking = active && phase === 'slim' && enabled && running;
    bubble.textContent = dialogues[index] || '';
    bubble.style.display = window.wselniSlimSpeaking ? 'block' : 'none';
}
let ctx, urban, metro, master;
function initSound() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!ctx) {
        ctx = new AC(); master = ctx.createGain(); master.connect(ctx.destination);
        const buffer = ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate);
        const data = buffer.getChannelData(0); let v=0;
        for(let i=0;i<data.length;i++){v=(v+(Math.random()*2-1)*.035)/1.035;data[i]=v*3;}
        const source=ctx.createBufferSource(); source.buffer=buffer; source.loop=true;
        const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=850;
        urban=ctx.createGain();urban.gain.value=0;source.connect(filter);filter.connect(urban);urban.connect(master);source.start();
        const motor=ctx.createOscillator();motor.type='triangle';motor.frequency.value=52;
        metro=ctx.createGain();metro.gain.value=0;motor.connect(metro);metro.connect(master);motor.start();
    }
    ctx.resume().catch(console.warn);
}
function ambience(){if(!ctx)return;const t=ctx.currentTime;master.gain.setTargetAtTime(enabled?1:0,t,.04);urban.gain.setTargetAtTime(running?.10:0,t,.15);metro.gain.setTargetAtTime(running&&index===4?.025:0,t,.15);}
function tone(hz,delay=0){if(!ctx||!enabled)return;const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay;o.frequency.value=hz;g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.06,t+.025);g.gain.exponentialRampToValueAtTime(.001,t+.18);o.connect(g);g.connect(master);o.start(t);o.stop(t+.2);}
function sceneIndex(){return Math.max(0,Math.min(6,Number(step.textContent.match(/\d+/)?.[0]||1)-1));}
function resume(){if(enabled&&running&&phase!=='done')audio.play().catch(console.warn);}
function load(i){audio.pause();speech(false);index=i;phase='narrator';audio.src=`assets/audio/scene${i+1}.aiff`;if(running&&(i===2||i===3)){tone(660);tone(880,.13);}resume();ambience();}
function advance(){if(phase==='narrator'){phase='slim';audio.src=`assets/audio/slim${index+1}.mp3`;resume();}else{phase='done';speech(false);}}
audio.addEventListener('ended',advance);
audio.addEventListener('error',()=>{console.warn('Audio absent:',audio.src);advance();});
audio.addEventListener('playing',()=>speech(true));
for(const event of ['pause','waiting','emptied','ended','error'])audio.addEventListener(event,()=>speech(false));
const button=document.createElement('button');button.type='button';button.textContent='🔊 Son activé';button.style.cssText='grid-column:1/-1;padding:13px;border:1px solid #dce7df;border-radius:10px;background:#e0f0e7;color:#087e70;font-weight:bold;cursor:pointer';controls.append(button);
button.onclick=()=>{initSound();enabled=!enabled;button.textContent=enabled?'🔊 Son activé':'🔇 Son désactivé';if(enabled)resume();else{audio.pause();speech(false);}ambience();};
function sync(){running=!pause.disabled;const i=sceneIndex();if(i!==index)load(i);if(running)resume();else{audio.pause();speech(false);}ambience();}
play.addEventListener('click',()=>{initSound();sync();});
pause.addEventListener('click',()=>{running=false;audio.pause();speech(false);ambience();});
restart.addEventListener('click',()=>{running=false;audio.pause();index=-1;phase='done';speech(false);ambience();});
new MutationObserver(sync).observe(step,{childList:true,characterData:true,subtree:true});
new MutationObserver(sync).observe(pause,{attributes:true,attributeFilter:['disabled']});
const points=document.getElementById('wselni-points');
if(points){let previous=Number(points.textContent);new MutationObserver(()=>{const n=Number(points.textContent);if(n>previous){[523,659,784,1047].forEach((f,i)=>tone(f,i*.13));}previous=n;}).observe(points,{childList:true,characterData:true,subtree:true});}
console.log('WSELNI audio final chargé');
