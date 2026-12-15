const $=id=>document.getElementById(id);
const data=JSON.parse($('presentation-data').textContent);
const slides=[...document.querySelectorAll('.slide')];
let index=0;
const total=slides.length;
const dialogs=[$('zoomDialog'),$('videoDialog'),$('notesDialog'),$('helpDialog')];
const demos=[
 {src:'media/demo-4.mp4',poster:'media/free-run.jpg',title:'무작정 달리기'},
 {src:'media/demo-3.mp4',poster:'media/route.jpg',title:'코스 정하기'},
 {src:'media/demo-2.mp4',poster:'media/replay.jpg',title:'기록 리플레이'},
 {src:'media/demo-1.mp4',poster:'media/coach.jpg',title:'AI 러닝 코치'},
];
const sections=['프로젝트 소개','주요 기능 시연','플랫폼 아키텍처','계획과 구현 비교','기능별 처리 흐름','실시간 러닝 데이터 흐름','AI 코치 데이터 흐름','원본 기록을 보존한 리플레이','배운 점과 느낀 점'];

function resize(){document.documentElement.style.setProperty('--scale',Math.min(innerWidth/1600,innerHeight/900));if($('zoomDialog').open)fitZoom();}
function refreshNotes(){
 const note=data.notes[index];$('notesTitle').textContent=`${String(index+1).padStart(2,'0')} ${slides[index].dataset.title}`;$('notesTime').textContent=`예상 설명 ${note.time} · 총 ${total}장`;$('notesScript').textContent=note.text;
 $('notesSources').replaceChildren(...note.sources.map(source=>{const li=document.createElement('li');li.textContent=source;return li;}));
 $('notesPrev').disabled=index===0;$('notesNext').disabled=index===total-1;
 document.querySelector('.notes-body').scrollTop=0;
}
function activate(next){
 index=next;
 slides.forEach((s,i)=>{s.classList.toggle('active',i===next);s.inert=i!==next;});
 const dark=slides[next].dataset.theme==='dark';$('deck').classList.toggle('is-dark',dark);document.body.dataset.theme=dark?'dark':'light';
 $('counter').innerHTML=`${String(index+1).padStart(2,'0')} <small>/ ${String(total).padStart(2,'0')}</small>`;$('sectionName').textContent=sections[index];$('deckProgress').style.width=`${(index+1)/total*100}%`;
 $('prevButton').disabled=index===0;$('nextButton').disabled=index===total-1;
 $('announcement').textContent=`${index+1} / ${total} ${slides[index].dataset.title}`;document.title=`RunToDo · ${slides[index].dataset.title}`;
 if(index!==1)$('demoVideo').pause();else $('demoVideo').play().catch(()=>{});
 if(slides[index].classList.contains('replay-story'))$('replayTechVideo').play().catch(()=>{});else $('replayTechVideo').pause();
 if($('notesDialog').open)refreshNotes();
}
function go(next){next=Math.max(0,Math.min(total-1,next));activate(next);history.replaceState(null,'',`#${next+1}`);}

let demoIndex=0;
function chooseDemo(next,autoplay=true){
 demoIndex=next;const selected=demos[next],video=$('demoVideo');
 video.pause();video.src=selected.src;video.poster=selected.poster;video.setAttribute('aria-label',selected.title+' 앱 시연');video.load();
 document.querySelectorAll('[data-demo]').forEach((b,i)=>{b.classList.toggle('selected',i===next);b.setAttribute('aria-selected',i===next);});
 if(autoplay&&index===1)video.play().catch(()=>{});
}
function time(t){return `${Math.floor((t||0)/60)}:${String(Math.floor((t||0)%60)).padStart(2,'0')}`;}
const video=$('demoVideo');
function mediaStatus(){if(Number.isFinite(video.duration)){$('demoSeek').value=String(video.currentTime/video.duration*1000);$('demoTime').textContent=`${time(video.currentTime)} / ${time(video.duration)}`;}$('demoPlay').textContent=video.paused?'▶':'Ⅱ';}
['timeupdate','loadedmetadata','play','pause'].forEach(event=>video.addEventListener(event,mediaStatus));
document.querySelectorAll('[data-demo]').forEach(b=>b.addEventListener('click',()=>chooseDemo(Number(b.dataset.demo))));
document.querySelectorAll('[data-open-demo]').forEach(b=>b.addEventListener('click',()=>{chooseDemo(Number(b.dataset.openDemo),false);go(1);}));
$('demoPlay').onclick=()=>video.paused?video.play().catch(()=>{}):video.pause();
$('demoSeek').oninput=()=>{if(Number.isFinite(video.duration))video.currentTime=Number($('demoSeek').value)/1000*video.duration;};
$('demoSpeed').onclick=()=>{video.playbackRate=video.playbackRate===1?.5:video.playbackRate===.5?2:1;$('demoSpeed').textContent=`${video.playbackRate}×`;};
let expandedVideoOwner=video;
function expandVideo(owner,title){
 owner.pause();expandedVideoOwner=owner;$('videoTitle').textContent=title;const expanded=$('expandedVideo');expanded.src=owner.currentSrc||owner.src;expanded.onloadedmetadata=()=>{expanded.currentTime=owner.currentTime;expanded.play().catch(()=>{});};$('videoDialog').showModal();
}
$('demoExpand').onclick=()=>expandVideo(video,demos[demoIndex].title);
$('videoDialog').addEventListener('close',()=>{const expanded=$('expandedVideo');expanded.pause();if(Number.isFinite(expanded.currentTime))expandedVideoOwner.currentTime=expanded.currentTime;const visible=expandedVideoOwner===video?index===1:slides[index].classList.contains('replay-story');if(visible)expandedVideoOwner.play().catch(()=>{});});


