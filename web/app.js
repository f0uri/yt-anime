(() => {
  const STORAGE_KEY = "yt-anime-library";

  // Starter entries: replace with official YouTube videos you have the right to show.
  const DEFAULT_LIBRARY = [];

  const $ = (s) => document.querySelector(s);
  const grid = $("#grid");
  const empty = $("#empty");
  const search = $("#search");

  const load = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      return Array.isArray(saved) ? saved : DEFAULT_LIBRARY.slice();
    } catch {
      return DEFAULT_LIBRARY.slice();
    }
  };
  const save = (items) => localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  let library = load();

  // Accepts watch?v=, youtu.be/, shorts/, embed/ URLs and returns the 11-char video id.
  function parseYouTubeId(url) {
    try {
      const u = new URL(url.trim());
      const host = u.hostname.replace(/^www\./, "");
      let id = null;
      if (host === "youtu.be") id = u.pathname.slice(1);
      else if (host.endsWith("youtube.com") || host === "youtube-nocookie.com") {
        if (u.pathname === "/watch") id = u.searchParams.get("v");
        else {
          const m = u.pathname.match(/^\/(?:embed|shorts|live)\/([\w-]{11})/);
          if (m) id = m[1];
        }
      }
      return id && /^[\w-]{11}$/.test(id) ? id : null;
    } catch {
      return null;
    }
  }

  function render(filter = "") {
    const q = filter.trim().toLowerCase();
    const items = library.filter((it) => it.title.toLowerCase().includes(q));
    grid.innerHTML = "";
    items.forEach((it) => {
      const card = document.createElement("button");
      card.className = "card glass";
      card.type = "button";
      card.innerHTML = `
        <div class="thumb">
          <img loading="lazy" alt="" src="https://i.ytimg.com/vi/${it.id}/hqdefault.jpg" />
          <span class="play" aria-hidden="true">▶</span>
        </div>
        <div class="card-body">
          <p class="card-title"></p>
          <p class="card-meta">YouTube · بدون إعلانات من التطبيق</p>
        </div>`;
      card.querySelector(".card-title").textContent = it.title;
      card.addEventListener("click", () => openPlayer(it));
      grid.appendChild(card);
    });
    empty.hidden = items.length > 0;
  }

  function openPlayer(it) {
    $("#playerTitle").textContent = it.title;
    $("#frame").src = `https://www.youtube-nocookie.com/embed/${it.id}?rel=0&modestbranding=1&autoplay=1`;
    $("#player").hidden = false;
  }

  function closePlayers() {
    $("#player").hidden = true;
    $("#frame").src = "about:blank";
    $("#addModal").hidden = true;
  }

  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-close]")) closePlayers();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closePlayers();
  });

  $("#addBtn").addEventListener("click", () => {
    $("#addForm").reset();
    $("#addError").hidden = true;
    $("#addModal").hidden = false;
  });

  $("#addForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const id = parseYouTubeId(fd.get("url"));
    const err = $("#addError");
    if (!id) {
      err.textContent = "الرابط غير صحيح. استعمل رابط فيديو يوتيوب.";
      err.hidden = false;
      return;
    }
    library.unshift({ id, title: String(fd.get("title")).trim() });
    save(library);
    closePlayers();
    render(search.value);
  });

  search.addEventListener("input", () => render(search.value));

  render();
})();
