const ITEMS = [
            { id: 's1', title: 'Hook-First Short: Fitness Creator', category: 'Short-form', youtubeId: 'dQw4w9WgXcQ', duration: 32, tags: ['shorts', 'subtitles', 'punchy'], thumb: 'https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg' },
            { id: 's2', title: 'UGC eCom Ad – Skincare', category: 'eCommerce Ads', youtubeId: '5O0YDHiosD0', duration: 28, tags: ['ugc', 'ad', 'tiktok'], thumb: 'https://i.ytimg.com/vi/5O0YDHiosD0/hqdefault.jpg' },
            { id: 's3', title: 'Story-Driven Short – EdTech', category: 'Short-form', youtubeId: 'kXYiU_JCYtU', duration: 40, tags: ['story', 'capcut', 'sfx'], thumb: 'https://i.ytimg.com/vi/kXYiU_JCYtU/hqdefault.jpg' },
            { id: 'l1', title: 'Docu Cutdown – Startup Founder', category: 'Documentary', youtubeId: 'gGdGFtwCNBE', duration: 420, tags: ['interview', 'subtitles', 'b-roll'], thumb: 'https://i.ytimg.com/vi/gGdGFtwCNBE/hqdefault.jpg' },
            { id: 'l2', title: 'YouTube Long‑form – Travel Vlog', category: 'Long-form', youtubeId: 'fJ9rUzIMcZQ', duration: 760, tags: ['travel', 'b-roll', 'cinematic'], thumb: 'https://i.ytimg.com/vi/fJ9rUzIMcZQ/hqdefault.jpg' },
            { id: 'g1', title: 'Gaming Montage – Valorant', category: 'Gaming', youtubeId: '3YxaaGgTQYM', duration: 90, tags: ['montage', 'sync', 'beats'], thumb: 'https://i.ytimg.com/vi/3YxaaGgTQYM/hqdefault.jpg' },
            { id: 'f1', title: 'Football Edit – Match Hype', category: 'Football', youtubeId: 'ktvTqknDobU', duration: 75, tags: ['sports', 'hype', 'sfx'], thumb: 'https://i.ytimg.com/vi/ktvTqknDobU/hqdefault.jpg' },
            { id: 'c1', title: 'Cinematic Grade – Fashion', category: 'Color Grading', youtubeId: 'oHg5SJYRHA0', duration: 54, tags: ['grade', 'cinematic', 'lut'], thumb: 'https://i.ytimg.com/vi/oHg5SJYRHA0/hqdefault.jpg' },
            { id: 'a1', title: 'Anime AMV – Energetic Cut', category: 'Anime', youtubeId: 'eVTXPUF4Oz4', duration: 82, tags: ['amv', 'sync', 'fx'], thumb: 'https://i.ytimg.com/vi/eVTXPUF4Oz4/hqdefault.jpg' },
            { id: 'ad1', title: 'Performance Ad – App Install', category: 'Ads', youtubeId: '9bZkp7q19f0', duration: 22, tags: ['meta', 'utms', 'cta'], thumb: 'https://i.ytimg.com/vi/9bZkp7q19f0/hqdefault.jpg' }
        ];

        const CATEGORIES = ['All', 'Short-form', 'Long-form', 'Gaming', 'Football', 'eCommerce Ads', 'Documentary', 'Color Grading', 'Anime', 'Ads'];

        // ---------------------- UTIL & STATE ----------------------
        const $ = (sel, root = document) => root.querySelector(sel);
        const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

        let state = { category: 'All', search: '', sort: 'new', visible: [...ITEMS] };

        const fmtMinSec = (sec) => {
            const m = Math.floor(sec / 60); const s = sec % 60; return (m ? m + ':' : '0:') + String(s).padStart(2, '0');
        };

        // ---------------------- RENDER FILTERS ----------------------
        function renderFilters() {
            const wrap = $('#filters');
            wrap.innerHTML = '';
            CATEGORIES.forEach(cat => {
                const b = document.createElement('button');
                b.className = 'chip' + (state.category === cat ? ' active' : '');
                b.textContent = cat;
                b.onclick = () => { state.category = cat; applyFilters(); };
                wrap.appendChild(b);
            });
        }

        // ---------------------- RENDER GRID ----------------------
        function cardTemplate(item) {
            return `
        <article class="card reveal" data-id="${item.id}" data-category="${item.category}">
          <img class="thumb" src="${item.thumb}" alt="${item.title}" loading="lazy" />
          <div class="overlay">
            <div class="play">▶</div>
            <div class="meta">
              <div class="badges">
                <span class="badge">${item.category}</span>
                ${item.tags.slice(0, 2).map(t => `<span class="badge">#${t}</span>`).join('')}
              </div>
              <div class="duration">${fmtMinSec(item.duration)}</div>
            </div>
          </div>
          <div class="card-title">
            <div>
              <h3>${item.title}</h3>
              <small>${item.category}</small>
            </div>
            <button class="btn" data-open="${item.id}">View</button>
          </div>
        </article>`;
        }

        function renderGrid() {
            const grid = $('#grid');
            grid.innerHTML = state.visible.map(cardTemplate).join('');
            // attach handlers
            $$('#grid [data-open]').forEach(btn => {
                btn.addEventListener('click', () => openLightbox(btn.dataset.open));
            });
            $$('#grid .card .play').forEach(p => {
                p.parentElement.parentElement.addEventListener('click', () => {
                    const id = p.parentElement.parentElement.dataset.id;
                    openLightbox(id);
                });
            });
            revealScan();
        }

        // ---------------------- FILTER + SEARCH + SORT ----------------------
        function applyFilters() {
            const q = state.search.trim().toLowerCase();
            let out = ITEMS.filter(it => state.category === 'All' || it.category === state.category);
            if (q) { out = out.filter(it => it.title.toLowerCase().includes(q) || it.tags.some(t => t.toLowerCase().includes(q))); }
            if (state.sort === 'az') out.sort((a, b) => a.title.localeCompare(b.title));
            if (state.sort === 'len') out.sort((a, b) => a.duration - b.duration);
            if (state.sort === 'new') out = out.slice().reverse(); // mock newest by order
            state.visible = out;
            renderGrid();
            highlightActiveChip();
        }

        function highlightActiveChip() {
            $$('#filters .chip').forEach(c => {
                c.classList.toggle('active', c.textContent === state.category);
            });
        }

        // ---------------------- LIGHTBOX ----------------------
        let currentIndex = 0;
        function openLightbox(id) {
            currentIndex = state.visible.findIndex(v => v.id === id);
            if (currentIndex < 0) currentIndex = 0;
            renderLightbox();
            $('#lightbox').classList.add('open');
            $('#lightbox').setAttribute('aria-hidden', 'false');
        }

        function renderLightbox() {
            const it = state.visible[currentIndex];
            const box = $('#lightboxMedia');
            const title = $('#lightboxTitle');
            title.textContent = it.title + ' · ' + it.category;
            if (it.youtubeId) {
                box.innerHTML = `<iframe width="100%" height="100%" src="https://www.youtube.com/embed/${it.youtubeId}?autoplay=1&rel=0" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`;
            } else if (it.mp4) {
                box.innerHTML = `<video src="${it.mp4}" controls autoplay playsinline style="width:100%; height:100%"></video>`;
            } else {
                box.innerHTML = `<div style="display:grid; place-items:center; height:100%; color: var(--muted)">No preview available</div>`;
            }
        }

        function closeLightbox() {
            const lb = $('#lightbox');
            lb.classList.remove('open');
            lb.setAttribute('aria-hidden', 'true');
            $('#lightboxMedia').innerHTML = '';
        }

        $('#closeBtn').addEventListener('click', closeLightbox);
        $('#prevBtn').addEventListener('click', () => { currentIndex = (currentIndex - 1 + state.visible.length) % state.visible.length; renderLightbox(); });
        $('#nextBtn').addEventListener('click', () => { currentIndex = (currentIndex + 1) % state.visible.length; renderLightbox(); });

        window.addEventListener('keydown', (e) => {
            if (!$('#lightbox').classList.contains('open')) return;
            if (e.key === 'Escape') closeLightbox();
            if (e.key === 'ArrowLeft') $('#prevBtn').click();
            if (e.key === 'ArrowRight') $('#nextBtn').click();
        });

        $('#search').addEventListener('input', (e) => { state.search = e.target.value; applyFilters(); });
        $('#sort').addEventListener('change', (e) => { state.sort = e.target.value; applyFilters(); });

        // ---------------------- APPEAR ON SCROLL ----------------------
        const io = new IntersectionObserver((entries) => {
            entries.forEach(el => {
                if (el.isIntersecting) el.target.classList.add('visible');
            });
        }, { threshold: .08 });

        function revealScan() { $$('.reveal').forEach(el => io.observe(el)); }

        // ---------------------- THEME GLOW TOGGLE ----------------------
        const toggle = $('#toggleTheme');
        let glow = true;
        toggle.addEventListener('click', () => {
            glow = !glow;
            document.body.style.background = glow
                ? `radial-gradient(1200px 600px at 80% -10%, rgba(124,156,255,.25), transparent 40%),
           radial-gradient(800px 500px at -10% 20%, rgba(158,240,255,.18), transparent 40%),
           var(--bg)`
                : 'var(--bg)';
        });

        // ---------------------- INIT ----------------------
        renderFilters();
        applyFilters();
        revealScan();
        $('#year').textContent = new Date().getFullYear();

        // Close lightbox by clicking backdrop
        $('#lightbox').addEventListener('click', (e) => { if (e.target.id === 'lightbox') closeLightbox(); });