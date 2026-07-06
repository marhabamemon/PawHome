/* ── Favorites (localStorage) ── */
const FAV_KEY = 'pawhome_favorites';

function getFavorites() {
    try { return JSON.parse(localStorage.getItem(FAV_KEY)) || []; }
    catch { return []; }
}

function saveFavorites(favs) {
    localStorage.setItem(FAV_KEY, JSON.stringify(favs));
}

function toggleFavorite(id) {
    const favs = getFavorites();
    const idx = favs.indexOf(id);
    if (idx === -1) favs.push(id);
    else favs.splice(idx, 1);
    saveFavorites(favs);
    return favs.includes(id);
}

function isFavorite(id) {
    return getFavorites().includes(id);
}

/* ── Pet Card Template ── */
function petCardHTML(pet, index = 0) {
    const fav = isFavorite(pet.id);
    return `
        <article class="pet-card" data-pet-id="${pet.id}" style="transition-delay: ${index * 0.08}s">
            <div class="pet-card-image">
                <img src="${pet.image}" alt="${pet.name} — ${pet.breed}" loading="lazy" width="400" height="300">
                <span class="pet-species-tag">${pet.species}</span>
                <button class="favorite-btn${fav ? ' active' : ''}" data-id="${pet.id}" aria-label="${fav ? 'Remove from favorites' : 'Add to favorites'}">${fav ? '♥' : '♡'}</button>
            </div>
            <div class="pet-info">
                <h3>${pet.name}</h3>
                <p class="pet-meta">${pet.breed} · ${pet.age}</p>
                <p class="pet-location">${pet.location}</p>
                <button class="btn btn-primary btn-block view-details-btn" data-id="${pet.id}">View Details</button>
            </div>
        </article>
    `;
}

/* ── Render Pet Grids ── */
function renderGrid(grid, petList) {
    if (!grid) return;
    grid.innerHTML = petList.map((pet, i) => petCardHTML(pet, i)).join('');
    observeCards(grid);
    bindCardEvents(grid);
}

function initFeaturedGrids() {
    document.querySelectorAll('.pet-grid[data-pets]').forEach(grid => {
        const ids = grid.dataset.pets ? grid.dataset.pets.split(',') : [];
        const petList = ids.map(id => getPetById(id.trim())).filter(Boolean);
        renderGrid(grid, petList);
    });
}

/* ── Browse Page ── */
function initBrowsePage() {
    const grid = document.getElementById('browse-grid');
    if (!grid) return;

    const params = new URLSearchParams(window.location.search);
    const speciesEl = document.getElementById('filter-species');
    const queryEl = document.getElementById('filter-query');
    const countEl = document.getElementById('results-count');
    const emptyEl = document.getElementById('empty-state');
    const showAllBtn = document.getElementById('show-all-btn');
    const showFavBtn = document.getElementById('show-fav-btn');
    const clearBtn = document.getElementById('clear-filters');
    const pageTitle = document.getElementById('page-title');
    const pageSubtitle = document.getElementById('page-subtitle');

    let activeLocation = '';
    let showFavoritesOnly = params.get('favorites') === '1';

    if (params.get('species')) speciesEl.value = params.get('species');
    if (params.get('q')) queryEl.value = params.get('q');
    if (showFavoritesOnly) {
        showFavBtn.classList.add('active');
        showAllBtn.classList.remove('active');
        pageTitle.textContent = 'Your Favorites';
        pageSubtitle.textContent = 'Pets you have saved for later.';
    }

    function applyFilters() {
        let results = filterPets({
            species: speciesEl.value,
            query: queryEl.value
        });

        if (activeLocation) {
            results = results.filter(p => p.location === activeLocation);
        }

        if (showFavoritesOnly) {
            const favs = getFavorites();
            results = results.filter(p => favs.includes(p.id));
        }

        renderGrid(grid, results);
        countEl.textContent = results.length;
        emptyEl.hidden = results.length > 0;
        grid.hidden = results.length === 0;
    }

    speciesEl.addEventListener('change', applyFilters);
    queryEl.addEventListener('input', applyFilters);

    document.getElementById('location-chips').addEventListener('click', e => {
        const chip = e.target.closest('.chip');
        if (!chip) return;
        document.querySelectorAll('#location-chips .chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        activeLocation = chip.dataset.location;
        applyFilters();
    });

    showAllBtn.addEventListener('click', () => {
        showFavoritesOnly = false;
        showAllBtn.classList.add('active');
        showFavBtn.classList.remove('active');
        pageTitle.textContent = 'Browse All Pets';
        pageSubtitle.textContent = 'Find your perfect companion from our verified shelter partners.';
        applyFilters();
    });

    showFavBtn.addEventListener('click', () => {
        showFavoritesOnly = true;
        showFavBtn.classList.add('active');
        showAllBtn.classList.remove('active');
        pageTitle.textContent = 'Your Favorites';
        pageSubtitle.textContent = 'Pets you have saved for later.';
        applyFilters();
    });

    clearBtn.addEventListener('click', () => {
        speciesEl.value = '';
        queryEl.value = '';
        activeLocation = '';
        showFavoritesOnly = false;
        showAllBtn.classList.add('active');
        showFavBtn.classList.remove('active');
        document.querySelectorAll('#location-chips .chip').forEach(c => c.classList.remove('active'));
        document.querySelector('#location-chips .chip[data-location=""]').classList.add('active');
        pageTitle.textContent = 'Browse All Pets';
        pageSubtitle.textContent = 'Find your perfect companion from our verified shelter partners.';
        applyFilters();
    });

    applyFilters();
}

/* ── Card Events ── */
function bindCardEvents(container) {
    container.querySelectorAll('.favorite-btn').forEach(btn => {
        btn.addEventListener('click', e => {
            e.stopPropagation();
            const id = btn.dataset.id;
            const nowFav = toggleFavorite(id);
            btn.classList.toggle('active', nowFav);
            btn.textContent = nowFav ? '♥' : '♡';
            btn.setAttribute('aria-label', nowFav ? 'Remove from favorites' : 'Add to favorites');
        });
    });

    container.querySelectorAll('.view-details-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const pet = getPetById(btn.dataset.id);
            if (pet) openModal(pet);
        });
    });
}

