# Sultan Al Jabri — Student Portfolio

A responsive student portfolio built with HTML5, CSS3, Bootstrap 5.3.3, JavaScript, and jQuery 3.7.1. The profile, training, contact details, and original downloadable CV are based on `Sultan_CV.pdf` supplied for this request. The four featured projects are based on the supplied notebook, SQL script, Packet Tracer file, and n8n screenshot.

## Run

Open `index.html` directly in a modern browser. All fonts and third-party libraries are included locally; no package installation or build is needed. You can also serve this directory with any static web server.

Open `index.html` after extracting the ZIP.

## Included features

- Responsive Bootstrap grid and custom styling.
- Four real coursework and practical projects with specialization filtering and accessible result announcements.
- Bootstrap project modals with Escape support, focus trapping, and focus restoration.
- Light and dark themes saved in local storage; system theme is respected on the first visit.
- Live contact validation, descriptive field errors, message counter, and encoded email draft.
- Keyboard-operable neural-network visualization. This illustrates connections; it does not train or run a neural model.
- Iris classification (KNN, reported 97% test accuracy), AI WhatsApp workflow, Future Smart School SQL database, and Cisco Packet Tracer project.
- Project detail modals with authentic notebook plots, the supplied workflow screenshot, and clearly labeled conceptual diagrams.
- Downloadable notebook (missing pandas import added) and database schema excerpt without personal records.
- Packet Tracer topology and WhatsApp live execution have not been verified; the native .pkt and original SQL records are not published.
- Skip link, visible keyboard focus, semantic sections, and reduced-motion support.
- The original downloadable CV.

## Contact behavior

This is a static frontend. The contact form validates the input and prepares a `mailto:` link. The visitor must open their configured email app and send the message themselves. The website does not store or send contact messages and does not display a false delivery confirmation.

## Customize

- `index.html`: profile, learning journey, contact details, project cards, and page structure.
- `css/styles.css`: colors, typography, responsive layout, and light/dark theme tokens.
- `js/app.js`: filters, modal content, project details, theme storage, and form validation.
- `assets/Sultan_CV.pdf`: replace this to update the downloadable CV.

Replace every occurrence of `sultanaljabriy733405721@gmail.com` in both HTML and JavaScript if the contact email changes. No GitHub profile or repository was invented; add your verified links when available.

## GitHub Pages

1. Extract the ZIP into a folder.
2. Create a new GitHub repository and upload all extracted files, including `index.html`, `css`, `js`, and `assets`.
3. In repository **Settings → Pages**, choose **Deploy from a branch**, select the default branch and **/(root)**, then save.
4. Use the website URL GitHub provides for the live portfolio and the repository URL for the source code.

The reference https://github.com/emmabostian/developer-portfolios is a collection of portfolio examples for inspiration. This site uses an original layout and does not copy an individual portfolio.

## Third-party licenses

Bootstrap and jQuery are MIT licensed. Their copyright/license headers are preserved in the vendored files. Font license files are included with the local typefaces.
