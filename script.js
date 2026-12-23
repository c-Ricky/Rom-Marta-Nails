const $ = id => document.getElementById(id);

function link(id, text, href) {
  if (text) $(id).textContent = text;
  $(id).href = href;
}
link("phone", SALON.phone, "tel:" + SALON.phone.replace(/\s/g, ""));
link("email", SALON.email, "mailto:" + SALON.email);
link("address", SALON.address, "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(SALON.address));
link("facebook", "", SALON.facebook);

SALON.services.forEach(s => $("service").add(new Option(s.name)));

function showServices(category) {
  $("cards").replaceChildren(...SALON.services
    .filter(s => category === "Toate" || s.category === category)
    .map((s, n) => {
      const card = document.createElement("article");
      card.style.setProperty("--i", n); // cardurile apar pe rând
      card.innerHTML = `<div class="photo"><img src="${s.photo}" alt="${s.name}" loading="lazy"></div>
        <h3>${s.name}</h3><p>${s.details}</p><strong>${s.price}</strong>
        <a class="button" href="#book">Programează</a>`;
      card.querySelector("img").onerror = e => e.target.remove();
      card.querySelector("a").onclick = () => $("service").value = s.name;
      return card;
    }));
  [...$("tabs").children].forEach(b => b.setAttribute("aria-pressed", b.textContent === category));
}
["Toate", ...new Set(SALON.services.map(s => s.category))].forEach(c => {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = c;
  b.onclick = () => showServices(c);
  $("tabs").append(b);
});
showServices("Toate");


SALON.photos.forEach((p, i) => {
  const item = document.createElement("figure");
  item.style.margin = 0;
  item.innerHTML = `<div class="compare">
    <div class="after"><img src="${p.after}" alt="Unghii după, clienta ${i + 1}" loading="lazy"><span>După</span></div>
    <div class="before"><img src="${p.before}" alt="Unghii înainte, clienta ${i + 1}" loading="lazy"><span>Înainte</span></div>
  </div><input type="range" value="50" aria-label="Compară înainte și după">`;
  item.querySelectorAll("img").forEach(img => img.onerror = () => img.remove());
  item.querySelector("input").oninput = e =>
    item.querySelector(".before").style.clipPath = `inset(0 ${100 - e.target.value}% 0 0)`;
  $("gallery").append(item);
});

let plan = { busy: {}, open: 9, close: 18, closed: [0], months: 4 }, day = "";
const iso = d => new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const length = () => SALON.services.find(s => s.name === $("service").value).hours;

function freeHours(date) {
  const busy = plan.busy[date] || [], list = [], now = new Date();
  for (let h = plan.open; h < plan.close; h++) {
    let free = h + length() <= plan.close && !(date === iso(now) && h <= now.getHours());
    for (let i = h; i < h + length(); i++) if (busy.includes(i)) free = false;
    list.push({ h, free, booked: busy.includes(h) });
  }
  return list;
}

function slot(text, enabled, pressed, click) {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = text;
  b.disabled = !enabled;
  b.setAttribute("aria-pressed", pressed);
  b.onclick = click;
  return b;
}

let month = 0; // 0 = luna curentă

function draw() {
  $("time").value = $("date").value = $("chosen").textContent = "";
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  const last = new Date(today);
  last.setMonth(last.getMonth() + (plan.months || 4));
  const months = (last.getFullYear() - today.getFullYear()) * 12 + last.getMonth() - today.getMonth();
  const first = new Date(today.getFullYear(), today.getMonth() + month, 1, 12);
  const count = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const el = (tag, text, cls = "") => Object.assign(document.createElement(tag), { textContent: text, className: cls });
  const arrow = (text, label, step, enabled) => {
    const b = slot(text, enabled, false, () => { month += step; day = ""; draw(); });
    b.setAttribute("aria-label", label);
    return b;
  };
  const head = el("div", "", "month");
  head.append(arrow("‹", "Luna anterioară", -1, month > 0),
    el("strong", first.toLocaleDateString("ro-RO", { month: "long", year: "numeric" })),
    arrow("›", "Luna următoare", 1, month < months));
  const cells = ["Lu", "Ma", "Mi", "Jo", "Vi", "Sâ", "Du"].map(n => el("span", n, "weekday"));
  for (let i = 0; i < (first.getDay() + 6) % 7; i++) cells.push(el("span", ""));
  for (let n = 1; n <= count; n++) {
    const d = new Date(first.getFullYear(), first.getMonth(), n, 12), key = iso(d);
    const inRange = d >= today && d <= last && !plan.closed.includes(d.getDay());
    const hours = inRange ? freeHours(key) : [];
    const open = hours.some(x => x.free), booked = hours.some(x => x.booked);
    const b = slot(n, open, key === day, () => { day = key; draw(); });
    b.className = booked ? (open ? "partial" : "full") : "";
    b.setAttribute("aria-label", n + (!open ? (booked ? ", ocupat" : ", indisponibil") : booked ? ", parțial ocupat" : ", liber"));
    cells.push(b);
  }
  const legend = el("p", "", "legend");
  legend.append(el("span", "Ocupat", "full"), el("span", "Parțial ocupat", "partial"), el("span", "Liber"));
  $("days").replaceChildren(head, ...cells, legend);
  $("hours").replaceChildren(...(day ? freeHours(day) : []).map(({ h, free, booked }) => {
    const b = slot(h + ":00", free, false, () => {
      $("date").value = day;
      $("time").value = h + ":00";
      $("chosen").textContent = "Ai ales " + day.split("-").reverse().join(".") + ", ora " + h + ":00.";
      [...$("hours").children].forEach(x => x.setAttribute("aria-pressed", x === b));
    });
    if (booked) b.className = "full";
    return b;
  }));
}

async function load() {
  if (!SALON.bookingUrl) {
    draw();
    $("chosen").textContent = "Previzualizare: calendarul nu este încă conectat.";
    return;
  }
  try {
    const data = await (await fetch(SALON.bookingUrl)).json();
    if (!data.ok) throw new Error();
    plan = data;
    draw();
  } catch {
    $("chosen").textContent = "Calendarul nu poate fi încărcat. Te rugăm să suni la " + SALON.phone + ".";
  }
}

async function send(form, status, extra, done) {
  const button = form.querySelector("button.button");
  const body = new URLSearchParams(new FormData(form));
  for (const key in extra) body.set(key, extra[key]);
  button.disabled = true;
  status.textContent = "Se trimite…";
  try {
    const data = await (await fetch(SALON.bookingUrl, { method: "POST", body })).json();
    status.textContent = done(data);
    if (data.ok) form.reset();
    await load();
  } catch {
    status.textContent = "Nu am primit un răspuns. Sună la " + SALON.phone + " pentru verificare.";
  }
  button.disabled = false;
}

$("service").onchange = draw;
$("cards").addEventListener("click", e => { if (e.target.matches("a.button")) draw(); });

$("form").onsubmit = e => {
  e.preventDefault();
  if (!$("time").value) return void ($("status").textContent = "Alege mai întâi ziua și ora.");
  send(e.target, $("status"), { action: "book", hours: length() }, data =>
    data.ok ? "Ora este rezervată. Notează codul pentru anulare: " + data.code
    : data.error === "taken" ? "Ora tocmai a fost ocupată. Alege alta."
    : data.error === "limit" ? "Ai deja două programări active. Sună-ne pentru încă una."
    : "Cererea nu a fost trimisă. Verifică datele sau sună-ne.");
};

$("cancelForm").onsubmit = e => {
  e.preventDefault();
  send(e.target, $("cancelStatus"), { action: "cancel" }, data =>
    data.ok ? "Programarea a fost anulată." : "Nu am găsit programarea. Verifică codul și telefonul.");
};

load();

// Secțiunile apar ușor când ajungi la ele.
if ("IntersectionObserver" in window) {
  const watcher = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add("seen");
    watcher.unobserve(entry.target);
  }));
  document.querySelectorAll("main section:not(.hero)").forEach(section => {
    section.classList.add("reveal");
    watcher.observe(section);
  });
}
