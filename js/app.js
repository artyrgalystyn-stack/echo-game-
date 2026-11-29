(() => {
  const tg = window.Telegram?.WebApp;
  tg?.ready(); tg?.expand();
  const $ = id => document.getElementById(id);
  const center = [52.3728, 4.8936];
  const clues = [
    {id:"radio",title:"Неизвестная частота",type:"АУДИОФРАГМЕНТ",description:"В эфире зафиксирована последовательность: 04 — 17 — 04 — 23. Источник передачи скрыт. Возможно, это координаты или ключ.",lat:52.3761,lng:4.9003,hint:"Повторяющиеся числа могут указывать на структуру сообщения."},
    {id:"station",title:"Пустая станция",type:"МЕСТО ОБНАРУЖЕНИЯ",description:"На записи с камеры наблюдения виден человек, который появляется в кадре ровно в 23:47. Через секунду запись повреждается.",lat:52.3678,lng:4.8879,hint:"Сопоставь время записи с началом сигнала."},
    {id:"document",title:"Фрагмент протокола",type:"ЗАСЕКРЕЧЕННЫЙ ДОКУМЕНТ",description:"В архиве обнаружена строка: «Если вы слышите это — не отвечайте». Подпись и дата удалены.",lat:52.3715,lng:4.8812,hint:"Фраза может быть предупреждением, а не инструкцией."}
  ];
  const read = key => { try { return JSON.parse(localStorage.getItem(key)||"[]"); } catch { return []; } };
  const found = new Set(read("echo-found-clues"));
  let selectedFaction = localStorage.getItem("echo-faction") || "";
  const escapeHtml = s => String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const sectorBounds = L.latLngBounds([[52.355,4.865],[52.390,4.920]]);
  const map = L.map("map",{zoomControl:true,scrollWheelZoom:true,minZoom:13,maxZoom:18,maxBounds:sectorBounds,maxBoundsViscosity:1,worldCopyJump:false}).setView(center,14);
  map.setMaxBounds(sectorBounds);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{minZoom:13,maxZoom:19,noWrap:true,bounds:sectorBounds,keepBuffer:2,subdomains:"abc",attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map);
  const markers = new Map();
  function markerIcon(isFound){return L.divIcon({className:"",html:'<div class="echo-marker '+(isFound?"":"unknown")+'"></div>',iconSize:[14,14],iconAnchor:[7,7]});}
  function showModal(title,eyebrow,body,actions=""){ $("modalTitle").textContent=title; $("modalEyebrow").textContent=eyebrow; $("modalBody").innerHTML=body; $("modalActions").innerHTML=actions; $("modal").classList.remove("hidden");}
  function closeModal(){ $("modal").classList.add("hidden"); }
  function updateProgress(){
    const n=found.size, pct=n/clues.length*100;
    $("clueProgress").textContent=n+" / "+clues.length; $("progressBar").style.width=pct+"%";
    $("caseProgress").textContent=n+" / "+clues.length; $("caseProgressBar").style.width=pct+"%";
    $("clueCount").textContent=n+" материалов"; $("archiveCount").textContent=n+" / "+clues.length;
    const saved=clues.filter(c=>found.has(c.id));
    $("clueList").innerHTML=saved.length?saved.map(c=>'<button class="clue-item archive-open" data-clue="'+c.id+'"><div><b>'+escapeHtml(c.title)+'</b><small>'+escapeHtml(c.type)+'</small></div><span>ИЗУЧЕНО ✓</span></button>').join(""):'<div class="empty-state">Пока нет обнаруженных материалов.<br>Исследуй отмеченные точки на карте.</div>';
    $("archiveList").innerHTML=saved.length?saved.map(c=>'<button class="archive-item archive-open" data-clue="'+c.id+'"><span class="archive-icon">▤</span><span><b>'+escapeHtml(c.title)+'</b><small>'+escapeHtml(c.type)+'</small></span><i>ОТКРЫТЬ ↗</i></button>').join(""):'<div class="empty-state">Архив пока пуст. Найди первую улику на карте.</div>';
    clues.forEach(c=>markers.get(c.id)?.setIcon(markerIcon(found.has(c.id))));
  }
  function openClue(c){
    const already=found.has(c.id);
    showModal(c.title,c.type,'<p class="body-copy">'+escapeHtml(c.description)+'</p><p class="body-copy"><strong style="color:#6ce4d4">НАВОДКА:</strong> '+escapeHtml(c.hint)+'</p>',already?'<button class="modal-action" disabled>МАТЕРИАЛ УЖЕ В АРХИВЕ</button>':'<button class="modal-action" id="collectClue">СОХРАНИТЬ УЛИКУ В АРХИВ</button>');
    $("collectClue")?.addEventListener("click",()=>{found.add(c.id);localStorage.setItem("echo-found-clues",JSON.stringify([...found]));updateProgress();closeModal();tg?.HapticFeedback?.notificationOccurred("success");});
  }
  clues.forEach(c=>{const m=L.marker([c.lat,c.lng],{icon:markerIcon(found.has(c.id))}).addTo(map);m.bindPopup("<b>"+escapeHtml(c.title)+"</b><br>Нажми, чтобы изучить");m.on("click",()=>openClue(c));markers.set(c.id,m);});
  function setTab(tab){
    document.querySelectorAll(".tab-screen").forEach(s=>s.classList.toggle("active",s.id==="screen-"+tab));
    document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.tab===tab));
    if(tab==="map") setTimeout(()=>map.invalidateSize(),80);
    if(tab==="faction") renderFaction();
    window.scrollTo({top:0,behavior:"smooth"});
  }
  function renderFaction(){
    document.querySelectorAll(".faction-card").forEach(card=>{const chosen=card.dataset.faction===selectedFaction;card.classList.toggle("chosen",chosen);const b=card.querySelector("button");b.textContent=chosen?"ВАША ФРАКЦИЯ ✓":"ВЫБРАТЬ ФРАКЦИЮ";});
    const names={the_veil:"THE VEIL",the_pulse:"THE PULSE",the_flux:"THE FLUX"};
    $("factionNote").textContent=selectedFaction?"Текущая фракция: "+names[selectedFaction]+". Выбор сохранён на этом устройстве.":"Пока ты не вступил ни в одну фракцию.";
  }
  document.querySelectorAll(".nav-item").forEach(b=>b.addEventListener("click",()=>setTab(b.dataset.tab)));
  document.querySelectorAll("[data-open-tab]").forEach(b=>b.addEventListener("click",()=>setTab(b.dataset.openTab)));
  document.addEventListener("click",e=>{const b=e.target.closest("[data-clue]");if(b){const c=clues.find(x=>x.id===b.dataset.clue);if(c)openClue(c);}});
  document.querySelectorAll("[data-select-faction]").forEach(b=>b.addEventListener("click",()=>{selectedFaction=b.dataset.selectFaction;localStorage.setItem("echo-faction",selectedFaction);renderFaction();tg?.HapticFeedback?.selectionChanged();}));
  $("closeModal").addEventListener("click",closeModal); $("modal").addEventListener("click",e=>{if(e.target.dataset.close)closeModal();});
  $("locateButton").addEventListener("click",()=>map.setView(center,14,{animate:true}));
  $("profileButton").addEventListener("click",()=>showModal("Профиль агента","АНОНИМНЫЙ ДОСТУП",'<p class="body-copy">Твой игровой профиль не отображает имя из Telegram.</p><p class="body-copy">Найдено материалов: '+found.size+'. Выбранная фракция: '+(selectedFaction||"не выбрана")+'.</p>'));
  function tick(){const now=new Date(),next=new Date(now);next.setUTCHours(Math.floor(now.getUTCHours()/3)*3+3,0,0,0);let s=Math.max(0,Math.floor((next-now)/1000));const h=String(Math.floor(s/3600)).padStart(2,"0"),m=String(Math.floor(s%3600/60)).padStart(2,"0"),sec=String(s%60).padStart(2,"0");$("countdown").textContent=h+":"+m+":"+sec;}
  updateProgress();renderFaction();tick();setInterval(tick,1000);window.addEventListener("resize",()=>map.invalidateSize());
})();