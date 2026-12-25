# HF Fabrication public website

This repository supplies public copy to HF Website Manager. Read the current site.json before editing. Leave the separate quoting app alone. Keep all private files, credentials, customer data, operational notes and non-public prices out of this repository and its history.

## Routine edits

- Work on the smallest requested change. Read site.json as UTF-8 and locate content by its existing wording and surrounding fields. Keep identifiers, ordering and formatting stable. Check desktop, mobile and footer duplicates. Never regenerate or renumber text IDs.
- Preserve format 1 and exactly the existing four top-level keys. Keep all 294 text keys. Use nonempty, concise, plain text with no markup, control characters, angle brackets or double at signs. Stay close to the original length. The plugin enforces byte limits relative to its bundled defaults. Keep the whole file under 96 KiB.
- The main hero uses headline, accent and intro. The intro also feeds public metadata. Reorder sections only by permuting all six existing names once each.
- An empty hero_image uses the bundled photo. For a new photo use an approved public JPG, PNG or WebP in images/ on main with a fresh ASCII filename using letters, digits, underscores or dashes and a lowercase extension. Verify the new photo first. Keep older image files for rollback.
- Confirm changes to capabilities, contact information, certifications or tolerances with HF. Links, metadata, interactive controls, material data and some descriptions are in the plugin. Check those too before changing related wording. The contact form opens an email draft. Keep quoting and the portal disconnected with the 2027 notice until HF authorizes a change.
- Working on a draft? Keep changes off main. In automatic mode, site.json changes on main can go public without a second confirmation. Publish only as authorized. Before writing, recheck the file SHA, review the diff and validate JSON, keys, values and section membership. Verify the saved file and the public result separately. Identify anything not checked.
- For a content rollback restore the last working site.json with a new commit. Avoid force pushes. A WordPress operator can pause synchronization, load previous content in preview and publish it. A plugin code rollback requires a known working ZIP. Keep executable updates separate from content synchronization.
