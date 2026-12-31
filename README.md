# Field Notes
Open index.html for automatic sizing or desktop.html for a fixed desktop preview. No server or install is required.

## Content
Edit content.js for profile, projects, skills and extra chapters. Replace resume.pdf under the same name. Use trusted text. Refresh after changes. Use the index or arrow keys on desktop. On mobile, scroll longer entries to the bottom before swiping up again.

## Photography
Click a taped print to enlarge it. The photo property is a WebP filename without the extension. To add a new file, also import it into src/desktop.js next to the other WebP imports, include it in the photos loading object, and rebuild. Desktop embeds those files for offline WebGL support.
- landscape.webp is a screenshot of https://threejs-portfolio-c70.pages.dev/experience.html
- match.webp and scores.webp come from https://github.com/Hello1803/ResNet18-Face-Recognition (images/demo.png and evaluation/similarity_distribution.png).
- detection.webp comes from https://github.com/Hello1803/Custom-FPN-FaceDetector (images/demo2.png).
- kolam.webp comes from https://github.com/Hello1803/Kolam (images/demo.png).
- Voice Analysis uses the original portfolio and résumé results. No project image was available.

## Renderer
Hold the right mouse button and drag to look. Press Escape to recenter. Reading light lifts the shadows. The lamp switches lighting modes. Drag the lighter or use arrow keys while it has focus. Click the side notebook to open a phone preview. Reduced motion disables camera drift, flicker and animated page turns.
Run npm install then npm run build in this folder after changing src/desktop.js or src/study.js or their imported textures. The prebuilt desktop.min.js is included. The phone view does not require the bundle.
Grab the lower right corner and drag left across at least 40% of the open book to turn the sheet. Pull the lower left corner to go back. Short pulls spring back. Vertical movement tilts the crease. Reading light lifts shadows without moving the camera.
The extracted hands are stored in src/hands.json. Their poses and motion are controlled by src/arms.js. See CREDITS.md for attribution. Move the lighter left or right along its curved path below the book. Pointer movement tilts the camera and brings out the window-bar shadows. Reading light freezes this movement.

The view uses a fixed eye position. Right-drag away from the journal to widen the field of view. Return toward the book for a narrower reading view. Reduced motion limits automatic animations. The right glove tracks the lower page corner during a turn.



## Physical navigation
Use the colored tabs for Home, About, Skills, Work and Research. The red Index ribbon opens all chapters. Click the folded résumé to open the PDF, and click the lamp or its chain to change light. Effects enables only short page and switch sounds. Lightning is independent of sound and respects reduced motion. Drag an enlarged print to inspect it and click to close. Contact is unchanged.

## Optimized hands
src/hands.json contains WebP textures, 16-bit packed geometry and offline finger poses derived from the supplied rig. The original GLB is unnecessary for deployment. Mesh simplification was limited to sleeves and watch. The right hand blends to a precomputed pinch with its wrist tracking the curled edge. Reduced motion skips automatic animated turns. Only the desktop renderer imports these assets.

For extra copy, edit pageNotes in content.js. Set a side to an array of heading and paragraph pairs, for example left: [["Next steps", "My current goals..."]]. Add entries using the exact page title. Hover a long page and scroll to see the rest of it. The journalPages function in that file also contains introductory text and contact copy. Refresh the browser after editing. No build is needed for text updates.
Hand poses are stored in src/hands.json. The right glove has separate page and pinch morphs. The lamp sequence follows the knob center through reach, closure, pull and release. The left glove is fitted to the lighter in its local coordinate system.
The page grip uses a separate thumb-over, index-under morph. The moving sheet lifts along the grip and the wrist follows the paper contact point. The lighter hand and watch are fitted together.
Open index.html for automatic layout. Select Notebook or click the spiral pad to open pocket notes. Choose 3D desk from pocket notes to load the full scene on a phone. Landscape is recommended for that view. The Return button keeps your page.
Edit window.deskLayout at the bottom of content.js for desktop props. Save and reload. No rebuild required. The notebook, pen, clips, pencils, keys, cups and prints support position, angle, scale and visibility.

## Hosting
Publish the contents of dist with index.html at the site root over HTTPS. This directory uses separate WebP assets and requires a web server. Use the top-level index.html for the offline preview. Both versions read content.js. To regenerate dist from source, install dependencies with npm install and run npm run host. Use npm run build to regenerate the standalone desktop script. The hosting archive includes the public resume and contact details.

## Cloudflare Pages from Git
Use main for production, npm run host as the build command and dist as the output directory. The Git checkout excludes generated output. Run npm install followed by npm run build for a local offline copy.
