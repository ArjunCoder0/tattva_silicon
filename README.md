# TattvaSilicon website

Next.js, React, Tailwind CSS and three.js. Builds to plain static files.

    npm install
    npm run dev        # http://localhost:3000
    npm run build      # writes the site to /out
    npm start          # serves /out

## Where to change things

| What | Where |
| --- | --- |
| All words, products, services, courses, news, offices, assistant answers | `lib/content.ts` |
| Colours (dark and light) | top of `app/globals.css` |
| What the homepage chip does beside each section | `STOPS` in `lib/chipScene.ts` |
| Pictures | `public/images` |
| 3D scenes on the inner pages | `lib/scenes` (one file per scene), shown by `components/Stage3D.tsx` |
| Glow and circuit lines behind the graphics | `components/Backdrop.tsx`; colours `--glow` and `--circuit` in `app/globals.css` |
| Light blue-white sections | `<section data-theme="light" className="band">` |
| Still pictures of the service scenes (phones, or no 3D) | `public/images/scenes` |
| Scroll films (Products, Technology, Partners, Contact) | `components/Film.tsx` plays a scene from `lib/scenes`; the cards are in `components/*Film.tsx` |
| Contact form choices and questions | `audienceForm` and `followUps` in `lib/content.ts` |
| Social links in the footer | `company.social` in `lib/content.ts` (hidden while empty) |
| Offices on the 3D Earth | `locations` in `lib/content.ts`; city drawings in `components/Landmark.tsx` |
| Software demos on Products | `components/SoftwareDemo.tsx` |

The Earth's city lights are NASA imagery, which is free to use. India's outline follows its official boundary; see `scripts/earth.mjs`.

## Before going live

1. **Contact form.** Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_FORM_ENDPOINT` to a form
   service that accepts JSON. Without it, the last step gives the visitor the finished message to send from their own email.
2. **Pictures.** `silicon.jpg`, `robot-arm.jpg`, `humanoid.jpg` and `datacentre.jpg` are AI-generated images from
   the earlier demo. Replace them with your own photos under the same names.
3. **Hosting.** On Vercel, import the repository; no settings are needed. On any other host, upload `/out`.

`npm run build:preview` makes a single-folder preview in `preview/dist`.
