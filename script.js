// Initialize Lenis for smooth scrolling
const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    direction: 'vertical',
    gestureDirection: 'vertical',
    smooth: true,
    mouseMultiplier: 1,
    smoothTouch: false,
    touchMultiplier: 2,
    infinite: false,
});

function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
}
requestAnimationFrame(raf);

// Integrate Lenis with GSAP ScrollTrigger
gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
});
gsap.ticker.lagSmoothing(0);

// Preloader Logic
const preloader = document.querySelector('.preloader');
const counter = document.querySelector('.preloader-counter');

let progress = 0;
const updateCounter = setInterval(() => {
    progress += Math.floor(Math.random() * 5) + 1;
    if (progress > 100) progress = 100;
    
    counter.textContent = progress + '%';
    
    if (progress === 100) {
        clearInterval(updateCounter);
        gsap.to(preloader, {
            yPercent: -100,
            duration: 1.5,
            ease: 'power4.inOut',
            delay: 0.2,
            onComplete: () => {
                preloader.style.display = 'none';
                initAnimations();
            }
        });
    }
}, 75);

// GSAP MatchMedia for responsive animations
let mm = gsap.matchMedia();

// Custom Cursor
const cursorDot = document.querySelector('.cursor-dot');
const cursorRing = document.querySelector('.cursor-ring');

mm.add("(min-width: 769px)", () => {
    const onMouseMove = (e) => {
        gsap.to(cursorDot, {
            x: e.clientX,
            y: e.clientY,
            duration: 0.1,
            ease: 'power2.out',
            overwrite: 'auto'
        });
        
        gsap.to(cursorRing, {
            x: e.clientX,
            y: e.clientY,
            duration: 0.4,
            ease: 'power3.out',
            overwrite: 'auto'
        });
    };
    
    window.addEventListener('mousemove', onMouseMove);

    const hoverElements = document.querySelectorAll('a, button, .service-row, .magnetic-btn');
    const onHoverEnter = () => cursorRing.classList.add('hover');
    const onHoverLeave = () => cursorRing.classList.remove('hover');
    
    hoverElements.forEach(el => {
        el.addEventListener('mouseenter', onHoverEnter);
        el.addEventListener('mouseleave', onHoverLeave);
    });

    const workImages = document.querySelectorAll('[data-cursor-text]');
    const onTextHoverEnter = (e) => {
        cursorRing.classList.add('hover-text');
        cursorRing.setAttribute('data-text', e.target.getAttribute('data-cursor-text') || 'View');
        cursorDot.style.opacity = '0';
    };
    const onTextHoverLeave = () => {
        cursorRing.classList.remove('hover-text');
        cursorRing.removeAttribute('data-text');
        cursorDot.style.opacity = '1';
    };

    workImages.forEach(img => {
        img.addEventListener('mouseenter', onTextHoverEnter);
        img.addEventListener('mouseleave', onTextHoverLeave);
    });
    
    return () => {
        window.removeEventListener('mousemove', onMouseMove);
        hoverElements.forEach(el => {
            el.removeEventListener('mouseenter', onHoverEnter);
            el.removeEventListener('mouseleave', onHoverLeave);
        });
        workImages.forEach(img => {
            img.removeEventListener('mouseenter', onTextHoverEnter);
            img.removeEventListener('mouseleave', onTextHoverLeave);
        });
        gsap.set([cursorDot, cursorRing], { clearProps: "all" });
        cursorRing.classList.remove('hover', 'hover-text');
    };
});

// Magnetic Buttons
const magneticBtns = document.querySelectorAll('.magnetic-btn');
magneticBtns.forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        
        gsap.to(btn, {
            x: x * 0.3,
            y: y * 0.3,
            duration: 0.4,
            ease: 'power3.out',
            overwrite: 'auto'
        });
        
        const text = btn.querySelector('.btn-text') || btn.querySelector('span') || btn;
        if(text !== btn) {
            gsap.to(text, {
                x: x * 0.1,
                y: y * 0.1,
                duration: 0.4,
                ease: 'power3.out',
                overwrite: 'auto'
            });
        }
    });
    
    btn.addEventListener('mouseleave', () => {
        gsap.to(btn, {
            x: 0,
            y: 0,
            duration: 0.7,
            ease: 'elastic.out(1, 0.3)',
            overwrite: 'auto'
        });
        
        const text = btn.querySelector('.btn-text') || btn.querySelector('span');
        if(text) {
            gsap.to(text, {
                x: 0,
                y: 0,
                duration: 0.7,
                ease: 'elastic.out(1, 0.3)',
                overwrite: 'auto'
            });
        }
    });
});

