# Site-ul Rom Marta Nails

## 1. Programări (cu contul Google al proprietarei)
1. Creează un Google Sheet gol.
2. Extensii > Apps Script. Lipește `apps-script.gs`, completează `OWNER_EMAIL`, programul (`OPEN`, `CLOSE`, `CLOSED_DAYS`) și salvează.
3. Implementare > Implementare nouă > Aplicație web. Se execută ca: Eu. Acces: Oricine. Autorizează.
4. Copiază adresa aplicației web în `bookingUrl` din `config.js`.

Programările apar în foaia „Programari”, creată automat. Ca să anulezi una, șterge rândul.
Ca să blochezi ore (telefon, concediu), adaugă un rând cu Ziua (2027-01-15), Ora (10:00) și Durata (în ore).

### Pagina proprietarei
În Apps Script: Project Settings > Script properties > adaugă `ADMIN_PASSWORD` (minimum 12 caractere). Apoi publică o versiune nouă. Pagina este la adresa site-ului, urmată de `/admin.html`.

## 2. Date și fotografii
Modifică `config.js`. Pune fotografiile în `images/`, cu numele scrise acolo.

## 3. GitHub Pages
1. Creează un depozit public și încarcă conținutul acestui dosar (index.html în rădăcină).
2. Settings > Pages > Deploy from a branch > main, / (root).

## 4. Domeniu propriu
1. Cumpără un domeniu de la un registrator.
2. Introdu-l mai întâi în Settings > Pages > Custom domain.
3. La registrator, adaugă aceste înregistrări DNS și șterge-le pe cele implicite care intră în conflict:
   - A, gazdă @: 185.199.108.153
   - A, gazdă @: 185.199.109.153
   - A, gazdă @: 185.199.110.153
   - A, gazdă @: 185.199.111.153
   - CNAME, gazdă www: NUMEUTILIZATOR.github.io
4. Așteaptă (până la 24 de ore), apoi bifează Enforce HTTPS.
