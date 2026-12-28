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

## Before going live

1. **Contact form.** Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_FORM_ENDPOINT` to a form
   service that accepts JSON. Without it, the form opens the visitor's own email app with the message filled in.
2. **Pictures.** `silicon.jpg`, `robot-arm.jpg`, `humanoid.jpg` and `datacentre.jpg` are AI-generated images from
   the earlier demo. Replace them with your own photos under the same names.
3. **Hosting.** On Vercel, import the repository; no settings are needed. On any other host, upload `/out`.

`npm run build:preview` makes a single-folder preview in `preview/dist`.