/* ── Modal ── */
let currentModalPet = null;

function openModal(pet) {
    const overlay = document.getElementById('pet-modal');
    if (!overlay) return;

    currentModalPet = pet;
    overlay.querySelector('.modal-image').src = pet.image;
    overlay.querySelector('.modal-image').alt = pet.name;
    overlay.querySelector('#modal-title').textContent = pet.name;
    overlay.querySelector('.modal-meta').textContent = `${pet.breed} · ${pet.age} · ${pet.location}`;
    overlay.querySelector('.modal-desc').textContent = pet.description || '';

    const favBtn = overlay.querySelector('.modal-fav-btn');
    updateModalFavBtn(favBtn, pet.id);

    overlay.classList.add('open');
    document.body.classList.add('no-scroll');
}

function updateModalFavBtn(btn, id) {
    const fav = isFavorite(id);
    btn.textContent = fav ? '♥ Saved to Favorites' : '♡ Add to Favorites';
}

function closeModal() {
    const overlay = document.getElementById('pet-modal');
    if (!overlay) return;
    overlay.classList.remove('open');
    document.body.classList.remove('no-scroll');
    currentModalPet = null;
}

function initModal() {
    const overlay = document.getElementById('pet-modal');
    if (!overlay) return;

    overlay.querySelector('.modal-close').addEventListener('click', closeModal);
    overlay.addEventListener('click', e => {
        if (e.target === overlay) closeModal();
    });

    overlay.querySelector('.modal-fav-btn').addEventListener('click', () => {
        if (!currentModalPet) return;
        toggleFavorite(currentModalPet.id);
        updateModalFavBtn(overlay.querySelector('.modal-fav-btn'), currentModalPet.id);
        document.querySelectorAll(`.favorite-btn[data-id="${currentModalPet.id}"]`).forEach(btn => {
            const fav = isFavorite(currentModalPet.id);
            btn.classList.toggle('active', fav);
            btn.textContent = fav ? '♥' : '♡';
        });
    });

    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') closeModal();
    });
}

/* ── Mobile Filters Drawer ── */
function initFiltersDrawer() {
    const toggleBtn = document.getElementById('filters-toggle');
    const closeBtn = document.getElementById('filters-close');
    const panel = document.getElementById('filters-panel');
    const overlay = document.getElementById('filters-overlay');
    if (!toggleBtn || !panel || !overlay) return;

    function openDrawer() {
        panel.classList.add('open', 'visible');
        overlay.classList.add('open');
        toggleBtn.setAttribute('aria-expanded', 'true');
        document.body.classList.add('no-scroll');
    }

    function closeDrawer() {
        panel.classList.remove('open');
        overlay.classList.remove('open');
        toggleBtn.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('no-scroll');
    }

    toggleBtn.addEventListener('click', openDrawer);
    closeBtn?.addEventListener('click', closeDrawer);
    overlay.addEventListener('click', closeDrawer);

    // Close the drawer automatically once a result-changing control is used on mobile
    panel.addEventListener('click', e => {
        if (window.innerWidth > 768) return;
        if (e.target.closest('.chip') || e.target.id === 'clear-filters') {
            closeDrawer();
        }
    });

    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') closeDrawer();
    });
}

