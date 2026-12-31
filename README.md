# The Pavilion

Theena Thayalan N S · Software developer · Chennai, India

## Open the portfolio

Extract the ZIP first. Keep the folders together.

**Fastest preview** — Open `site/index.html` in Chrome or Edge. Select **Play innings** for the walkout and the two sixes. **View projects** opens the scorecard directly. The stadium sound starts muted.

**Editing in Antigravity** — Choose **New Project**, then **Add Folder**. Select the extracted `Theena-Pavilion` folder, which contains this README and `package.json`. Create the project and work in the local folder.

If you have Node.js 18 or newer, run the following in the project terminal.

```sh
npm start
```

Open [the local preview](http://127.0.0.1:4173/) and refresh after saving edits. Stop it with Ctrl+C. Both `npm start` and `npm run dev` use the built-in Node.js server. No npm install, build, API key or database is needed. Run `npm test` to check the files, internal links and video requests.

### First prompt for Antigravity

> Read README.md and inspect site/index.html, site/pavilion.css and site/match.js. Start the local preview and show me the desktop and mobile layouts. Check Play innings, both sixes, the project examples and the résumé link. Keep the existing cricket design and my verified career details. Tell me what you find before changing any files.

## Where to edit

| File | What it controls |
| --- | --- |
| `site/index.html` | Name, introduction, scorecard, achievements, education, contact links and résumé links |
| `site/pavilion.css` | Colours in `:root`, type, layout, phone styles, overlays and transitions |
| `site/match.js` | Project titles and details, sample reviews, playback, scoreboard, sound effects and timing |
| `site/Theena-Thayalan-Resume.pdf` | Replace with the same filename to update the résumé in both places |
| `site/pavilion.png` and `site/mark.svg` | Opening artwork and crossed-bat logo |
| `site/type/` | Local web fonts and their licences |
| `animation/` | Optional Python source for the 3D cricket clips |
| `tools/` | Local preview server and file tests |

The player record takes the first four entries from the honours board. Edit them in the HTML. Project descriptions appear both in the HTML scorecard and the JavaScript `projects` list, so keep the order and facts consistent.

## How the animation works

The website plays pre-rendered 3D clips. HTML and JavaScript add live overlays and controls. Each scene has an MP4 and a WebM fallback.

| Clip | Moment | Website behaviour |
| --- | --- | --- |
| `walk` | Walkout | Reveals player stats and then starts the first delivery |
| `drive` | Lofted drive | Reveals Invoice Risk Management at 6 runs |
| `pull` | Pull shot | Reveals SahaYatri at 12 runs |

The project examples use sample data in the browser. They illustrate reviews and do not send decisions to a backend. The 07 shirt number belongs to the artwork and 3D model. Replacing the name in the HTML does not change the shirt.

## Share a public version

The complete publishable website is the **site** folder. To use [Netlify Drop](https://app.netlify.com/drop), drag that folder into the page. For a Git-based static host, choose `site` as the publish directory and leave the build command blank.

Review the contact section and the phone number and email in the PDF before publishing. Keep any files you want private outside `site`. This copy is independent of your existing private portfolio. Local edits stay on your computer until you publish them.
