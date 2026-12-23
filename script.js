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
    .map(s => {
      const card = document.createElement("article");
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

let plan = { busy: {}, open: 9, close: 18, closed: [0], days: 28 }, day = "";
const iso = d => new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const length = () => SALON.services.find(s => s.name === $("service").value).hours;

function freeHours(date) {
  const busy = plan.busy[date] || [], list = [], now = new Date();
  for (let h = plan.open; h < plan.close; h++) {
    let free = h + length() <= plan.close && !(date === iso(now) && h <= now.getHours());
    for (let i = h; i < h + length(); i++) if (busy.includes(i)) free = false;
    list.push({ h, free });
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

function draw() {
  $("time").value = $("date").value = $("chosen").textContent = "";
  $("days").replaceChildren(...Array.from({ length: plan.days }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const key = iso(d), closed = plan.closed.includes(d.getDay());
    const open = !closed && freeHours(key).some(x => x.free);
    const label = d.toLocaleDateString("ro-RO", { weekday: "short", day: "numeric", month: "short" });
    return slot(label + (closed ? " · închis" : open ? " · liber" : " · ocupat"), open, key === day, () => { day = key; draw(); });
  }));
  $("hours").replaceChildren(...(day ? freeHours(day) : []).map(({ h, free }) => {
    const b = slot(h + ":00" + (free ? "" : " · indisponibil"), free, false, () => {
      $("date").value = day;
      $("time").value = h + ":00";
      $("chosen").textContent = "Ai ales " + day.split("-").reverse().join(".") + ", ora " + h + ":00.";
      [...$("hours").children].forEach(x => x.setAttribute("aria-pressed", x === b));
    });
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
    $("days").textContent = "Calendarul nu poate fi încărcat. Te rugăm să suni la " + SALON.phone + ".";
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
