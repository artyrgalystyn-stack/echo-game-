(() => {
  const tg = window.Telegram?.WebApp;
  tg?.ready();
  tg?.expand();
  const $ = (id) => document.getElementById(id);

  // Prototype coordinates are illustrative. Replace with the selected real campaign city.
  const map = L.map("map", { zoomControl: true, scrollWheelZoom: true }).setView([52.3728, 4.8936], 13);
  L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
    subdomains: "abcd", maxZoom: 19
  }).addTo(map);

  const clues = [
    { id: "radio", title: "Неизвестная частота", type: "АУДИОФРАГМЕНТ", description: "В эфире зафиксирована последовательность: 04 — 17 — 04 — 23. Источник передачи скрыт. Возможно, это координаты или ключ.", lat: 52.3761, lng: 4.9003, status: "unknown", hint: "Повторяющиеся числа могут указывать на структуру сообщения." },
    { id: "station", title: "Пустая станция", type: "МЕСТО ОБНАРУЖЕНИЯ", description: "На записи с камеры наблюдения виден человек, который появляется в кадре ровно в 23:47. Через секунду запись повреждается.", lat: 52.3678, lng: 4. deden, status: "unknown", hint: "Сопоставь время записи с началом сигнала." },
    { id: "document", title: "Фрагмент протокола", type: "ЗАСЕКРЕЧЕННЫЙ ДОКУМЕНТ", description: "В архиве обнаружена строка: «Если вы слышите это — не отвечайте». Подпись и дата удалены.", lat: 52.3715, lng: 4.8812, status: "unknown", hint: "Фраза может быть предупреждением, а не инструкцией." }
  ];
  // Correct the illustrative station longitude after declaration.
  clues[1].lng = 4.8879;

  const found = new Set(JSON.parse(localStorage.getItem("echo-found-clues") || "[]"));
  const markerById = new Map();

  function updateProgress() {
    $("clueProgress").textContent = found.size + " / " + clues.length;
    $("progressBar").style.width = (found.size / clues.length * 100) + "%";
    $("clueCount").textContent = found.size + " материалов";
    const list = $("clueList");
    const visible = clues.filter(c => found.has(c.id));
    if (!visible.length) {
      list.innerHTML = '<div class="empty-state">Пока нет обнаруженных материалов.<br>Исследуй отмеченные точки на карте.</div>';
      return;
    }
    list.innerHTML = visible.map(c => '<article class="clue-item"><div><b>' + escapeHtml(c.title) + '</b><small>' + escapeHtml(c.type) + '</small></div><span>ИЗУЧЕНО ✓</span></article>').join("");
  }

  function escapeHtml(s) {
    return s.replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  }

  function openModal(clue) {
    $("modalEyebrow").textContent = clue ? clue.type : "ОПЕРАЦИЯ 001";
    $("modalTitle").textContent = clue ? clue.title : "Нулевой сигнал";
    $("modalBody").innerHTML = clue
      ? '<p class="body-copy">' + escapeHtml(clue.description) + '</p><p class="body-copy"><strong style="color:#6ce4d4">НАВОДКА:</strong> ' + escapeHtml(clue.hint) + '</p>'
      : '<p class="body-copy">23:47. Получен неизвестный сигнал. Три источника отмечены на карте. Найди их и собери фрагменты первого дела.</p>';
    $("modalActions").innerHTML = clue
      ? (found.has(clue.id) ? '<button class="modal-action" disabled>МАТЕРИАЛ УЖЕ В АРХИВЕ</button>' : '<button class="modal-action" id="collectClue">СОХРАНИТЬ УЛИКУ В АРХИВ</button>')
      : '<button class="modal-action" id="goToMap">ПЕРЕЙТИ К КАРТЕ</button>';
    $("modal").classList.remove("hidden");
    $("collectClue")?.addEventListener("click", () => {
      found.add(clue.id);
      localStorage.setItem("echo-found-clues", JSON.stringify([...found]));
      markerById.get(clue.id)?.setIcon(makeIcon(false));
      updateProgress();
      closeModal();
      tg?.HapticFeedback?.notificationOccurred("success");
    });
    $("goToMap")?.addEventListener("click", closeModal);
  }

  function makeIcon(unknown) {
    return L.divIcon({ className: "", html: '<div class="echo-marker ' + (unknown ? "unknown" : "") + '"></div>', iconSize: [14, 14], iconAnchor: [7, 7] });
  }

  clues.forEach(clue => {
    const marker = L.marker([clue.lat, clue.lng], { icon: makeIcon(!found.has(clue.id)) }).addTo(map);
    marker.bindPopup("<b>" + escapeHtml(clue.title) + "</b><br>" + (found.has(clue.id) ? "Материал изучен" : "Нажми, чтобы исследовать"));
    marker.on("click", () => openModal(clue));
    markerById.set(clue.id, marker);
  });

  function closeModal() { $("modal").classList.add("hidden"); }
  $("closeModal").addEventListener("click", closeModal);
  $("modal").addEventListener("click", e => { if (e.target.dataset.close) closeModal(); });
  $("openCase").addEventListener("click", () => openModal(null));
  $("locateButton").addEventListener("click", () => map.setView([52.3728, 4.8936], 13, { animate: true }));
  $("profileButton").addEventListener("click", () => {
    $("modalEyebrow").textContent = "АГЕНТ / ЛОКАЛЬНЫЙ ПРОФИЛЬ";
    $("modalTitle").textContent = tg?.initDataUnsafe?.user?.first_name || "Наблюдатель";
    $("modalBody").innerHTML = '<p class="body-copy">Найдено материалов: ' + found.size + '. Прогресс этой демонстрационной версии хранится на этом устройстве.</p>';
    $("modalActions").innerHTML = "";
    $("modal").classList.remove("hidden");
  });
  document.querySelectorAll(".nav-item").forEach(button => button.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach(x => x.classList.remove("active"));
    button.classList.add("active");
    const tab = button.dataset.tab;
    if (tab === "map") { map.invalidateSize(); map.setView([52.3728, 4.8936], 13); }
    else if (tab === "case") openModal(null);
    else if (tab === "archive") {
      $("modalEyebrow").textContent = "ЛИЧНОЕ ХРАНИЛИЩЕ";
      $("modalTitle").textContent = "Архив улик";
      $("modalBody").innerHTML = '<p class="body-copy">' + (found.size ? clues.filter(c => found.has(c.id)).map(c => escapeHtml(c.title)).join("<br>") : "Архив пока пуст. Обнаруженные материалы будут сохраняться здесь.") + '</p>';
      $("modalActions").innerHTML = "";
      $("modal").classList.remove("hidden");
    } else {
      $("modalEyebrow").textContent = "СООБЩЕСТВО";
      $("modalTitle").textContent = "Фракции";
      $("modalBody").innerHTML = '<p class="body-copy">THE VEIL · THE PULSE · THE FLUX<br><br>Выбор фракции откроется после завершения вводного расследования.</p>';
      $("modalActions").innerHTML = "";
      $("modal").classList.remove("hidden");
    }
  }));

  // UTC-aligned three-hour cycle for the prototype. Production schedule must be server-authoritative.
  function tick() {
    const now = new Date();
    const next = new Date(now);
    next.setUTCHours(Math.floor(now.getUTCHours() / 3) * 3 + 3, 0, 0, 0);
    const seconds = Math.max(0, Math.floor((next - now) / 1000));
    const h = String(Math.floor(seconds / 3600)).padStart(2, "0");
    const m = String(Math.floor(seconds % 3600 / 60)).padStart(2, "0");
    const s = String(seconds % 60).padStart(2, "0");
    $("countdown").textContent = h + ":" + m + ":" + s;
  }
  updateProgress();
  tick();
  setInterval(tick, 1000);
  window.addEventListener("resize", () => map.invalidateSize());
})();