function selectComparison(key){
 const body=$('comparisonBody');body.innerHTML=data.comparison[key].map(row=>`<tr><td>${row[0]}</td><td>${row[1]}</td><td>${row[2]}</td></tr>`).join('');
 document.querySelectorAll('[data-compare]').forEach(b=>{const active=b.dataset.compare===key;b.classList.toggle('selected',active);b.setAttribute('aria-selected',active);});
}
document.querySelectorAll('[data-compare]').forEach(b=>b.onclick=()=>selectComparison(b.dataset.compare));selectComparison('features');
const flowData={
 'auth-route':{title:'로그인과 코스 조회',caption:'카카오 토큰과 우리 JWT, 지도 표시와 경로 탐색의 역할을 구분합니다'},
 'record-share':{title:'러닝 기록과 선택 공개',caption:'기기 원본과 서버 최종 저장을 연결하고, 공개는 사용자가 선택한 기록에만 적용합니다'},
 'coach-weather':{title:'AI 코치 RAG와 홈 날씨',caption:'관련 지식 검색과 답변 생성을 연결합니다. 날씨의 마지막 성공 값은 앱에서 관리합니다'},
};
document.querySelectorAll('[data-flow]').forEach(b=>b.onclick=()=>{const key=b.dataset.flow,info=flowData[key];$('flowImage').src=`assets/${key}.svg`;$('flowImage').alt=info.title;$('flowZoom').dataset.zoom=`assets/${key}.svg`;$('flowZoom').dataset.caption=info.title;$('flowTakeaway').textContent=info.caption;document.querySelectorAll('[data-flow]').forEach(t=>{const active=t===b;t.classList.toggle('selected',active);t.setAttribute('aria-selected',active);});});

const stepCells=[
 ['swift','local-file','local-log','live-http','run-live-api'],
 ['swift','run-live-api','live-http','private-publish','private-topic','private-consume','private-db','ack-detail'],
 ['run-live-api','public-publish','public-topic','public-consume','map-live','redis-write','redis'],
 ['map-live','redis-write','redis','redis-poll','map-ws','viewer'],
 ['swift','local-log','local-file','final-http','final-api','final-save','final-db'],
];
const captions=[
 'Swift는 기기 원본을 기록하면서 HTTP로 run-service에 전송합니다',
 '개인 배치는 Kafka를 거쳐 DB에 누적됩니다. 202 응답은 Kafka 수신 확인입니다',
 '동의 이후의 공개 위치만 별도 토픽으로 전달하고, Map이 Redis 상태를 갱신합니다',
 'Map은 공유 Redis를 조회해 주변 러너와 선택 경로의 변경을 WebSocket으로 전달합니다',
 '종료 시 전체 JSON으로 기록을 확정하고 누락을 보완한 뒤 임시 기록을 정리합니다',
];
function selectStep(step){
 const selected=new Set(step>=0?stepCells[step]:[]);
 $('liveNative').querySelectorAll('[data-cell-id]').forEach(g=>{const id=g.dataset.cellId;if(id==='0'||id==='1')return;const active=step<0||selected.has(id)||id.endsWith('-head');g.style.opacity=active?'1':'.23';g.classList.toggle('step-glow',step>=0&&selected.has(id));});
 document.querySelectorAll('[data-step]').forEach(b=>{const active=Number(b.dataset.step)===step;b.classList.toggle('selected',active);b.setAttribute('aria-selected',active);});
 $('stepCaption').textContent=step<0?'개인 기록 누적·선택적 위치 공유·최종 저장을 분리한 전체 데이터 흐름':captions[step];
}
document.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>selectStep(Number(b.dataset.step)));$('showAllSteps').onclick=()=>selectStep(-1);selectStep(0);

