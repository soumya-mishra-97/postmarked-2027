# Postmarked, 2027

An interactive vision board told through five postcards. Each one pairs a scene from an imagined day in 2027 with a small action to take in January.

![The finished board](submission/Postmarked-2027-preview.png)

## Objective

Make a year’s ambitions specific enough to picture and small enough to begin. “Improve my communication” becomes a ten-minute meetup talk, one question from the second row, and a two-minute recording I can practise this January. Travel gets the opening frame. The other four scenes sit alongside it so the year is visible at a glance.

## Open the finished board

1. Extract the ZIP.
2. Open **submission/Postmarked-2027.html** in a modern browser with JavaScript enabled. It works offline, including the images and typefaces.
3. Select a postcard. Choose **Read my first step** to turn a future scene into a January action.
4. Choose **Edit board** to adjust the words, date, place, image or position. **Save changes** keeps your edits in this browser where local storage is available.
5. Choose **Save HTML** to download a complete copy with your current images, wording, order and opening postcard. Open the downloaded file once before sharing it.

The screenshot in **submission/** is ready to accompany the original HTML on a submission form. If you change the board, capture a new screenshot of your version. The optional preview command below does that from your exported HTML.

## Run the Python application in PyCharm

Use Python 3.10 or newer. The project was exercised with Python 3.12 and Chromium.

1. In PyCharm, choose **Open** and select the extracted **postmarked-2027** folder containing **main.py**.
2. Set the project interpreter to a Python virtual environment. In PyCharm’s terminal, install the two runtime packages and start the app.

   ```shell
   python -m pip install -r requirements.txt
   python main.py
   ```

3. Open **http://127.0.0.1:8000** in your browser. After installing the packages, you can also right-click **main.py** and choose **Run**. Stop the run configuration or press Ctrl+C in the terminal to stop the server.

If port 8000 is busy, set the **PORT** environment variable to **8001** in the run configuration and open **http://127.0.0.1:8001**. Installing dependencies requires internet access. The standalone HTML path works without Python or an installation.

## The five scenes

| Theme | Postcard | January action |
| --- | --- | --- |
| Travel | The window seat on a slow train through the Western Ghats | Choose the route and reserve a free weekend. |
| AI craft | A teammate independently checks a source in a tool I built | Observe one repetitive task and sketch a one-screen prototype. |
| Communication | A question from the audience after my first short meetup talk | Record a two-minute explanation and try it once more. |
| Family | Four plates of Sunday poha and a story worth hearing again | Choose a Sunday and buy the ingredients the night before. |
| Wellbeing | A familiar ridge walk before the city wakes | Lay out walking shoes on Saturday evening. |

These are editable aspirations. The board contains no private photographs, employment records, contact details or identifying account screenshots.

## Editing and AI-assisted refinement

- **Arrange.** Drag a thumbnail onto another to move it to that position. On touch screens or with a keyboard, use **Edit board → Position**. Use the postcard selector to edit multiple cards, then save the batch. Cancel discards that batch.
- **Replace a picture.** Pick a JPG, PNG or WebP and describe it for readers using assistive technology. Preview the result on the board after saving. Landscape images work best with the postcard frames. The gallery uses a centre crop. The full resized image is embedded in the export.
- **Brainstorm with ChatGPT.** Open the editor’s **Brainstorm with ChatGPT** panel and copy the scene-specific prompt into your free chat. It asks one question about your imagined day. Bring the wording you like back into the editor. You choose which details to share.
- **Keep a durable copy.** Browser storage belongs to that browser and origin. Private browsing, moving an HTML file or clearing storage can affect a local draft. A fresh HTML export travels with the board. Opening a new export starts an independent edition.

## Architecture

| Layer | Implementation | Responsibility |
| --- | --- | --- |
| Authoring | JSON, HTML, CSS, JavaScript, local WebP and WOFF2 assets | Holds the five default scenes, their visual design and the editor. |
| Compiler | Python standard library, board/build.py | Embeds the fonts, images and initial data into one deterministic HTML document. Also creates the downloadable submission file. |
| Local server | FastAPI and Uvicorn, main.py | Serves the compiled bytes on localhost. A content-based ETag lets a returning browser revalidate its cached copy. |
| Browser | Native DOM, dialog, Canvas, localStorage and Blob APIs | Handles navigation, edits, image resizing, ordering, local drafts and HTML export. |
| Optional AI workspace | A prompt assembled from the selected card | Supports user-directed refinement in ChatGPT. Running or exporting the board uses no model calls or API keys. |

```mermaid
flowchart TD
  A["Scene data and artwork"] --> B["Python compiler"]
  C["Page, styles and editor"] --> B
  B --> D["FastAPI on localhost"]
  B --> E["Standalone HTML"]
  D --> F["Browser editor"]
  E --> F
  F --> G["Local draft"]
  F --> H["Portable edited HTML"]
```

**Why this stack.** The interactive surface has five records and one editor. FastAPI makes the development version familiar to run in PyCharm. Native browser APIs keep the exported board editable without a JavaScript build, CDN, server session, database or paid AI service.

**State ownership.** The embedded edition is the starting point. The browser overlays saved field changes and card order for that edition. The editor works on a temporary copy until Save. When the user exports, the browser writes a clean page shell, the five current cards and a new edition ID. Personal edits and chosen photos stay on the device unless the user shares them.

## Performance and limits

- The shipped HTML is under **1 MB** including all five illustrations, fonts, styles and code. It makes **zero external HTTP requests** when opened offline.
- The server compiles one immutable page per process. A matching ETag returns an empty **304** response. Restart the development server after source edits.
- Navigation updates the selected postcard. The gallery is rebuilt after editing or reordering. Local storage keeps changed fields and order, avoiding duplicate copies of the bundled artwork.
- Photo selection is limited to **4 MiB** per file and **20 megapixels**. Accepted images are resized to at most **1,000 pixels** on their longest edge and re-encoded as WebP. Each stored replacement is capped at **280,000 data-URL characters**. Temporary object URLs are released.
- Photo decoding and HTML export use temporary browser memory. The image dimensions are checked after the browser reads the image. The size limits constrain the retained board. Peak decoding memory and rendering speed vary by browser and device.
- Five slots keep the collection legible on small screens. Each slot’s theme, content and image are editable. Cross-device transfer uses the exported file.

## Project map

| Path | Purpose |
| --- | --- |
| main.py | PyCharm entry point and HTTP response handling |
| board/cards.json | Default moments, first steps, dates and image descriptions |
| board/build.py | Standalone compiler and export command |
| web/index.html, web/style.css, web/board.js | Accessible page controls, layout and client behaviour |
| web/art/, web/fonts/ | Local artwork, fonts and font licence notices |
| tools/prints.html, tools/render_prints.py | Source designs and optional renderer for the four original graphic prints |
| tools/preview.py | Regenerate a screenshot from any exported board |
| tests/ | Compiler, HTTP and offline browser checks |
| submission/ | Ready-to-open HTML and its actual browser screenshot |

### Rebuild the default edition

After editing the source files, run this from the project root. Browser edits are saved using **Save HTML**.

```shell
python -m board.build
```

### Run the checks and refresh the screenshot

```shell
python -m pip install -r requirements-dev.txt
python -m playwright install chromium
python -m unittest discover -s tests -v
python tests/browser_check.py
python tools/preview.py
```

To capture your edited export, pass its path and a new output name, for example **python tools/preview.py "My board.html" --output "My board.png"**. The tools also accept **CHROMIUM_PATH** pointing to an installed Chromium executable.

The four automated unit and HTTP tests check the five-card data, size budget, HTTP response, cache validation and byte-for-byte export consistency. The browser check exercises navigation, first steps, drag ordering, field edits, replacement art, cancellation, reload and export. It opens the edited export in a fresh offline browser context and checks images, console errors and horizontal overflow at 320, 390, 768 and 1366 pixels.

## Artwork and attribution

The Western Ghats scene is a single ChatGPT-generated travel illustration. The other four images are captures of original canvas designs bundled in **tools/prints.html**. They depict a release workstation, a meetup program, a recipe card and a walking map. The graphics represent imagined scenes. No personal photos or third-party stock images were used.

The display face is **Fraunces** and the handwritten face is **Caveat**. Their SIL Open Font License notices are included in **web/fonts/** and embedded in the standalone file.

## Suggested submission description

*Postmarked, 2027 is a vision board written from the other side of the year. Open a postcard to read what I hope an ordinary day will feel like. Turn it over for the first small thing I can do in January to get there.*
