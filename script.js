/* =============================================
   RASHI GUPTA — PORTFOLIO SCRIPTS
   3D wireframe sphere, scroll animations, nav interactions
   ============================================= */

// ---- 3D Wireframe Sphere on Canvas ----
(function initHeroCanvas() {
    const canvas = document.getElementById('heroCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let width, height;
    let animationId;
    let mouseX = 0, mouseY = 0;

    function resize() {
        const rect = canvas.parentElement.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;
        width = rect.width;
        height = rect.height;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        canvas.style.width = width + 'px';
        canvas.style.height = height + 'px';
        ctx.scale(dpr, dpr);
    }

    resize();
    window.addEventListener('resize', resize);

    // Sphere parameters
    const radius = Math.min(width, height) * 0.35;
    const latLines = 12;
    const lonLines = 16;

    let rotX = 0.3;
    let rotY = 0;

    // Track mouse for interactive rotation
    canvas.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        mouseX = ((e.clientX - rect.left) / width - 0.5) * 2;
        mouseY = ((e.clientY - rect.top) / height - 0.5) * 2;
    });

    function project(x, y, z) {
        const perspective = 800;
        const scale = perspective / (perspective + z);
        return {
            x: width / 2 + x * scale,
            y: height / 2 + y * scale,
            scale: scale
        };
    }

    function rotatePoint(x, y, z, rx, ry) {
        // Rotate around Y axis
        let cosY = Math.cos(ry), sinY = Math.sin(ry);
        let x1 = x * cosY - z * sinY;
        let z1 = x * sinY + z * cosY;

        // Rotate around X axis
        let cosX = Math.cos(rx), sinX = Math.sin(rx);
        let y1 = y * cosX - z1 * sinX;
        let z2 = y * sinX + z1 * cosX;

        return { x: x1, y: y1, z: z2 };
    }

    function spherePoint(lat, lon, r) {
        const x = r * Math.sin(lat) * Math.cos(lon);
        const y = r * Math.cos(lat);
        const z = r * Math.sin(lat) * Math.sin(lon);
        return { x, y, z };
    }

    function drawSphere(time) {
        ctx.clearRect(0, 0, width, height);

        // Auto-rotate with mouse influence
        rotY += 0.004;
        const targetRotX = 0.3 + mouseY * 0.3;
        const targetRotY = rotY + mouseX * 0.5;

        const r = Math.min(width, height) * 0.35;

        // Draw latitude lines
        for (let i = 1; i < latLines; i++) {
            const lat = (i / latLines) * Math.PI;
            ctx.beginPath();
            let first = true;

            for (let j = 0; j <= lonLines * 4; j++) {
                const lon = (j / (lonLines * 4)) * Math.PI * 2;
                const pt = spherePoint(lat, lon, r);
                const rotated = rotatePoint(pt.x, pt.y, pt.z, targetRotX, targetRotY);
                const projected = project(rotated.x, rotated.y, rotated.z);

                if (first) {
                    ctx.moveTo(projected.x, projected.y);
                    first = false;
                } else {
                    ctx.lineTo(projected.x, projected.y);
                }
            }

            const alpha = 0.15 + Math.sin(lat) * 0.1;
            ctx.strokeStyle = `rgba(99, 102, 241, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.stroke();
        }

        // Draw longitude lines
        for (let j = 0; j < lonLines; j++) {
            const lon = (j / lonLines) * Math.PI * 2;
            ctx.beginPath();
            let first = true;

            for (let i = 0; i <= latLines * 4; i++) {
                const lat = (i / (latLines * 4)) * Math.PI;
                const pt = spherePoint(lat, lon, r);
                const rotated = rotatePoint(pt.x, pt.y, pt.z, targetRotX, targetRotY);
                const projected = project(rotated.x, rotated.y, rotated.z);

                if (first) {
                    ctx.moveTo(projected.x, projected.y);
                    first = false;
                } else {
                    ctx.lineTo(projected.x, projected.y);
                }
            }

            const alpha = 0.12 + Math.abs(Math.sin(lon + time * 0.001)) * 0.08;
            ctx.strokeStyle = `rgba(139, 92, 246, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.stroke();
        }

        // Draw dots at intersections
        for (let i = 0; i <= latLines; i++) {
            const lat = (i / latLines) * Math.PI;
            for (let j = 0; j < lonLines; j++) {
                const lon = (j / lonLines) * Math.PI * 2;
                const pt = spherePoint(lat, lon, r);
                const rotated = rotatePoint(pt.x, pt.y, pt.z, targetRotX, targetRotY);

                // Only draw front-facing dots
                if (rotated.z > -r * 0.2) {
                    const projected = project(rotated.x, rotated.y, rotated.z);
                    const dotAlpha = 0.3 + (rotated.z / r) * 0.4;
                    const dotSize = 1.5 + projected.scale * 1.2;

                    ctx.beginPath();
                    ctx.arc(projected.x, projected.y, dotSize, 0, Math.PI * 2);
                    ctx.fillStyle = `rgba(99, 102, 241, ${Math.max(0.1, dotAlpha)})`;
                    ctx.fill();
                }
            }
        }

        // Floating particles
        const particleCount = 20;
        for (let i = 0; i < particleCount; i++) {
            const angle = (i / particleCount) * Math.PI * 2 + time * 0.0003;
            const dist = r * 1.3 + Math.sin(time * 0.002 + i) * 30;
            const px = Math.cos(angle) * dist;
            const py = Math.sin(angle * 0.7 + time * 0.001) * dist * 0.3;
            const pz = Math.sin(angle) * dist * 0.5;

            const rotated = rotatePoint(px, py, pz, targetRotX * 0.5, targetRotY * 0.3);
            const projected = project(rotated.x, rotated.y, rotated.z);

            const particleAlpha = 0.15 + Math.sin(time * 0.003 + i * 0.5) * 0.1;
            ctx.beginPath();
            ctx.arc(projected.x, projected.y, 2, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(139, 92, 246, ${particleAlpha})`;
            ctx.fill();
        }

        animationId = requestAnimationFrame(() => drawSphere(performance.now()));
    }

    drawSphere(0);

    // Clean up on page unload
    window.addEventListener('beforeunload', () => cancelAnimationFrame(animationId));
})();


// ---- Scroll Animations (Intersection Observer) ----
(function initScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    // Add fade-in class to animatable elements
    const animatables = document.querySelectorAll(
        '.about-card, .skill-card, .project-card, .contact-card, .contact-quote, .section-header'
    );

    animatables.forEach((el, i) => {
        el.classList.add('fade-in');
        el.style.transitionDelay = `${i % 4 * 0.1}s`;
        observer.observe(el);
    });
})();


// ---- Active Nav Link on Scroll ----
(function initActiveNav() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link[data-section]');

    function updateActiveLink() {
        const scrollPos = window.scrollY + 120;

        sections.forEach((section) => {
            const top = section.offsetTop;
            const height = section.offsetHeight;
            const id = section.getAttribute('id');

            if (scrollPos >= top && scrollPos < top + height) {
                navLinks.forEach((link) => {
                    link.classList.remove('active');
                    if (link.getAttribute('data-section') === id) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }

    window.addEventListener('scroll', updateActiveLink, { passive: true });
    updateActiveLink();
})();


// ---- Mobile Nav Toggle ----
(function initMobileNav() {
    const toggle = document.getElementById('navToggle');
    const navLinks = document.querySelector('.nav-links');

    if (!toggle || !navLinks) return;

    toggle.addEventListener('click', () => {
        toggle.classList.toggle('active');
        navLinks.classList.toggle('open');
    });

    // Close menu when a link is clicked
    navLinks.querySelectorAll('.nav-link').forEach((link) => {
        link.addEventListener('click', () => {
            toggle.classList.remove('active');
            navLinks.classList.remove('open');
        });
    });
})();


// ---- Smooth Scroll for all anchor links ----
(function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });
})();


// ---- Navbar Background on Scroll ----
(function initNavScroll() {
    const navbar = document.getElementById('navbar');
    if (!navbar) return;

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.style.top = '8px';
        } else {
            navbar.style.top = '16px';
        }
    }, { passive: true });
})();