// Three.js Background Setup (Hero)
function initThreeJS() {
    const canvas = document.getElementById('hero-canvas');
    const scene = new THREE.Scene();
    
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 30;

    const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Create a particle system for an elegant abstract feel
    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = window.innerWidth > 768 ? 1500 : 500; // Reduce for mobile
    
    const posArray = new Float32Array(particlesCount * 3);
    
    for(let i = 0; i < particlesCount * 3; i++) {
        posArray[i] = (Math.random() - 0.5) * 100;
    }
    
    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    
    const particlesMaterial = new THREE.PointsMaterial({
        size: 0.15,
        color: 0xFF6B4A,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending
    });
    
    const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particlesMesh);

    // Mouse interaction for particles
    let mouseX = 0;
    let mouseY = 0;
    
    if (window.innerWidth > 768) {
        document.addEventListener('mousemove', (event) => {
            mouseX = (event.clientX / window.innerWidth) - 0.5;
            mouseY = (event.clientY / window.innerHeight) - 0.5;
        });
    }

    const clock = new THREE.Clock();

    function animate() {
        requestAnimationFrame(animate);
        const elapsedTime = clock.getElapsedTime();
        
        // Gentle rotation
        particlesMesh.rotation.y = elapsedTime * 0.05;
        particlesMesh.rotation.x = elapsedTime * 0.02;
        
        // Parallax effect on mouse move
        particlesMesh.position.x += (mouseX * 5 - particlesMesh.position.x) * 0.05;
        particlesMesh.position.y += (-mouseY * 5 - particlesMesh.position.y) * 0.05;
        
        renderer.render(scene, camera);
    }
    
    animate();

    // Handle Resize
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
}

initThreeJS();

// Service Hover Preview Logic
const serviceRows = document.querySelectorAll('.service-row');
const previewContainer = document.querySelector('.service-image-preview');
const previewImg = previewContainer.querySelector('img');

mm.add("(min-width: 769px)", () => {
    const onEnter = (e) => {
        const imgSrc = e.currentTarget.getAttribute('data-image');
        previewImg.src = imgSrc;
        previewContainer.classList.add('active');
    };
    
    const onMove = (e) => {
        gsap.to(previewContainer, {
            x: e.clientX,
            y: e.clientY,
            duration: 0.5,
            ease: 'power3.out',
            overwrite: 'auto'
        });
    };
    
    const onLeave = () => {
        previewContainer.classList.remove('active');
    };

    serviceRows.forEach(row => {
        row.addEventListener('mouseenter', onEnter);
        row.addEventListener('mousemove', onMove);
        row.addEventListener('mouseleave', onLeave);
    });

    return () => {
        serviceRows.forEach(row => {
            row.removeEventListener('mouseenter', onEnter);
            row.removeEventListener('mousemove', onMove);
            row.removeEventListener('mouseleave', onLeave);
        });
        previewContainer.classList.remove('active');
    };
});

// Portfolio Filter Logic
const filterBtns = document.querySelectorAll('.filter-btn');
const workCards = document.querySelectorAll('.work-card');

function updateStaggerClasses() {
    let visibleCount = 0;
    workCards.forEach(card => {
        if (card.style.display !== 'none') {
            if (visibleCount % 2 !== 0) {
                card.classList.add('stagger');
            } else {
                card.classList.remove('stagger');
            }
            visibleCount++;
        } else {
            card.classList.remove('stagger');
        }
    });
}

