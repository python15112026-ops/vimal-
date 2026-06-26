document.addEventListener('DOMContentLoaded', () => {

    // ═══════════════════════════════════════════════════════
    //  SMART API LAYER — tries server first, falls back to localStorage
    // ═══════════════════════════════════════════════════════
    const API = {
        async post(url, data) {
            try {
                const res = await fetch(url, {
                    method: 'POST', headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data)
                });
                if (res.ok) return await res.json();
            } catch (_) {}
            // localStorage fallback
            const key = url.replace('/api/', '');
            const existing = JSON.parse(localStorage.getItem('vs_' + key) || '[]');
            const newItem = { ...data, id: `VS-${Date.now()}`, date: new Date().toISOString(), status: 'pending' };
            existing.push(newItem);
            localStorage.setItem('vs_' + key, JSON.stringify(existing));
            return { success: true, bookingId: newItem.id, message: 'Saved!' };
        }
    };

    // ═══════════════════════════════════════════════════════
    //  TOAST NOTIFICATION SYSTEM
    // ═══════════════════════════════════════════════════════
    function showToast(message, type = 'success') {
        const existing = document.querySelector('.toast-container');
        if (existing) existing.remove();

        const container = document.createElement('div');
        container.className = 'toast-container';
        container.innerHTML = `
            <div class="toast toast-${type}">
                <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
                <span>${message}</span>
            </div>`;
        document.body.appendChild(container);

        setTimeout(() => container.classList.add('show'), 50);
        setTimeout(() => { container.classList.remove('show'); setTimeout(() => container.remove(), 400); }, 4000);
    }

    // Inject toast styles
    const toastStyle = document.createElement('style');
    toastStyle.textContent = `
        .toast-container { position:fixed; top:100px; right:30px; z-index:99999; transition: opacity .4s ease, transform .4s ease; opacity:0; transform:translateX(40px); }
        .toast-container.show { opacity:1; transform:translateX(0); }
        .toast { display:flex; align-items:center; gap:12px; padding:18px 25px; min-width:300px; font-family:'Inter',sans-serif; font-size:1rem; box-shadow: 0 10px 30px rgba(0,0,0,0.15); }
        .toast-success { background:linear-gradient(135deg,#B8860B,#FFD700); color:#2A1B18; border-left:5px solid #B8860B; }
        .toast-error   { background:#800020; color:#fff; border-left:5px solid #4A0010; }
        .toast i { font-size:1.4rem; }
    `;
    document.head.appendChild(toastStyle);

    // ═══════════════════════════════════════════════════════
    //  0. PRELOADER
    // ═══════════════════════════════════════════════════════
    const preloader = document.getElementById('preloader');
    if (preloader) setTimeout(() => preloader.classList.add('hidden'), 1800);

    // ═══════════════════════════════════════════════════════
    //  1. CUSTOM CURSOR
    // ═══════════════════════════════════════════════════════
    const cursor = document.querySelector('.custom-cursor');
    const follower = document.querySelector('.custom-cursor-follower');
    if (cursor && follower) {
        let posX = 0, posY = 0, mouseX = 0, mouseY = 0;
        document.addEventListener('mousemove', (e) => {
            mouseX = e.clientX; mouseY = e.clientY;
            cursor.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
        });
        setInterval(() => {
            posX += (mouseX - posX) / 5; posY += (mouseY - posY) / 5;
            follower.style.transform = `translate3d(${posX}px, ${posY}px, 0)`;
        }, 16);
        document.querySelectorAll('a, button, .lightbox-trigger, input, select, textarea, .theme-label, .gallery-filter-btn, .testimonial-nav')
            .forEach(el => {
                el.addEventListener('mouseenter', () => follower.classList.add('hovering'));
                el.addEventListener('mouseleave', () => follower.classList.remove('hovering'));
            });
    }

    // ═══════════════════════════════════════════════════════
    //  2. DARK / LIGHT MODE
    // ═══════════════════════════════════════════════════════
    const themeToggle = document.getElementById('themeToggle');
    const body = document.body;
    // Restore saved preference
    if (localStorage.getItem('vs_theme') === 'dark') {
        body.classList.replace('light-mode', 'dark-mode');
        if (themeToggle) themeToggle.checked = true;
    }
    if (themeToggle) {
        themeToggle.addEventListener('change', () => {
            if (themeToggle.checked) { body.classList.replace('light-mode', 'dark-mode'); localStorage.setItem('vs_theme', 'dark'); }
            else { body.classList.replace('dark-mode', 'light-mode'); localStorage.setItem('vs_theme', 'light'); }
        });
    }

    // ═══════════════════════════════════════════════════════
    //  3. TYPING ANIMATION
    // ═══════════════════════════════════════════════════════
    const typingElement = document.querySelector('.typing-text');
    if (typingElement) {
        const words = JSON.parse(typingElement.getAttribute('data-words'));
        let wordIndex = 0, charIndex = 0, isDeleting = false;
        function type() {
            const currentWord = words[wordIndex];
            typingElement.innerText = isDeleting
                ? currentWord.substring(0, charIndex - 1)
                : currentWord.substring(0, charIndex + 1);
            if (isDeleting) charIndex--; else charIndex++;
            let typeSpeed = isDeleting ? 50 : 100;
            if (!isDeleting && charIndex === currentWord.length) { typeSpeed = 2000; isDeleting = true; }
            else if (isDeleting && charIndex === 0) { isDeleting = false; wordIndex = (wordIndex + 1) % words.length; typeSpeed = 500; }
            setTimeout(type, typeSpeed);
        }
        setTimeout(type, 2000);
    }

    // ═══════════════════════════════════════════════════════
    //  4. 3D TILT CARDS
    // ═══════════════════════════════════════════════════════
    document.querySelectorAll('.tilt-card').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left, y = e.clientY - rect.top;
            const rotateX = ((y - rect.height / 2) / rect.height / 2) * -10;
            const rotateY = ((x - rect.width / 2) / rect.width / 2) * 10;
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
        });
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale3d(1,1,1)';
        });
    });

    // ═══════════════════════════════════════════════════════
    //  5. IMAGE LIGHTBOX
    // ═══════════════════════════════════════════════════════
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxClose = document.querySelector('.lightbox-close');
    const lightboxCaption = document.getElementById('lightbox-caption');

    document.querySelectorAll('.lightbox-trigger').forEach(trigger => {
        trigger.addEventListener('click', () => {
            const img = trigger.querySelector('img');
            const info = trigger.querySelector('.gallery-info');
            if (img) {
                lightboxImg.src = img.src;
                if (lightboxCaption && info) lightboxCaption.innerHTML = info.innerHTML;
                lightbox.classList.add('show');
                document.body.style.overflow = 'hidden';
            }
        });
    });
    if (lightbox) {
        if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
        lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
        document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLightbox(); });
    }
    function closeLightbox() {
        if (lightbox) { lightbox.classList.remove('show'); document.body.style.overflow = ''; }
    }

    // ═══════════════════════════════════════════════════════
    //  6. GALLERY FILTER
    // ═══════════════════════════════════════════════════════
    const filterBtns = document.querySelectorAll('.gallery-filter-btn');
    const galleryItems = document.querySelectorAll('.gallery-item[data-cat]');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const cat = btn.getAttribute('data-filter');
            galleryItems.forEach(item => {
                const match = cat === 'all' || item.getAttribute('data-cat') === cat;
                item.style.opacity = match ? '1' : '0.2';
                item.style.transform = match ? 'scale(1)' : 'scale(0.95)';
                item.style.pointerEvents = match ? 'auto' : 'none';
            });
        });
    });

    // ═══════════════════════════════════════════════════════
    //  7. TESTIMONIALS SLIDER
    // ═══════════════════════════════════════════════════════
    const slides = document.querySelectorAll('.testimonial-slide');
    const prevBtn = document.querySelector('.testimonial-prev');
    const nextBtn = document.querySelector('.testimonial-next');
    const dots = document.querySelectorAll('.testimonial-dot');
    let currentSlide = 0;

    function goToSlide(n) {
        slides.forEach(s => s.classList.remove('active'));
        dots.forEach(d => d.classList.remove('active'));
        currentSlide = (n + slides.length) % slides.length;
        if (slides[currentSlide]) slides[currentSlide].classList.add('active');
        if (dots[currentSlide]) dots[currentSlide].classList.add('active');
    }

    if (prevBtn) prevBtn.addEventListener('click', () => goToSlide(currentSlide - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => goToSlide(currentSlide + 1));
    dots.forEach((dot, i) => dot.addEventListener('click', () => goToSlide(i)));
    if (slides.length > 0) { goToSlide(0); setInterval(() => goToSlide(currentSlide + 1), 5000); }

    // ═══════════════════════════════════════════════════════
    //  8. AVAILABILITY COUNTDOWN WIDGET
    // ═══════════════════════════════════════════════════════
    const countdownEl = document.getElementById('countdown-display');
    if (countdownEl) {
        // Target: next upcoming peak wedding season (Nov 15)
        const now = new Date();
        let year = now.getFullYear();
        let target = new Date(year, 10, 15); // Nov 15
        if (now > target) target = new Date(year + 1, 10, 15);
        function updateCountdown() {
            const diff = target - new Date();
            const d = Math.floor(diff / 86400000);
            const h = Math.floor((diff % 86400000) / 3600000);
            const m = Math.floor((diff % 3600000) / 60000);
            const s = Math.floor((diff % 60000) / 1000);
            countdownEl.innerHTML = `
                <div class="cd-unit"><span>${d}</span><label>Days</label></div>
                <div class="cd-sep">:</div>
                <div class="cd-unit"><span>${h}</span><label>Hours</label></div>
                <div class="cd-sep">:</div>
                <div class="cd-unit"><span>${m}</span><label>Mins</label></div>
                <div class="cd-sep">:</div>
                <div class="cd-unit"><span>${s}</span><label>Secs</label></div>
            `;
        }
        updateCountdown();
        setInterval(updateCountdown, 1000);
    }

    // ═══════════════════════════════════════════════════════
    //  9. MULTI-STEP BOOKING WIZARD (fully working)
    // ═══════════════════════════════════════════════════════
    const steps = document.querySelectorAll('.wizard-step');
    const indicators = document.querySelectorAll('.step-indicator');
    const lines = document.querySelectorAll('.step-line');
    const nextBtns = document.querySelectorAll('.btn-next');
    const prevBtns = document.querySelectorAll('.btn-prev');
    const wizardForm = document.getElementById('wizardForm');
    const successMsg = document.querySelector('.wizard-success');
    let currentStep = 0;

    function updateWizard() {
        steps.forEach((step, i) => step.classList.toggle('active', i === currentStep));
        indicators.forEach((ind, i) => ind.classList.toggle('active', i <= currentStep));
        lines.forEach((line, i) => line.classList.toggle('active', i < currentStep));
    }

    nextBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const inputs = steps[currentStep].querySelectorAll('input[required], select[required]');
            let valid = true;
            inputs.forEach(i => {
                if (!i.value) { valid = false; i.style.borderColor = '#800020'; }
                else i.style.borderColor = '';
            });
            if (valid && currentStep < steps.length - 1) { currentStep++; updateWizard(); }
            else if (!valid) showToast('Please fill all required fields.', 'error');
        });
    });

    prevBtns.forEach(btn => {
        btn.addEventListener('click', () => { if (currentStep > 0) { currentStep--; updateWizard(); } });
    });

    if (wizardForm) {
        wizardForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const submitBtn = wizardForm.querySelector('button[type="submit"]');
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sealing Decree...';
            submitBtn.disabled = true;

            const keys = ['names', 'email', 'phone', 'style', 'guests', 'month', 'requests'];
            const payload = {};
            keys.forEach(key => {
                const el = wizardForm.querySelector(`[name="${key}"]`);
                if (el) payload[key] = el.value;
            });

            const result = await API.post('/api/bookings', payload);
            steps.forEach(s => s.style.display = 'none');
            const progressEl = document.querySelector('.wizard-progress');
            if (progressEl) progressEl.style.display = 'none';
            successMsg.style.display = 'block';
            if (result.bookingId) {
                const refEl = successMsg.querySelector('.booking-ref');
                if (refEl) refEl.textContent = 'Reference: ' + result.bookingId;
            }
            showToast('Royal Decree submitted successfully!');
        });
    }

    // ═══════════════════════════════════════════════════════
    //  10. NEWSLETTER SUBSCRIPTION (working with localStorage)
    // ═══════════════════════════════════════════════════════
    const newsletterForm = document.getElementById('newsletterForm');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = newsletterForm.querySelector('input[type="email"]').value;
            await API.post('/api/newsletter', { email });
            showToast('You have joined the Royal Circle! 👑');
            newsletterForm.reset();
        });
    }

    // ═══════════════════════════════════════════════════════
    //  11. HEADER SCROLL & MOBILE NAV
    // ═══════════════════════════════════════════════════════
    const header = document.querySelector('.header');
    const scrollTopBtn = document.getElementById('scrollTop');
    const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
    const nav = document.querySelector('.nav');

    window.addEventListener('scroll', () => {
        if (!header) return;
        if (window.scrollY > 50) header.classList.add('scrolled');
        else header.classList.remove('scrolled');
        if (scrollTopBtn) {
            if (window.scrollY > 500) scrollTopBtn.classList.add('visible');
            else scrollTopBtn.classList.remove('visible');
        }
    });

    if (scrollTopBtn) scrollTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    if (mobileMenuToggle) {
        mobileMenuToggle.addEventListener('click', () => {
            nav.classList.toggle('active');
            const icon = mobileMenuToggle.querySelector('i');
            if (nav.classList.contains('active')) icon.classList.replace('fa-bars', 'fa-times');
            else icon.classList.replace('fa-times', 'fa-bars');
        });
    }

    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            nav?.classList.remove('active');
            mobileMenuToggle?.querySelector('i')?.classList.replace('fa-times', 'fa-bars');
        });
    });

    // ═══════════════════════════════════════════════════════
    //  12. SCROLL REVEAL ANIMATIONS
    // ═══════════════════════════════════════════════════════
    const revealObserver = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) { entry.target.classList.add('visible'); obs.unobserve(entry.target); }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
    document.querySelectorAll('.scroll-reveal').forEach(el => revealObserver.observe(el));

    // ═══════════════════════════════════════════════════════
    //  13. ANIMATED COUNTERS
    // ═══════════════════════════════════════════════════════
    const counterObserver = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const target = entry.target;
                const endValue = parseInt(target.getAttribute('data-target'));
                let startValue = 0;
                const increment = endValue / (2000 / 16);
                const updateCounter = () => {
                    startValue += increment;
                    if (startValue < endValue) {
                        target.innerText = Math.ceil(startValue) + '+';
                        requestAnimationFrame(updateCounter);
                    } else {
                        target.innerText = endValue + (endValue === 100 ? '%' : '+');
                    }
                };
                updateCounter();
                obs.unobserve(target);
            }
        });
    }, { threshold: 0.5 });
    document.querySelectorAll('.counter').forEach(counter => counterObserver.observe(counter));

    // ═══════════════════════════════════════════════════════
    //  14. COOKIE CONSENT BANNER
    // ═══════════════════════════════════════════════════════
    if (!localStorage.getItem('vs_cookie_consent')) {
        const banner = document.createElement('div');
        banner.id = 'cookie-banner';
        banner.innerHTML = `
            <div class="cookie-content">
                <i class="fas fa-chess-rook" style="color:var(--gold, #DAA520);font-size:1.5rem;"></i>
                <p>We use cookies to enhance your royal experience on our website.</p>
                <button id="cookie-accept" class="btn btn-gold" style="padding:10px 25px;font-size:0.9rem;">Accept</button>
            </div>`;
        document.body.appendChild(banner);
        setTimeout(() => banner.classList.add('show'), 2000);
        document.getElementById('cookie-accept').addEventListener('click', () => {
            localStorage.setItem('vs_cookie_consent', 'true');
            banner.classList.remove('show');
            setTimeout(() => banner.remove(), 500);
        });
    }

    // Cookie banner style
    const cookieStyle = document.createElement('style');
    cookieStyle.textContent = `
        #cookie-banner { position:fixed; bottom:-150px; left:0; right:0; background:#2A1B18; color:#FFFAF0; padding:20px 30px; z-index:9000; border-top:3px solid #B8860B; transition:bottom 0.5s ease; }
        #cookie-banner.show { bottom:0; }
        .cookie-content { max-width:1200px; margin:0 auto; display:flex; align-items:center; gap:20px; flex-wrap:wrap; }
        .cookie-content p { flex:1; min-width:200px; font-family:'Inter',sans-serif; }
    `;
    document.head.appendChild(cookieStyle);

    // ═══════════════════════════════════════════════════════
    //  15. VIDEO PLAY BUTTON & MODAL
    // ═══════════════════════════════════════════════════════
    const playBtn = document.querySelector('.play-button');
    const videoModal = document.getElementById('video-modal');
    const royalVideo = document.getElementById('royal-video');
    const videoClose = document.getElementById('video-modal-close');
    const heroPlayBtn = document.querySelector('.hero-buttons a[href="#video-tour"]');

    const videoUrl = "https://www.youtube.com/embed/L1W0N55jV-4?autoplay=1&mute=0";

    function openVideoModal() {
        if (videoModal && royalVideo) {
            royalVideo.src = videoUrl;
            videoModal.classList.add('show');
            document.body.style.overflow = 'hidden';
            if (follower) follower.classList.remove('hovering');
        }
    }

    function closeVideoModal() {
        if (videoModal && royalVideo) {
            videoModal.classList.remove('show');
            royalVideo.src = '';
            document.body.style.overflow = '';
        }
    }

    if (playBtn) {
        playBtn.addEventListener('click', (e) => {
            e.preventDefault();
            openVideoModal();
        });
    }

    if (heroPlayBtn) {
        heroPlayBtn.addEventListener('click', (e) => {
            e.preventDefault();
            openVideoModal();
        });
    }

    if (videoModal) {
        if (videoClose) videoClose.addEventListener('click', closeVideoModal);
        videoModal.addEventListener('click', (e) => { if (e.target === videoModal) closeVideoModal(); });
        document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeVideoModal(); });
    }

    // Active nav highlight on scroll
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');
    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                navLinks.forEach(link => {
                    link.classList.remove('active-nav');
                    if (link.getAttribute('href') === '#' + entry.target.id)
                        link.classList.add('active-nav');
                });
            }
        });
    }, { threshold: 0.5 });
    sections.forEach(section => sectionObserver.observe(section));

    const navHighlightStyle = document.createElement('style');
    navHighlightStyle.textContent = `.nav-link.active-nav { color: var(--color-primary) !important; }`;
    document.head.appendChild(navHighlightStyle);

});
