# Akshay Kadam: portfolio

An interactive portfolio. The visitor travels as a network packet from the name, down a cable and into a 3D server room, where each rack unit is a project.

Built with [Astro](https://astro.build), TypeScript and [three.js](https://threejs.org). It ships as plain static files, with no paid service, no tracking and no backend.

## Run it on your computer

You need Node.js 22.23.4 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:4321.

| Command | What it does |
|---|---|
| `npm run dev` | Starts the site and reloads as you edit |
| `npm run build` | Builds the final site into `dist/` |
| `npm run preview` | Shows the built site |
| `npm test` | Builds, then checks links, files, skills, the cable physics and the sample network |

## Change the content

| To change | Edit |
|---|---|
| Name, summary, about, experience, education, skills | `src/data/site.ts` |
| Projects | `src/data/projects.ts` |
| Certifications | The `certifications` list in `src/data/site.ts`. The section appears once it has an entry |
| Resume | Replace `public/Akshay_Kadam_Resume.pdf` and keep the name |
| Screenshots | Add the image to `src/assets/screens/` and list it under `shots` in `projects.ts` |
| Colours | The top of `src/styles/global.css` |

Visitors without 3D graphics, or who ask for less motion, get a plain rack instead.

## How it is organised

```
src/
  data/         all text, projects and skills
  pages/        home page, quick view, project pages, 404, sitemap, robots.txt
  components/   rack, project trays, skills patch bay, contact
    demos/      one interactive demo per project
  scripts/      3D journey, network map, cable physics, theme switch
  layouts/      page shell with search and social metadata
  styles/       colours and shared styles
tests/          checks for the built site
```

To publish it for free, follow [DEPLOYMENT.md](DEPLOYMENT.md).
