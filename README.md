# ☢️ WhatsApp: Doomsday Edition

> Send your final goodbyes before impact. Good luck.

A Chrome extension (Manifest V3) that turns [WhatsApp Web](https://web.whatsapp.com)
into a glitchy, meteor-impact countdown. Built live for **Hojohborolo
(Kernel 1.0)**, Jadavpur University IT dept, 19 Dec 2026.

**Repo:** https://github.com/SK-boolean/Event-building

There is **no toolbar icon** — the extension is controlled entirely by the
cat mascot that appears in the corner of WhatsApp Web.

## Features

### Visual & atmospheric
- **Emergency broadcast banner** — pulsing red bar with a looping 60s meteor
  countdown and a climbing "signal decay" percentage.
- **Meteor tremors** — the whole page screen-shakes every 7 seconds.
- **Apocalyptic tint** — red/sepia filter over the WhatsApp interface.
- **Fake system alert toasts** — random doomsday one-liners ("Contact 'Mom'
  has stopped replying", "Bunker supplies: 2 Maggi left"...) every 15–25s.
- **Impact finale screen** — when the countdown hits zero: a white flash,
  "YOU SURVIVED... BARELY", and a survival counter in the banner.
- **Corrupted incoming messages** — received messages get letters replaced
  with ☄️ / █ / ▓ / ░, worse the higher the signal decay climbs.

### Keyboard & mouse betrayals
- **Backspace = instant send** — blocks deleting typos; instead fires your
  half-typed message immediately and docks 5s off the countdown.
- **Enter = panic confession** — instead of sending, injects a random
  doomsday confession into the textbox.
- **Spacebar = radiation glitch** — 25% chance to inject `[☄️]`; occasionally
  (~1 in 6) triggers a **fake camera flash**: a shutter-flash animation and a
  placeholder "📸 SURVEILLANCE PHOTO CAPTURED FOR THE ARCHIVE" card. This is
  entirely fake — **no real camera is ever accessed, and nothing is sent to
  anyone.**
- **Doomsday autocorrect** — certain words get swapped live as you type
  (`ok` → `FAREWELL`, `bye` → `bye (forever)`, etc).
- **Clicking Send = incineration** — wipes your message, flashes
  "MESSAGE INCINERATED BY METEOR RADIATION", then clears the box.

### Audio
- Geiger-counter clicks that speed up as signal decay rises, plus a
  siren/boom on each tremor — all via the Web Audio API, no audio files.

### Cat mascot / control panel
- A floating cat sits in the corner of WhatsApp Web, idly bobbing and
  occasionally meowing with in-theme quips.
- Clicking the cat opens an in-page settings panel where every feature
  above can be toggled on/off (saved via `chrome.storage.local`). This
  panel is the extension's only control surface — there is no browser
  toolbar button.

## Installing (for judges / testers)

1. Download or clone this repo.
2. Open `chrome://extensions` in Chrome.
3. Enable **Developer mode** (top-right toggle).
4. Click **Load unpacked** and select this repo's folder.
5. Open [web.whatsapp.com](https://web.whatsapp.com) and log in.
6. Look for the cat in the bottom-right corner — click it to see/toggle
   features.

⚠️ **Test in a safe chat** (e.g. a "Message yourself" chat or a teammate who
knows what's happening) — Backspace really does send whatever's in the box.

## Disclaimer

This is a hackathon joke project. It does not access your camera, does not
read or transmit your real messages or contacts anywhere, and all
"surveillance" content is fabricated/placeholder for comedic effect only.