const coachStepCells=[
 ['knowledge','document-embedding','vector-store','knowledge-load','vector-add'],
 ['question-app','question-http','coach-api','authorized-question'],
 ['rag-search','vector-store','vector-search','retrieved-context','search-rule'],
 ['rag-search','retrieved-context','prompt-context','chat-memory','memory-read','groq-model','model-call'],
 ['groq-model','prompt-context','memory-save','chat-memory','answer-http','answer-label','answer-app','memory-rule'],
];
const coachCaptions=[
 '서버 시작 시 러닝 지식을 Ollama bge-m3로 임베딩하고 pgvector에 저장합니다',
 '질문과 JWT를 보내면 Coach Service가 사용자를 확인하고 대화를 생성하거나 소유권을 검사합니다',
 '현재 질문을 임베딩해 pgvector에서 유사도 0.4 이상인 문서를 최대 3개 검색합니다',
 '질문·검색 문서·최근 대화를 Groq 모델에 전달해 답변을 생성합니다',
 '질문·답변을 메모리에 저장하고 sessionId와 답변을 반환해 같은 대화를 이어갑니다',
];
function selectCoachStep(step){
 const selected=new Set(step>=0?coachStepCells[step]:[]);
 $('coachNative').querySelectorAll('[data-cell-id]').forEach(g=>{const id=g.dataset.cellId;if(id==='0'||id==='1')return;const active=step<0||selected.has(id)||id.endsWith('-head');g.style.opacity=active?'1':'.23';g.classList.toggle('step-glow',step>=0&&selected.has(id));});
 document.querySelectorAll('[data-coach-step]').forEach(b=>{const active=Number(b.dataset.coachStep)===step;b.classList.toggle('selected',active);b.setAttribute('aria-selected',active);});
 $('coachStepCaption').textContent=step<0?'지식 준비 → 질문·인증 → 문서 검색 → 답변 생성 → 메모리 저장·응답':coachCaptions[step];
}
document.querySelectorAll('[data-coach-step]').forEach(b=>b.onclick=()=>selectCoachStep(Number(b.dataset.coachStep)));$('showAllCoachSteps').onclick=()=>selectCoachStep(-1);selectCoachStep(0);
function selectReplayStory(i){
 const item=data.replayStories[i];$('replayProblem').textContent=item.problem;$('replayBeforeCode').textContent=item.beforeCode;$('replayAfterImage').src=`assets/code/${item.afterImage}.png`;$('replayAfterImage').alt=item.afterCaption;$('replayAfterZoom').dataset.zoom=`assets/code/${item.afterImage}.png`;$('replayAfterZoom').dataset.caption=item.afterCaption;$('replayCodeCaption').textContent=item.codeCaption;$('replayOutcomeLabel').textContent=item.outcomeLabel;$('replayRule').textContent=item.rule;
}
selectReplayStory(0);
const replayTechVideo=$('replayTechVideo');

