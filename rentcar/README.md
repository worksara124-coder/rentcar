# Rentcar Marrakech — site officiel

Next.js 16 (App Router) · TypeScript strict · Tailwind CSS 4 · GSAP ScrollTrigger · Framer Motion · Poppins (auto-hébergée).

## Démarrer

```bash
npm install
cp .env.example .env.local   # puis renseigner les variables
npm run dev                  # http://localhost:3000
npm run build && npm start   # production
npm run typecheck
```

## À compléter avant la mise en ligne

Rien n'a été inventé : ces informations doivent venir de l'agence.

| Élément | Fichier |
|---|---|
| Téléphone, WhatsApp, e-mail, adresse, horaires, lien Maps | `src/config/site.ts` → `contact` |
| Raison sociale, RC, ICE, hébergeur… (mentions légales) | `src/config/site.ts` → `legal` |
| Lieux de prise en charge réellement proposés | `src/config/site.ts` → `pickupLocations` |
| Catégories, photos et modèles réels de la flotte | `src/data/fleet.ts` (+ photos détourées dans `public/fleet/`) |
| Textes des services (à valider) | `src/i18n/dictionaries/fr.ts` et `en.ts` |
| Domaine du site (SEO, sitemap) | `NEXT_PUBLIC_SITE_URL` |
| Réception des demandes | `FORMS_WEBHOOK_URL` (Make, Zapier, n8n, Formspree, API…) |

Les champs laissés à `null` sont masqués automatiquement. Sans webhook, les formulaires
n'affichent jamais un faux succès : ils indiquent que l'envoi en ligne n'est pas activé et
proposent WhatsApp / e-mail dès que ces canaux sont renseignés.

## Structure

- `src/app/[lang]/` — pages FR/EN (`/fr`, `/en`), redirection automatique depuis `/` (`src/proxy.ts`)
- `src/components/cinematic/` — expérience vidéo pilotée au scroll (séquence de 120 images extraites du MP4 fourni, dessinées sur canvas)
- `src/components/header/` — header transparent → blanc, menu mobile plein écran
- `src/app/api/reservation` et `src/app/api/contact` — validation Zod + transmission au webhook
- `public/brand/` — logo officiel détouré (version originale + version fond sombre)
- `public/sequence/` — images de la vidéo (desktop 1920 px, mobile 1280 px, 24 images/s)
- `public/video/` — MP4 réencodé (utilisé si « réduire les animations » est activé) et image de partage

## Régénérer la séquence si la vidéo change

```bash
F="hqdn3d=1.5:1.5:3:3"
ffmpeg -i video.mp4 -vf "$F,scale=1920:-2:flags=lanczos,unsharp=5:5:0.6:5:5:0" -c:v libwebp -quality 84 public/sequence/v4/desktop/%03d.webp
ffmpeg -i video.mp4 -vf "$F,scale=1280:-2:flags=lanczos,unsharp=5:5:0.5:5:5:0" -c:v libwebp -quality 80 public/sequence/v4/mobile/%03d.webp
```

Puis mettre à jour `SEQUENCE_BASE`, `FRAME_COUNT` et `chapterWindows` dans `src/components/cinematic/frames.ts`,
et la couleur de fond `--color-studio` (globals.css) + `BG` (useFrameSequence.ts) si le fond de la vidéo change.