/* ── Mobile Nav ── */
function initMobileNav() {
    const toggle = document.querySelector('.nav-toggle');
    const links = document.querySelector('.nav-links');
    const overlay = document.querySelector('.nav-overlay');
    if (!toggle || !links) return;

    function closeNav() {
        toggle.classList.remove('open');
        links.classList.remove('open');
        overlay.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('no-scroll');
    }

    toggle.addEventListener('click', () => {
        const isOpen = links.classList.toggle('open');
        toggle.classList.toggle('open', isOpen);
        overlay.classList.toggle('open', isOpen);
        toggle.setAttribute('aria-expanded', isOpen);
        document.body.classList.toggle('no-scroll', isOpen);
    });

    overlay.addEventListener('click', closeNav);
    links.querySelectorAll('a').forEach(a => a.addEventListener('click', closeNav));
}

/* ── Scroll Reveal ── */
function initScrollReveal() {
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

    document.querySelectorAll('.reveal, .reveal-left, .reveal-right').forEach(el => {
        observer.observe(el);
    });
}

function observeCards(container) {
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    container.querySelectorAll('.pet-card').forEach(card => observer.observe(card));
}

/* ── Animated Stats Counter ── */
function initStatsCounter() {
    const statsSection = document.querySelector('.stats-section');
    if (!statsSection) return;

    let animated = false;

    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !animated) {
                animated = true;
                statsSection.querySelectorAll('.stat-num[data-target]').forEach(el => {
                    animateCounter(el);
                });
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.3 });

    observer.observe(statsSection);
}

function animateCounter(el) {
    const target = parseFloat(el.dataset.target);
    const suffix = el.dataset.suffix || '+';
    const decimals = parseInt(el.dataset.decimals) || 0;
    const duration = 1800;
    const start = performance.now();

    function tick(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const value = eased * target;
        el.textContent = (decimals ? value.toFixed(decimals) : Math.floor(value)) + (progress >= 1 ? suffix : '');
        if (progress < 1) requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
}

/* ── Hero Slideshow ── */
function initHeroSlideshow() {
    const slideshow = document.getElementById('hero-slideshow');
    if (!slideshow) return;

    const slides = slideshow.querySelectorAll('.hero-slide');
    const dots = document.querySelectorAll('.hero-dot');
    const caption = document.getElementById('hero-caption');
    let current = 0;
    let timer = null;
    const INTERVAL = 4000;

    function goTo(index) {
        current = (index + slides.length) % slides.length;

        slides.forEach((s, i) => s.classList.toggle('active', i === current));
        dots.forEach((d, i) => {
            d.classList.toggle('active', i === current);
            d.setAttribute('aria-selected', i === current);
        });

        if (caption) {
            const active = slides[current];
            caption.textContent = active.dataset.caption || '';
            caption.style.animation = 'none';
            caption.offsetHeight;
            caption.style.animation = '';
        }

        slides.forEach((s, i) => {
            const img = s.querySelector('img');
            if (img) img.style.animation = i === current ? '' : 'none';
        });
    }

    function next() { goTo(current + 1); }

    function startAutoplay() {
        stopAutoplay();
        timer = setInterval(next, INTERVAL);
    }

    function stopAutoplay() {
        if (timer) clearInterval(timer);
    }

    dots.forEach(dot => {
        dot.addEventListener('click', () => {
            goTo(parseInt(dot.dataset.index));
            startAutoplay();
        });
    });

    slideshow.addEventListener('mouseenter', stopAutoplay);
    slideshow.addEventListener('mouseleave', startAutoplay);

    startAutoplay();
}

/* ── Init ── */
document.addEventListener('DOMContentLoaded', () => {
    initMobileNav();
    initScrollReveal();
    initStatsCounter();
    initModal();
    initFeaturedGrids();
    initBrowsePage();
    initHeroSlideshow();
    initFiltersDrawer();
});