let zoom=1,fitWidth=0;
function paintZoom(){const image=$('zoomImage');image.style.width=`${fitWidth*zoom}px`;image.style.height='auto';$('zoomLevel').textContent=`${Math.round(zoom*100)}%`;}
function fitZoom(){const img=$('zoomImage'),vp=$('zoomViewport');if(!img.naturalWidth)return;fitWidth=Math.min(vp.clientWidth-56,(vp.clientHeight-56)*img.naturalWidth/img.naturalHeight);zoom=1;paintZoom();vp.scrollTo(0,0);}
function changeZoom(factor){const vp=$('zoomViewport'),old=zoom;zoom=Math.max(.5,Math.min(5,zoom*factor));paintZoom();vp.scrollLeft=(vp.scrollLeft+vp.clientWidth/2)*(zoom/old)-vp.clientWidth/2;vp.scrollTop=(vp.scrollTop+vp.clientHeight/2)*(zoom/old)-vp.clientHeight/2;}
function openZoom(src,caption){$('zoomTitle').textContent=caption;$('zoomImage').onload=fitZoom;$('zoomImage').alt=caption;$('zoomImage').src=src;$('zoomDialog').showModal();requestAnimationFrame(fitZoom);}
document.querySelectorAll('[data-zoom]').forEach(b=>b.onclick=()=>openZoom(b.dataset.zoom,b.dataset.caption));
$('architectureZoom').onclick=()=>openZoom('assets/supplied-architecture.png','현재 플랫폼 아키텍처');
$('zoomIn').onclick=()=>changeZoom(1.25);$('zoomOut').onclick=()=>changeZoom(.8);$('zoomFit').onclick=fitZoom;
const viewport=$('zoomViewport');viewport.addEventListener('wheel',e=>{e.preventDefault();changeZoom(e.deltaY<0?1.12:1/1.12);},{passive:false});
let drag=null;viewport.addEventListener('pointerdown',e=>{if(e.button!==0)return;drag={x:e.clientX,y:e.clientY,left:viewport.scrollLeft,top:viewport.scrollTop};viewport.setPointerCapture(e.pointerId);viewport.classList.add('dragging');});
viewport.addEventListener('pointermove',e=>{if(drag){viewport.scrollLeft=drag.left+drag.x-e.clientX;viewport.scrollTop=drag.top+drag.y-e.clientY;}});
function stopDrag(){drag=null;viewport.classList.remove('dragging');}viewport.addEventListener('pointerup',stopDrag);viewport.addEventListener('pointercancel',stopDrag);
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
dialogs.forEach(dialog=>dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}}));
$('notesPrev').onclick=()=>go(index-1,true);$('notesNext').onclick=()=>go(index+1,true);
async function fullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch(error){console.warn('Fullscreen unavailable:',error.message);}}
$('prevButton').onclick=()=>go(index-1);$('nextButton').onclick=()=>go(index+1);$('backToDemo').onclick=()=>expandVideo(replayTechVideo,'러닝 기록 리플레이 · 새 녹화 영상');
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(Number(b.dataset.go)));
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return;const key=e.key.toLowerCase(),open=dialogs.find(d=>d.open);
 if(open){if(open===$('zoomDialog')&&['+','=','-','0'].includes(key)){e.preventDefault();key==='0'?fitZoom():changeZoom(key==='-'?.8:1.25);}if(open===$('notesDialog')&&key==='n')open.close();return;}
 const active=document.activeElement;if(active?.matches('input,textarea,select'))return;
 if(key==='escape'){active?.blur();return;}
 if(active?.matches('[role=tab]')&&['arrowleft','arrowright'].includes(key)){
  const tabs=[...active.closest('[role=tablist]').querySelectorAll('[role=tab]')],i=tabs.indexOf(active),next=tabs[(i+(key==='arrowright'?1:-1)+tabs.length)%tabs.length];next.focus();next.click();e.preventDefault();return;
 }
 if(['button','a'].includes(active?.tagName.toLowerCase())&&[' ','enter'].includes(key))return;
 if(['arrowright','pagedown',' '].includes(key)){e.preventDefault();go(index+(e.shiftKey?-1:1));}
 else if(['arrowleft','pageup'].includes(key)){e.preventDefault();go(index-1);}
 else if(key==='home'){e.preventDefault();go(0);}else if(key==='end'){e.preventDefault();go(total-1);}
 else if(key==='f'){e.preventDefault();fullscreen();}else if(key==='n'){e.preventDefault();refreshNotes();$('notesDialog').showModal();}
 else if(key==='?')$('helpDialog').showModal();
});
window.addEventListener('resize',resize);window.addEventListener('hashchange',()=>{const n=Number(location.hash.slice(1));if(Number.isInteger(n)&&n>=1&&n<=total)go(n-1);});
document.addEventListener('visibilitychange',()=>{if(document.hidden){video.pause();$('expandedVideo').pause();replayTechVideo.pause();}});
document.addEventListener('fullscreenchange',resize);
resize();const start=Number(location.hash.slice(1));activate(Number.isInteger(start)&&start>=1&&start<=total?start-1:0);
window.__presentation={get index(){return index;},get busy(){return false;},get total(){return total;},get demoIndex(){return demoIndex;},go};
