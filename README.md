# MiniShop — Ecommerce Frontend (HTML/CSS/JS)

Un piccolo ecommerce **100% frontend**: catalogo con ricerca/filtri/ordinamento, **carrello persistente** (localStorage), **checkout** con validazione, **modale prodotto** e **effetti visuali** (ripple, tilt, reveal, toast, confetti).

## ✨ Funzionalità
- **Catalogo** con:
  - ricerca testuale
  - filtro per **categoria**
  - **ordinamento** (prezzo, nome, popolarità fittizia)
- **Dettaglio prodotto** in modale (immagini placeholder SVG)
- **Carrello**: aggiungi/rimuovi/quantità, subtotale, persistenza su `localStorage`
- **Checkout** con validazione client-side (spedizione mock, pagamento carta/contrassegno)
- **Conferma ordine** (mock) con **confetti** 🎉
- **UX sugar**: ripple sui bottoni, tilt sulle card, reveal on scroll, toast “aggiunto al carrello”
- **Tema scuro** con token CSS (facili da personalizzare)

## 🗂 Struttura del progetto
```
/ (root)
├─ index.html      # markup principale (catalogo/checkout/success)
├─ styles.css      # stile tema scuro + patch effetti
└─ app.js          # logica catalogo, carrello, checkout, effetti
```

## ▶️ Avvio rapido
1. Scarica i tre file nella **stessa cartella**.
2. Apri `index.html` nel browser.
   - Consigliato: estensione **Live Server** su VS Code per autoreload.

> Se non vedi lo stile: svuota la cache (Ctrl+F5 / Cmd+Shift+R) o usa `styles.css?v=1`.

## 🧩 Personalizzazione

### Prodotti
Modifica l’array `PRODUCTS` in `app.js`:
```js
{ id:"P011", name:"Nuovo Prodotto", price:99.9, category:"Accessori", desc:"Descrizione...", img: makeImg("Label", "#8ab4ff") }
```
- `id`: string univoca
- `category`: usata da filtri (le nuove categorie compaiono in automatico)
- `img`: usa `makeImg(label, color)` per placeholder oppure URL reale

### Colori e tema
In `styles.css` cambia i token nel `:root`:
```css
:root{
  --bg:#0f1220; --text:#f5f7fa; --accent:#8ab4ff; --primary:#7dd56f; /* ... */
}
```

### Brand → Home
Il logo in navbar riporta alla “home” (sezione catalogo) via JS:
```js
document.querySelector(".brand")
  .addEventListener("click", (e)=>{ e.preventDefault(); showSection("catalogo"); });
```
Se usi multipagina, cambia l’href in `index.html`.

### Accessibilità & i18n
- Bottoni e icone con `aria-label`
- Aggiorna i testi visibili in HTML e JS (toast, messaggi di errore)
- Valuta `lang="it"` (già presente) e formattazioni locali (già in EUR)

## 🧪 Cose da provare
- Cerca “watch”, filtra **Periferiche**, ordina **Prezzo: Crescente**
- Aggiungi 2–3 prodotti → apri il carrello → modifica quantità
- Vai al **Checkout**, scegli **Carta**, valida i campi → Conferma → 🎉

## 🛠 Troubleshooting
- **Testo bianco su select**: è già fixato con patch in fondo a `styles.css`.  
  Cambia l’aspetto delle opzioni qui:
  ```css
  .toolbar select{ background:#1a2033; color:var(--text); }
  .toolbar select option{ background:#0f1220; color:#f5f7fa; }
  ```
- **Modale testo poco leggibile**: forzato bianco:
  ```css
  .product-modal, .product-modal h3, .product-modal p, .product-modal span { color:var(--text); }
  ```
- **CSS non caricato**: verifica che `index.html` e `styles.css` siano nella **stessa cartella** e il link sia:
  ```html
  <link rel="stylesheet" href="styles.css">
  ```

## 🔌 Integrazione futura (Laravel / API)
- Sostituisci `PRODUCTS` con una fetch:
  ```js
  fetch("/api/products").then(r=>r.json()).then(data=>{ /* usa data al posto di PRODUCTS */ });
  ```
- Gestisci il carrello server-side o sincronizza `localStorage` ↔️ backend.
- In Laravel, crea componenti Blade per **navbar** e **footer** (`<x-navbar>`, `<x-footer>`), come preferisci nei tuoi progetti.

## 📦 Licenza & Uso
Codice libero per uso personale o didattico. Aggiungi la licenza che preferisci (es. MIT) se lo pubblichi.
