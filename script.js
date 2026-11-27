
const CONFIG = {
  business: "CARL Adventures",
  phone: "+254724249160",          
  phoneDial: "+254724249160",         
  whatsapp: "254724249160",           
  email: "info@carladventures.com",         
  heroPhoto: "",                      
  aboutText: "Must be nice ",                     
  tours: [
    { icon: "", title: "Game drive",      text: "Early-morning safari with a guide who spots what you would miss." },
    { icon: "", title: "Guided hike",     text: "Half-day and full-day trails, from gentle walks to summit pushes." },
    { icon: "", title: "Camping night",    text: "Tents, campfire dinner and a sky full of stars. We bring the gear." },
    { icon: "", title: "Water adventure", text: "Boat rides, kayaking and lakeside picnics for all ages." }
  ],
  gallery: [   
    { src: "tour.jpeg", caption: "Carl, your guide" },
    { src: "venue.jpeg", caption: "The main venue" },
    { src: "camp.png", caption: "Campsite at sunset" },
    { src: "trail.jpg", caption: "Trail view" },
    { src: "👨‍👩‍👧‍👦", caption: "Our guests" },
    { src: "lake.jpg", caption: "Lake side" }
  ]
};
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
$$("[data-phone-link]").forEach(a => a.href = "tel:" + CONFIG.phoneDial);
$$("[data-phone-text]").forEach(e => e.textContent = CONFIG.phone);
$$("[data-biz]").forEach(e => e.textContent = CONFIG.business);
$("#yr").textContent = new Date().getFullYear();
$("#waLink").href = "https://wa.me/" + CONFIG.whatsapp;
if (CONFIG.email) $("#emailLine").innerHTML = 'Email: <a href="mailto:' + CONFIG.email + '">' + CONFIG.email + '</a>';
if (CONFIG.aboutText) $("#aboutText").textContent = CONFIG.aboutText;
if (CONFIG.heroPhoto) $("#heroPhoto").style.backgroundImage = "url('" + CONFIG.heroPhoto + "')";
CONFIG.tours.forEach(t => {
  const d = document.createElement("article");
  d.className = "tour rv";
  d.innerHTML = '<div class="pic" aria-hidden="true">' + t.icon + '</div><div class="t"><h3></h3><p></p></div>';
  $("h3", d).textContent = t.title;
  $("p", d).textContent = t.text;
  $("#tourGrid").appendChild(d);
  $("#tripSelect").add(new Option(t.title, t.title));
});
$("#tripSelect").add(new Option("Not sure yet", "Not sure yet"));
const grid = $("#gallery-grid");
function addPhoto(src, caption) {
  const f = document.createElement("figure");
  f.tabIndex = 0;
  if (src) {
    const img = new Image();
    img.src = src; img.alt = caption || "Photo"; img.loading = "lazy";
    img.onerror = () => { f.innerHTML = '<div class="ph">Photo not found:<br>' + src + '</div>'; };
    f.appendChild(img);
  } else {
    f.innerHTML = '<div class="ph">Your photo goes here<br>(add it in CONFIG.gallery)</div>';
  }
  if (caption) { const c = document.createElement("figcaption"); c.textContent = caption; f.appendChild(c); }
  f.addEventListener("click", () => openBox(f));
  f.addEventListener("keydown", e => { if (e.key === "Enter") openBox(f); });
  grid.appendChild(f);
}
CONFIG.gallery.forEach(p => addPhoto(p.src, p.caption));

$("#addBtn").onclick = () => $("#fileIn").click();
$("#fileIn").onchange = e => {
  [...e.target.files].forEach(file => {
    const r = new FileReader();
    r.onload = () => addPhoto(r.result, file.name.replace(/\.[^.]+$/, ""));
    r.readAsDataURL(file);
  });
  e.target.value = "";
};
const box = $("#lightbox");
function openBox(fig) {
  const img = $("img", fig);
  if (!img) return;
  $("img", box).src = img.src;
  box.classList.add("on");
}
box.onclick = () => box.classList.remove("on");
document.addEventListener("keydown", e => { if (e.key === "Escape") box.classList.remove("on"); });
$("#bookForm").addEventListener("submit", e => {
  e.preventDefault();
  const d = new FormData(e.target);
  const text = "Hello " + CONFIG.business + ", I would like to book: " + d.get("trip") +
    "\nName: " + d.get("name") + "\nPeople: " + d.get("people") +
    (d.get("date") ? "\nDate: " + d.get("date") : "") +
    (d.get("note") ? "\nNote: " + d.get("note") : "");
  window.open("https://wa.me/" + CONFIG.whatsapp + "?text=" + encodeURIComponent(text), "_blank");
  $("#formMsg").textContent = "Opening WhatsApp with your request...";
});
const nav = $("#nav"), fc = $("#floatCall");
addEventListener("scroll", () => {
  nav.classList.toggle("solid", scrollY > 60);
  fc.classList.toggle("show", scrollY > 500);
}, { passive: true });

function count(el) {
  const end = +el.dataset.count; let n = 0;
  const step = Math.max(1, Math.ceil(end / 60));
  const t = setInterval(() => { n = Math.min(end, n + step); el.textContent = n + "+"; if (n >= end) clearInterval(t); }, 25);
}
const io = new IntersectionObserver(es => es.forEach(en => {
  if (!en.isIntersecting) return;
  en.target.classList.add("in");
  $$("[data-count]", en.target).forEach(count);
  io.unobserve(en.target);
}), { threshold: .2 });
$$(".rv, .reveal-pop").forEach(el => io.observe(el));