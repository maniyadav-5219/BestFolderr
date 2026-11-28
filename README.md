# ✨ Birthday Keepsake Scrapbook

A soft, dreamy, mobile-first interactive birthday website designed for a special friend—complete with flickering candles, floating wish bubbles, Polaroid scrapbook memories, voice note recordings, an unfolding handwritten letter, and redeemable treat vouchers.

**100% free to customize, host, and share** via GitHub Pages (zero backend, zero cost, zero build tools).

---

## 📁 Folder Structure

```text
├── index.html          # Main keepsake website
├── styles.css          # Soft pastel & handwritten scrapbook theme (mobile-first)
├── app.js              # Interactive features, sparkles, confetti & audio engine
├── config.js           # 👈 EDIT THIS FILE to personalize everything!
└── assets/
    ├── photos/         # Put your memory photos here (.jpg, .png, .webp)
    └── audio/          # Put your voice notes & optional music here (.mp3, .m4a, .wav)
```

---

## 🎨 How to Personalize (2 Minutes)

### 1. Add Your Photos
Drop your photos into `assets/photos/`, for example:
- `assets/photos/memory-1.jpg`
- `assets/photos/memory-2.jpg`

*(Tip: Keep images under ~1–2 MB each so the site loads super fast on her phone!)*

### 2. Add Your Voice Recordings & Optional Music
Drop your voice notes (recorded on your phone or laptop) into `assets/audio/`, for example:
- `assets/audio/wish.m4a`
- `assets/audio/memory-1.mp3`
- `assets/audio/soft-piano.mp3` *(optional background music)*

> **Note:** Until you drop your own audio files in `assets/audio/`, the site gracefully plays gentle built-in music-box chimes as a preview so nothing looks broken!

### 3. Edit `config.js`
Open `config.js` in any editor and update:
- `friendName`, `friendNickname`, `senderName`
- `cake` wishes & candle count
- `bubbles.items` (inside jokes, compliments, mini-notes)
- `scrapbook.memories` (photo paths, captions, notes, and optional `audioSrc` per Polaroid)
- `voiceNotes.tracks` ("Press play when..." voice recordings)
- `letter` (salutation, paragraphs, signature)
- `finale.coupons` (coffee date, movie pick, emergency hype pass, etc.)

---

## 👀 Preview Locally Before Pushing

You can double-click `index.html` directly, or run a quick local server with Python:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000` in your browser (tip: open DevTools → Toggle Device Toolbar to preview how it feels on a phone!).

---

## 🚀 Deploy & Share For Free on GitHub Pages

1. Create a new repository on GitHub (e.g., `happy-birthday-aanya` — can be public, or private if you have GitHub Pro; for free accounts, GitHub Pages works on **public** repos, so keep the repo name subtle if you'd like!).
2. Push this folder to your repo:
   ```bash
   git init
   git add .
   git commit -m "Create birthday keepsake scrapbook"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<repo-name>.git
   git push -u origin main
   ```
3. On GitHub, go to **Settings → Pages**:
   - Under **Build and deployment → Source**, select **Deploy from a branch**.
   - Choose **`main`** branch and **`/ (root)`** folder, then click **Save**.
4. Wait ~1 minute and GitHub will give you a live link like:
   `https://<your-username>.github.io/<repo-name>/`

Send her that link on WhatsApp / Instagram / text—and she can open it straight on her phone! ✨
