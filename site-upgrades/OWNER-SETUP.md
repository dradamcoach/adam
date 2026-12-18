# What the owner fills in

These files are the only places the new sections read. Empty fields stay visible as labelled blanks. Nothing here invents a client, a rating, a certificate, or a video link.

## 1. Coach — `site-upgrades/coach-profile.js`

- `nameAr` / `nameEn`: the coach’s real name.
- `photo`: path to a real photo you add (jpg, webp, or png). The stand-in is `assets/coach/coach-placeholder.svg`.
- `rating`: a real average from 1 to 5, or leave `null`.
- `ratingCount`: the real number of reviews, or leave `null`.
- `credentials`: real certificates only. Leave a row’s text empty if you do not have it.
- `bioAr` / `bioEn`: a short bio.
- Set `placeholder` to `false` only after the name, photo, and credentials are real.

Logged-in clients also see their assigned coach (name, photo, certificates, and review average already stored in ADAM) on the client home and on «متخصصينك». That live card replaces the blank public profile for that client.

## 2. Exercise videos — `site-upgrades/video-catalog.js`

Clips already point at animated files in `gifs/`. Do not invent URLs.

- To attach a real clip, set `videoUrl` to a full `https://` YouTube or Vimeo link for that exercise.
- Leave `videoUrl` as `''` to keep the library motion file.

## 3. Booking — `site-upgrades/booking-config.js`

- `mode`: `whatsapp`, `email`, `calendly`, or `google`.
- Fill only the field for that mode:
  - `whatsapp`: digits with country code, no plus sign.
  - `email`: the inbox that should receive requests.
  - `calendlyUrl`: full `https://calendly.com/...` link (embedded on the page).
  - `googleCalendarUrl`: full `https://calendar.google.com/...` link.
- `weekly`: hours you actually offer. `0` is Sunday through `6` Saturday, in `timezone` (default `Africa/Cairo`).
- `lookaheadDays`: how far ahead a visitor can book.
- Set `placeholder` to `false` after the destination and hours are real.

Inside a logged-in client’s team screen, the same calendar fills the existing booking form. That request still saves to the current ADAM bookings.

## 4. Stories — `site-upgrades/stories-data.js`

For each story, add the real name, duration, result, quote, and `beforeImage` / `afterImage` paths only after that person agrees to publish them. Then set `placeholder` to `false`.

If real stories already exist in Firestore (`successStories` with consent), the empty templates hide and those stories stay on the homepage.

## 5. Articles and SEO

- Full text and citations: `articles.html`. Add a new article there, then a matching card in `site-upgrades/articles-data.js`.
- Domain: `sitemap.xml`, `robots.txt`, and the canonical / Open Graph URLs in `index.html` and `articles.html` use `https://adamxfit.com`. Change them if the public domain is different.

## Try it locally

From the repo root:

```bash
python3 -m http.server 8765
```

Open `http://127.0.0.1:8765/` and `http://127.0.0.1:8765/articles.html`.

On the homepage, after the hero: coach card, exercise clips, booking calendar, story templates, and article cards. The language button switches these with the rest of the site. Signing in is unchanged. A client’s home shows the coach card, and «متخصصينك» shows it again above the existing team list. The exercise library cards show the motion file, muscle line, and a short cue when the exercise already has one.
