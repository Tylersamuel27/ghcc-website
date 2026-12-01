/* ===== Easy settings: edit these ===== */
const MAP_QUERY = "Great House Christian Center, Nigeria"; // replace with the church's full address
const SUNDAY_SERVICE = { hour: 9, minute: 30 };             // next Sunday service time

/* ===== Weekly programs: Monday to Sunday ===== */
const WEEK = {
  Monday:    [["6:00 AM", "Morning Prayer Line", "Start the week with focused prayer."], ["5:30 PM", "Workers' Meeting", "Planning and prayer for all church workers."]],
  Tuesday:   [["5:30 PM", "Discipleship Class", "Foundations of faith for new and growing believers."]],
  Wednesday: [["5:30 PM", "Midweek Bible Study", "Open the Word and learn together."]],
  Thursday:  [["5:00 PM", "Choir Rehearsal", "Worship team and choir practice."], ["6:00 PM", "Women's and Men's Fellowship", "Alternating weeks. Prayer, teaching and community."]],
  Friday:    [["6:00 PM", "Faith Clinic and Night Prayer", "Prayer, testimonies and healing."]],
  Saturday:  [["10:00 AM", "Outreach and Evangelism", "Reaching our neighbourhood with the Gospel."], ["4:00 PM", "Youth and Teens Hangout", "Games, mentoring and Bible discussion."]],
  Sunday:    [["7:30 AM", "First Service", "Worship and the Word."], ["9:30 AM", "Second Service", "Worship, the Word and children's church."], ["5:00 PM", "Evening Prayer", "A quiet close to the Lord's Day."]]
};

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ===== Page routing (#home, #about, ...) ===== */
function route() {
  const id = (location.hash || "#home").slice(1);
  const view = document.getElementById(id);
  const target = view && view.classList.contains("view") ? view : $("#home");
  $$(".view").forEach(v => v.classList.toggle("show", v === target));
  $$("nav a").forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + target.id));
  $("#nav").classList.remove("open");
  $("#menu").setAttribute("aria-expanded", "false");
  window.scrollTo(0, 0);
  $$(".r", target).forEach(el => io.observe(el));
  if (target.id === "contact" && !$("#map").src) $("#map").src = "https://www.google.com/maps?q=" + encodeURIComponent(MAP_QUERY) + "&output=embed";
}
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("seen"); io.unobserve(e.target); } }), { threshold: .12 });

/* ===== Mobile menu ===== */
$("#menu").onclick = () => {
  const open = $("#nav").classList.toggle("open");
  $("#menu").setAttribute("aria-expanded", open);
};

/* ===== Weekly program tabs ===== */
const today = new Date().toLocaleDateString("en-US", { weekday: "long" });
function showDay(day) {
  $$("#tabs button").forEach(b => b.classList.toggle("on", b.textContent === day));
  $("#panel").innerHTML = WEEK[day].map(([t, h, p]) => `<div class="slot"><time>${t}</time><div><h3>${h}</h3><p>${p}</p></div></div>`).join("");
}
Object.keys(WEEK).forEach(d => {
  const b = document.createElement("button");
  b.textContent = d; b.onclick = () => showDay(d); $("#tabs").append(b);
});
showDay(today);

/* ===== Countdown to next Sunday service ===== */
function countdown() {
  const now = new Date(), t = new Date(now);
  t.setDate(now.getDate() + ((7 - now.getDay()) % 7));
  t.setHours(SUNDAY_SERVICE.hour, SUNDAY_SERVICE.minute, 0, 0);
  if (t <= now) t.setDate(t.getDate() + 7);
  const m = Math.floor((t - now) / 60000);
  $("#cd-d").textContent = Math.floor(m / 1440);
  $("#cd-h").textContent = Math.floor((m % 1440) / 60);
  $("#cd-m").textContent = m % 60;
}
countdown(); setInterval(countdown, 30000);

/* ===== Gallery slideshow (photo order matches the 6 gallery cards) ===== */
const PHOTOS = [
  ["images/worship1.jpg", "images/hero.jpg"],   // Sunday worship
  ["images/choir1.jpg", "images/sing.jpg"],     // Choir
  ["images/dance.jpg"],                         // Children's church
  ["images/dance.jpg", "images/sing.jpg"],      // Youth
  ["images/hero.jpg", "images/worship1.jpg"],   // Outreach
  ["images/dance.jpg", "images/hero.jpg"]       // Fellowship
];
let set = [], i = 0, timer, bg = "", title = "";
function show(n) {
  i = (n + set.length) % set.length;
  $("#lb-box").style.background = bg;
  $("#lb-box").innerHTML = `<img src="${set[i]}" alt="${title} photo ${i + 1}" onerror="this.remove()">`;
  $("#lb-cap").textContent = `${title}: photo ${i + 1} of ${set.length}`;
}
function play() { clearInterval(timer); timer = setInterval(() => show(i + 1), 3500); }
function closeLb() { $("#lb").hidden = true; clearInterval(timer); }
$$(".tile").forEach((t, k) => t.onclick = () => {
  set = PHOTOS[k]; title = t.textContent.trim(); bg = getComputedStyle(t).backgroundImage;
  show(0); $("#lb").hidden = false; play();
});
$("#lb-next").onclick = () => { show(i + 1); play(); };
$("#lb-prev").onclick = () => { show(i - 1); play(); };
$("#lb-close").onclick = closeLb;
$("#lb").onclick = e => { if (e.target.id === "lb") closeLb(); };
document.addEventListener("keydown", e => {
  if ($("#lb").hidden) return;
  if (e.key === "Escape") closeLb();
  if (e.key === "ArrowRight") { show(i + 1); play(); }
  if (e.key === "ArrowLeft") { show(i - 1); play(); }
});

/* ===== Contact form ===== */
$("#form").onsubmit = async e => {
  e.preventDefault();
  const [name, email, message] = [...e.target.querySelectorAll("input,textarea")].map(f => f.value);
  const btn = e.target.querySelector("button");
  btn.disabled = true;
  try {
    const r = await fetch("http://127.0.0.1:8000/api/contact/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, message })
    });
    if (!r.ok) throw new Error("failed");
    $("#thanks").textContent = "Thank you. Your message has been received and we will reply soon.";
    e.target.reset();
  } catch (err) {
  $("#thanks").textContent = "Online messaging is being connected and will be live very soon. Please call or visit us in the meantime.";
  }
  $("#thanks").hidden = false;
  btn.disabled = false;
};

/* ===== Start ===== */
window.addEventListener("hashchange", route);
route();