// Initial stagger setup
updateStaggerClasses();

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        // Remove active class from all
        filterBtns.forEach(b => b.classList.remove('active'));
        // Add active class to clicked
        btn.classList.add('active');
        
        const filterValue = btn.getAttribute('data-filter');
        
        workCards.forEach(card => {
            if (filterValue === 'all' || card.getAttribute('data-category') === filterValue) {
                gsap.to(card, {
                    opacity: 1,
                    scale: 1,
                    duration: 0.5,
                    display: 'flex',
                    ease: 'power2.out',
                    overwrite: 'auto',
                    onComplete: updateStaggerClasses
                });
            } else {
                gsap.to(card, {
                    opacity: 0,
                    scale: 0.9,
                    duration: 0.4,
                    display: 'none',
                    ease: 'power2.in',
                    overwrite: 'auto',
                    onComplete: updateStaggerClasses
                });
            }
        });
        
        // Refresh ScrollTrigger after layout shift
        setTimeout(() => {
            ScrollTrigger.refresh();
        }, 600);
    });
});

// GSAP Animations (Called after preloader)
function initAnimations() {
    gsap.registerPlugin(ScrollTrigger);

    // Hero Text Split & Reveal
    let heroTitle = new SplitType('[data-split]', { types: 'lines, words, chars' });
    let aboutText = new SplitType('[data-split-scroll]', { types: 'words' });
    
    // Resize listener for SplitType
    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            heroTitle.revert();
            aboutText.revert();
            heroTitle = new SplitType('[data-split]', { types: 'lines, words, chars' });
            aboutText = new SplitType('[data-split-scroll]', { types: 'words' });
            ScrollTrigger.refresh();
        }, 250);
    });

    gsap.from(heroTitle.chars, {
        yPercent: 100,
        opacity: 0,
        rotationZ: 10,
        duration: 1.2,
        ease: 'power4.out',
        stagger: 0.02,
        delay: 0.1
    });

    gsap.from('.hero-bottom > *', {
        y: 30,
        opacity: 0,
        duration: 1,
        ease: 'power3.out',
        stagger: 0.2,
        delay: 0.8
    });

    // About Text Scroll Reveal
    gsap.from(aboutText.words, {
        scrollTrigger: {
            trigger: '.about',
            start: 'top 80%',
            end: 'center center',
            scrub: 0.5
        },
        opacity: 0.1,
        stagger: 0.1,
        duration: 1
    });

    // Stats Counter Animation
    const stats = document.querySelectorAll('.stat-number');
    stats.forEach(stat => {
        const target = parseInt(stat.getAttribute('data-target'));
        
        ScrollTrigger.create({
            trigger: stat,
            start: 'top 90%',
            once: true,
            onEnter: () => {
                let current = 0;
                const duration = 2000; // ms
                const step = target / (duration / 16);
                
                const update = setInterval(() => {
                    current += step;
                    if(current >= target) {
                        stat.textContent = target + '+';
                        clearInterval(update);
                    } else {
                        stat.textContent = Math.floor(current);
                    }
                }, 16);
            }
        });
    });

    // Services Stagger Reveal
    gsap.from('.service-row', {
        scrollTrigger: {
            trigger: '.services-list',
            start: 'top 85%'
        },
        y: 50,
        opacity: 0,
        duration: 0.8,
        stagger: 0.15,
        ease: 'power3.out'
    });

    // Work Cards Parallax & Reveal
    const cards = document.querySelectorAll('.work-card');
    cards.forEach((card, i) => {
        gsap.from(card, {
            scrollTrigger: {
                trigger: card,
                start: 'top 85%',
                toggleActions: 'play none none reverse'
            },
            x: i % 2 === 0 ? -100 : 100,
            opacity: 0,
            duration: 1,
            ease: 'power3.out'
        });
        
        // Parallax effect on image
        gsap.to(card.querySelector('.work-img'), {
            scrollTrigger: {
                trigger: card,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1
            },
            yPercent: 15,
            ease: 'none'
        });
    });

    // Process Horizontal Scroll
    const processContainer = document.querySelector('.process-wrapper');
    const sections = gsap.utils.toArray('.process-step');
    
    mm.add("(min-width: 769px)", () => {
        let horizontalScroll = gsap.to(sections, {
            xPercent: -100 * (sections.length - 1),
            ease: "none",
            scrollTrigger: {
                trigger: ".process-horizontal-container",
                pin: true,
                scrub: 1,
                end: () => "+=" + processContainer.offsetWidth
            }
        });
        
        return () => {
            if(horizontalScroll) horizontalScroll.kill();
        };
    });

    // Refresh ScrollTrigger to ensure all calculations are correct
    setTimeout(() => {
        ScrollTrigger.refresh();
    }, 500);
}

