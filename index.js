// Theme toggle (initial theme is set inline in <head>)
const root = document.documentElement;
document.querySelector(".theme-btn").addEventListener("click", () => {
    const next = root.dataset.theme === "light" ? "dark" : "light";
    root.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch (e) { /* storage blocked: theme just won't persist */ }
});

// Mobile menu
const menuBtn = document.querySelector(".menu-btn");
const navItems = document.getElementById("nav-items");
const setMenu = (open) => {
    navItems.classList.toggle("open", open);
    document.body.classList.toggle("menu-open", open);  // stop the page scrolling behind the menu
    menuBtn.setAttribute("aria-expanded", open);
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menuBtn.querySelector("i").className = open ? "fa-solid fa-xmark" : "fa-solid fa-bars";
};
menuBtn.addEventListener("click", () => setMenu(!navItems.classList.contains("open")));
navItems.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));

// Highlight the nav link of the section in view
const links = new Map([...navItems.querySelectorAll("a")].map((a) => [a.getAttribute("href").slice(1), a]));
const navObserver = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
        if (e.isIntersecting) links.forEach((a, id) => a.classList.toggle("active", id === e.target.id));
    });
}, { rootMargin: "-45% 0px -50% 0px" });
document.querySelectorAll("main section").forEach((s) => navObserver.observe(s));

// Fade sections in once as they scroll into view
root.classList.add("js");
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
        if (e.isIntersecting) {
            e.target.classList.add("visible");
            revealObserver.unobserve(e.target);
            // drop reveal styles once shown so hover transitions aren't slowed by the stagger delay
            setTimeout(() => e.target.classList.remove("reveal", "visible"), 1200);
        }
    });
}, { threshold: 0.1 });
document.querySelectorAll(".section, .card, .timeline li, .pubs li, .stats li").forEach((el) => {
    el.classList.add("reveal");
    el.style.setProperty("--i", [...el.parentElement.children].indexOf(el) % 6); // stagger siblings
    revealObserver.observe(el);
});

// Hero: type out a rotating list of what I build
const rotate = document.querySelector(".rotate");
const words = ["agentic AI systems", "RAG pipelines", "LLM-powered APIs", "multimodal models"];
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    let w = 0, i = words[0].length, deleting = true;
    const tick = () => {
        const word = words[w];
        i += deleting ? -1 : 1;
        rotate.textContent = word.slice(0, i);
        let delay = deleting ? 40 : 80;
        if (!deleting && i === word.length) { deleting = true; delay = 1800; }
        else if (deleting && i === 0) { deleting = false; w = (w + 1) % words.length; delay = 300; }
        setTimeout(tick, delay);
    };
    setTimeout(tick, 2000);
}

const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Scroll progress bar
const progress = document.querySelector(".progress");
const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.setProperty("--p", max > 0 ? scrollY / max : 0);
};
addEventListener("scroll", onScroll, { passive: true });
onScroll();

// Count stats up when they come into view
const countObserver = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
        if (!e.isIntersecting) return;
        countObserver.unobserve(e.target);
        const el = e.target, end = +el.dataset.count, suffix = el.dataset.suffix, t0 = performance.now();
        const step = (t) => {
            const k = Math.min((t - t0) / 1200, 1);
            el.textContent = Math.round(end * (1 - (1 - k) ** 3)) + suffix;
            if (k < 1) requestAnimationFrame(step);
        };
        if (!calm) requestAnimationFrame(step);
    });
}, { threshold: 0.6 });
document.querySelectorAll("[data-count]").forEach((el) => countObserver.observe(el));

// Mouse effects: page glow, card spotlight, photo tilt (fine pointers only)
if (!calm && matchMedia("(pointer: fine)").matches) {
    const glow = document.querySelector(".cursor-glow");
    addEventListener("pointermove", (e) => {
        glow.classList.add("on");
        glow.style.setProperty("--cx", e.clientX + "px");
        glow.style.setProperty("--cy", e.clientY + "px");
    }, { passive: true });
    document.addEventListener("pointerleave", () => glow.classList.remove("on"));

    document.querySelectorAll(".card").forEach((card) => {
        card.addEventListener("pointermove", (e) => {
            const r = card.getBoundingClientRect();
            card.style.setProperty("--mx", e.clientX - r.left + "px");
            card.style.setProperty("--my", e.clientY - r.top + "px");
        });
    });

    const hero = document.querySelector(".hero"), frame = document.querySelector(".photo-frame");
    hero.addEventListener("pointermove", (e) => {
        const r = frame.getBoundingClientRect();
        const x = (e.clientX - (r.left + r.width / 2)) / innerWidth;
        const y = (e.clientY - (r.top + r.height / 2)) / innerHeight;
        frame.style.setProperty("--ry", x * 16 + "deg");
        frame.style.setProperty("--rx", -y * 16 + "deg");
    });
    hero.addEventListener("pointerleave", () => {
        frame.style.setProperty("--rx", "0deg");
        frame.style.setProperty("--ry", "0deg");
    });
}

document.getElementById("year").textContent = new Date().getFullYear();
