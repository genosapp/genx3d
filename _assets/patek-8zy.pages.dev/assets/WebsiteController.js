// MAGIC NUMBERS: Total 3D units the watch should travel from top to bottom of the page.
// Mobile requires a higher number because the screen aspect ratio is taller, meaning more 3D space is visible.

window.addEventListener('DOMContentLoaded', () => {
    const header = document.createElement('header');
    header.id = 'wm-header';
    const closeIcon = `<svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" fill="currentColor" style="width: 24px; height: 24px; display: block;"><polygon points="88,13.1 82.9,8 48,42.9 13.1,8 8,13.1 42.9,48 8,82.9 13.1,88 48,53.1 82.9,88 88,82.9 53.1,48 "/></svg>`;
    header.innerHTML = '<div id="wm-logo-slot"></div><button id="wm-close-btn">' + closeIcon + '</button>';
    document.body.appendChild(header);

    const textGroup = document.createElement('div');
    textGroup.id = 'wm-text-group';
    textGroup.innerHTML = '<div id="wm-comp-text">GRAND COMPLICATIONS<br>5520RG-001</div><button id="wm-view-btn">View Watch</button>';
    document.body.appendChild(textGroup);

    window.showComplicationText = function () {
        const compText = document.getElementById('wm-comp-text');
        const viewBtn = document.getElementById('wm-view-btn');
        if (compText) compText.classList.add('visible');
        if (viewBtn) viewBtn.classList.add('visible');
    };

    function rotateWatchDirectly(isClosing) {
        window.isWebflowSectionOpen = !isClosing;

        const app = window.pcApp || (window.pc && window.pc.Application && window.pc.Application.getApplication());
        if (!app) return;

        const pivotEntity = app.root.findByName('Watch_Pivot');
        if (!pivotEntity) return;

        const rotateScript = pivotEntity.script && pivotEntity.script.rotateWatch ? pivotEntity.script.rotateWatch : null;

        if (rotateScript) rotateScript.enabled = false;

        const startX = rotateScript ? rotateScript.currentPitch : pivotEntity.getLocalEulerAngles().x;
        const startY = rotateScript ? rotateScript.currentYaw : pivotEntity.getLocalEulerAngles().y;

        const defaultX = rotateScript && rotateScript.defaultPitch !== undefined ? rotateScript.defaultPitch : 0;
        const defaultY = rotateScript && rotateScript.defaultYaw !== undefined ? rotateScript.defaultYaw : 0;

        let diffY = (defaultY - startY) % 360;
        if (diffY > 180) diffY -= 360;
        if (diffY < -180) diffY += 360;

        const spinDirection = isClosing ? -360 : 360;
        const targetY = startY + diffY + spinDirection;

        const proxyObj = { x: startX, y: startY, z: 0 };

        if (window.gsap) {
            const tl = gsap.timeline({
                onUpdate: function () {
                    const pPitch = rotateScript ? rotateScript.parallaxPitch : 0;
                    const pYaw = rotateScript ? rotateScript.parallaxYaw : 0;
                    pivotEntity.setLocalEulerAngles(proxyObj.x + pPitch, proxyObj.y + pYaw, proxyObj.z);
                },
                onComplete: function () {
                    if (rotateScript) {
                        rotateScript.currentYaw = defaultY;
                        rotateScript.targetYaw = defaultY;
                        rotateScript.currentPitch = defaultX;
                        rotateScript.targetPitch = defaultX;
                        if (rotateScript.velocity) rotateScript.velocity.set(0, 0);
                        rotateScript.enabled = true;
                    }
                    console.log("DEBUG: Rotation complete");
                }
            });

            tl.to(proxyObj, {
                y: targetY,
                x: defaultX,
                duration: 2.5,
                ease: "power3.inOut"
            }, 0);

            tl.to(proxyObj, {
                z: 20,
                duration: 1.25,
                ease: "power3.in"
            }, 0);

            tl.to(proxyObj, {
                z: 0,
                duration: 1.25,
                ease: "power3.out"
            }, 1.25);
        }
    }

    const viewBtn = document.getElementById('wm-view-btn');
    const closeBtn = document.getElementById('wm-close-btn');
    const compText = document.getElementById('wm-comp-text');

    let headerBgTimer;
    let logoShrunk = false;

    function animateLogoToHeader(isOpening) {
        const logo = document.getElementById('wm-header-logo') || document.getElementById('custom-splash-logo');
        const header = document.getElementById('wm-header');

        if (!logo || !header) return;

        logo.style.setProperty('z-index', '100000', 'important');

        if (headerBgTimer) clearTimeout(headerBgTimer);

        if (isOpening) {
            headerBgTimer = setTimeout(() => {
                header.classList.add('scrolled');
            }, 1000);

            if (window.gsap) {
                gsap.to(logo, {
                    top: 25,
                    left: '50%',
                    width: 140,
                    duration: 0.8,
                    clipPath: 'inset(0% 0% 50% 0%)',
                    delay: 0.5,
                    ease: 'power3.inOut',
                    onStart: function () {
                        logo.style.transform = 'translateX(-50%)';
                    }
                });
            }
        } else {
            header.classList.remove('scrolled');

            if (window.gsap) {
                gsap.to(logo, {
                    top: logo.dataset.originTop || '50%',
                    left: logo.dataset.originLeft || '50%',
                    width: logo.dataset.originWidth || '320px',
                    clipPath: 'inset(0% 0% 0% 0%)',
                    duration: 0.8,
                    delay: 0,
                    ease: 'power3.inOut',
                    onComplete: function () {
                        logo.style.transform = logo.dataset.originTransform || 'translateX(-50%)';
                    }
                });
            }
        }
    }

    viewBtn.addEventListener('click', () => {
        if (window.animateBackground) window.animateBackground(true);
        rotateWatchDirectly(false);

        document.getElementById('wm-header').classList.add('show-close');
        if (compText) compText.classList.remove('visible');
        viewBtn.classList.remove('visible');

        animateLogoToHeader(true);

        const webflowContent = document.getElementById('patek-website-content');
        if (webflowContent) {
            webflowContent.style.display = 'block';
            void webflowContent.offsetHeight;

            requestAnimationFrame(() => {
                requestAnimationFrame(() => {

                    // ✅ ADDED: Init section Lenis now that the div is visible
                    if (window.initSectionLenis) window.initSectionLenis();

                    if (window.lenis) {
                        window.lenis.resize();
                    }

                    ScrollTrigger.refresh();
                    revealPatekHeadings();
                    console.log("✅ Lenis + ScrollTrigger refreshed");
                });
            });
        }

        document.body.classList.add('wm-section-open');

        setTimeout(() => {
            if (window.Webflow && window.Webflow.require('ix2')) {
                window.Webflow.destroy();
                window.Webflow.ready();
                window.Webflow.require('ix2').init();
                document.dispatchEvent(new Event('readystatechange'));
                window.dispatchEvent(new Event('resize'));
                window.dispatchEvent(new Event('scroll'));
            }
        }, 1200);
    });

    closeBtn.addEventListener('click', () => {
        const webflowContent = document.getElementById('patek-website-content');

        const executeClose = () => {
            if (window.animateBackground) window.animateBackground(false);
            rotateWatchDirectly(true);

            const header = document.getElementById('wm-header');
            if (header) header.classList.remove('show-close');
            if (compText) compText.classList.add('visible');
            viewBtn.classList.add('visible');

            animateLogoToHeader(false);
            document.body.classList.remove('wm-section-open');

            // ✅ ADDED: Destroy section Lenis on close
            if (window.destroySectionLenis) window.destroySectionLenis();

            if (webflowContent) webflowContent.scrollTop = 0;

            setTimeout(() => {
                if (!document.body.classList.contains('wm-section-open') && webflowContent) {
                    webflowContent.style.display = 'none';
                }
            }, 1200);
        };

        let currentScroll = webflowContent ? webflowContent.scrollTop : 0;

        if (currentScroll > 10 && window.gsap) {
            const header = document.getElementById('wm-header');
            if (header) header.classList.remove('show-close');

            const proxy = { y: currentScroll };
            gsap.to(proxy, {
                y: 0,
                duration: 1.2,
                ease: "power3.inOut",
                onUpdate: function () {
                    if (webflowContent) webflowContent.scrollTop = proxy.y;
                },
                onComplete: executeClose
            });
        } else {
            executeClose();
        }
    });

    function handleScroll() {
        const webflowContent = document.getElementById('patek-website-content');
        let scrollY = webflowContent ? webflowContent.scrollTop : 0;

        const logo = document.getElementById('wm-header-logo') || document.getElementById('custom-splash-logo');
        const header = document.getElementById('wm-header');

        const isSectionOpen = document.body.classList.contains('wm-section-open') || window.isWebflowSectionOpen === true;
        const app = window.pcApp || (window.pc && window.pc.Application && window.pc.Application.getApplication());

        if (app && isSectionOpen) {
            const pivotEntity = app.root.findByName('Watch_Pivot');

            if (pivotEntity) {
                if (pivotEntity.baseY === undefined) {
                    pivotEntity.baseY = pivotEntity.getLocalPosition().y;
                }

                let newY = pivotEntity.baseY;

                if (webflowContent) {
                    const maxScroll = Math.max(1, webflowContent.scrollHeight - webflowContent.clientHeight);

                    let progress = scrollY / maxScroll;
                    if (progress > 1) progress = 1;
                    if (progress < 0) progress = 0;

                    const isMobileScreen = window.innerWidth <= 768;
                    const maxTravelDistance = isMobileScreen ? 6 : 4;

                    newY = pivotEntity.baseY + (progress * maxTravelDistance);
                }

                pivotEntity.setLocalPosition(
                    pivotEntity.getLocalPosition().x,
                    newY,
                    pivotEntity.getLocalPosition().z
                );
            }
        }

        if (!logo || !header) return;

        const threshold = 80;

        if (scrollY > threshold && !logoShrunk) {
            logoShrunk = true;
            header.classList.add('scrolled');
        } else if (scrollY <= threshold && logoShrunk) {
            logoShrunk = false;
            header.classList.remove('scrolled');
        }
    }

    const contentDiv = document.getElementById('patek-website-content');

    document.addEventListener('touchmove', function (e) {
        const isSectionOpen = document.body.classList.contains('wm-section-open');
        if (isSectionOpen && contentDiv && contentDiv.contains(e.target)) {
            return;
        }
        if (!window.lenis) {
            e.preventDefault();
        }
    }, { passive: false });

    if (contentDiv) {
        contentDiv.addEventListener('touchstart', function () {
            // Lenis handles this — no 1px hack needed
        }, { passive: true });

        contentDiv.addEventListener('scroll', handleScroll, { passive: true });

        contentDiv.addEventListener('scroll', function () {
            window.dispatchEvent(new Event('scroll'));
        }, { passive: true });
    }

    window.addEventListener('scroll', handleScroll, true);

    gsap.registerPlugin(ScrollTrigger);

    const photos = document.querySelectorAll('.patek-photo');

    photos.forEach(photo => {
        gsap.fromTo(photo,
            { scale: 0.8 },
            {
                scale: 1,
                duration: 1.2,
                ease: "power3.out",
                scrollTrigger: {
                    trigger: photo,
                    scroller: "#patek-website-content",
                    start: "top 85%",
                    toggleActions: "play none none reverse"
                }
            }
        );
    });

    const parallaxContainers = document.querySelectorAll('.parallax-container, .patek-img-parallax1, .patek-img-parallax2');

    parallaxContainers.forEach(container => {
        const image = container.querySelector('img');
        if (!image) return;

        gsap.fromTo(image,
            { yPercent: -15 },
            {
                yPercent: 15,
                ease: "none",
                scrollTrigger: {
                    trigger: container,
                    scroller: "#patek-website-content",
                    start: "top bottom",
                    end: "bottom top",
                    scrub: true
                }
            }
        );
    });


    const parallaxConfigs = [
        {
            trigger: '.parallax-container',
            target: '.parallax-container img',
            speed: 15
        },
        {
            trigger: '.patek-img-parallax1',
            target: '.patek-img-parallax1',
            speed: 5
        },
        {
            trigger: '.patek-img-parallax2',
            target: '.patek-img-parallax2',
            speed: 30
        }
    ];

    parallaxConfigs.forEach(config => {

        gsap.set(config.target, {
            yPercent: -config.speed,
            force3D: true
        });

        gsap.to(config.target, {
            yPercent: config.speed,
            ease: "none",
            force3D: true,
            scrollTrigger: {
                trigger: config.trigger,
                scroller: "#patek-website-content",
                start: "top bottom",
                end: "bottom top",
                scrub: true
            }
        });

    });

    function revealPatekHeadings() {
        console.log("DEBUG: revealPatekHeadings called");
        const headings = document.querySelectorAll('.patek-headingtxt');
        console.log("FOUND HEADINGS:", headings.length);
        if (!headings.length) return;

        gsap.killTweensOf(headings);

        gsap.set(headings, {
            opacity: 0,
            y: 10,
            force3D: true
        });

        void document.body.offsetWidth;

        gsap.delayedCall(0.8, () => {
            ScrollTrigger.refresh();
            gsap.to(headings, {
                opacity: 1,
                y: 0,
                duration: 1.8,
                stagger: 0.12,
                ease: "power2.out",
                force3D: true,
                overwrite: true
            });
        });
    }

    const storyTexts = document.querySelectorAll('.patek-storytxt');

    storyTexts.forEach(text => {
        gsap.fromTo(text,
            { opacity: 0, y: 20 },
            {
                opacity: 1,
                y: 0,
                duration: 1.8,
                ease: "power2.out",
                scrollTrigger: {
                    trigger: text,
                    scroller: "#patek-website-content",
                    start: "top 85%",
                    toggleActions: "play none none reverse"
                }
            }
        );
    });

});