// Anchor links smooth scroll
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = this.getAttribute('href');
        if (target !== '#') {
            lenis.scrollTo(target, { offset: -50 });
        }
    });
});

// Contact Form Submission
const contactForm = document.querySelector('.contact-form');
const formFeedback = document.getElementById('form-feedback');

if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const btn = contactForm.querySelector('button[type="submit"]');
        const textElement = btn.querySelector('.btn-text') || btn;
        const originalText = textElement.textContent;
        
        // Basic validation
        const formData = new FormData(contactForm);
        const name = formData.get('name').trim();
        const email = formData.get('email').trim();
        const message = formData.get('message').trim();
        
        if (!name || !email || !message) {
            showFeedback('Please fill out all fields.', 'error');
            return;
        }
        
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            showFeedback('Please enter a valid email address.', 'error');
            return;
        }
        
        // Loading state
        textElement.textContent = 'Sending...';
        btn.style.pointerEvents = 'none';
        btn.style.opacity = '0.7';
        if(formFeedback) formFeedback.className = 'form-feedback';
        
        try {
            const response = await fetch("https://formsubmit.co/ajax/pmunavir33@gmail.com", {
                method: "POST",
                headers: { 
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    name: name,
                    email: email,
                    message: message,
                    _subject: `New Portfolio Contact from ${name}`,
                    _template: "table"
                })
            });
            
            const result = await response.json();
            
            if (response.ok) {
                showFeedback('Message sent successfully! I will get back to you soon.', 'success');
                contactForm.reset();
            } else {
                throw new Error(result.message || 'Something went wrong.');
            }
        } catch (error) {
            showFeedback('Failed to send message. Please try again later.', 'error');
            console.error('Email error:', error);
        } finally {
            textElement.textContent = originalText;
            btn.style.pointerEvents = 'auto';
            btn.style.opacity = '1';
        }
    });
    
    function showFeedback(msg, type) {
        if (!formFeedback) return;
        formFeedback.textContent = msg;
        formFeedback.className = 'form-feedback ' + type;
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
            formFeedback.className = 'form-feedback';
        }, 5000);
    }
}

// Mobile Menu Logic
const hamburger = document.querySelector('.hamburger');
const mobileMenu = document.querySelector('.mobile-menu');
const mobileLinksItems = document.querySelectorAll('.mobile-link');
const mobileSocials = document.querySelector('.mobile-socials');
let menuOpen = false;

if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
        menuOpen = !menuOpen;
        if (menuOpen) {
            hamburger.classList.add('active');
            lenis.stop(); // Prevent scrolling
            gsap.to(mobileMenu, {
                clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)',
                duration: 0.8,
                ease: 'power4.inOut',
                onStart: () => {
                    mobileMenu.classList.add('active');
                    mobileMenu.style.visibility = 'visible';
                }
            });
            gsap.fromTo(mobileLinksItems, 
                { y: 50, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.5, stagger: 0.1, delay: 0.4, ease: 'power3.out' }
            );
            gsap.to(mobileSocials, { opacity: 1, duration: 0.5, delay: 0.8 });
        } else {
            closeMenu();
        }
    });

    mobileLinksItems.forEach(link => {
        link.addEventListener('click', (e) => {
            const target = link.getAttribute('href');
            if (target !== '#') {
                closeMenu();
                setTimeout(() => {
                    lenis.scrollTo(target, { offset: -50 });
                }, 800); // Wait for menu close animation
            }
        });
    });

    function closeMenu() {
        menuOpen = false;
        hamburger.classList.remove('active');
        lenis.start(); // Allow scrolling
        gsap.to(mobileMenu, {
            clipPath: 'polygon(0 0, 100% 0, 100% 0, 0 0)',
            duration: 0.8,
            ease: 'power4.inOut',
            onComplete: () => {
                mobileMenu.classList.remove('active');
                mobileMenu.style.visibility = 'hidden';
                gsap.set(mobileLinksItems, { y: 50, opacity: 0 });
                gsap.set(mobileSocials, { opacity: 0 });
            }
        });
    }
}
