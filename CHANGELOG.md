# Changelog

## 0.5.1 - Unreleased

- Hide Zotero's own "Add comment" popup when a margin card already shows the clicked annotation, so the two no longer overlap. Annotations without a visible card (image or ink annotations, or no room in the margin) keep the popup, and turning margin notes off brings it back.
- Add **Hide Zotero's comment popup when the margin card shows the same annotation** to the Margin Notes settings pane (on by default).
- Render LaTeX's own delimiters `\(…\)` and `\[…\]`, and environments such as `align`, `equation`, `cases`, and `pmatrix` written without `$$`. Previously `\(x\)` showed as `(x)`.
- Keep a display formula that starts a line together across lines, so formula lines that look like Markdown (`- c &= d`, `# …`) or blank lines no longer break it.
- Show `\mathbb`, `\mathcal`, `\mathfrak`, `\mathbf` and similar as Unicode math letters (ℝ, ℒ, 𝔤, 𝐱); Zotero's Firefox engine ignores MathML `mathvariant` and showed plain letters.
- Draw formulas with a math font (STIX Two Math on macOS, Cambria Math on Windows), keep `\Large`, `\big` sizing and `\color`, and stop the comment's wrap-anywhere rule from splitting formula tokens.

## 0.5.0 - 2026-11-11

- Add a comment from the margin: selecting a highlight, underline, or note without a comment shows a card with **+ Add a note**.
- Add a **Margin Notes** pane in Zotero's settings for text size, maximum card width, margin side, card color, quotes, connector lines, full-length comments, formulas, and the shortcut. Changes apply to open PDFs immediately.
- Render `$…$` and `$$…$$` as formulas through a bundled KaTeX 0.16.22 emitting MathML. The formula is rebuilt from allowlisted MathML elements, and anything KaTeX rejects stays visible as TeX.
- Toggle margin notes with Alt+M (⌥M on macOS) from the PDF or the reader toolbar.
- Refresh the design: rounder cards with the color bar facing the page, a color dot and page label in the header, softer connector lines ending in a dot, an accented Save button with a keyboard hint, a pill-shaped overflow badge, icon toolbar buttons, and an optional dark card surface. White cards remain the default in both PDF themes.
- Re-read the reader state on pointer and key release and on Zotero item notifications, so selection and comment changes appear without waiting for the 400 ms poll, which remains as a fallback.
- Move every use of Zotero's unpublished reader internals into `src/reader.js`; if the internal annotation manager is missing, comments are saved through `Zotero.Items`.
- Split styles, settings, formulas, and the reader adapter out of `src/overlay.js`, and share one editor implementation between cards and the overflow list.
- Validate 340/340 native checks on Zotero 10.0.9 for macOS, including 30 new settings, formulas, add-note, and shortcut checks; all 310 baseline checks remain intact. Node tests pass 74/74. GitHub CI passed 324/324 on Zotero 9.0.6 and 341/341 on Zotero 10.0.6.
- Release stale settings-pane registrations that finish after shutdown or a newer startup.

## 0.4.2 - 2026-10-28

- Remove 28 unused translation entries, an unused crowding counter, and duplicate card-label initialization.
- Clone comment updates and native-editor selection IDs into Zotero's reader window; report failure instead of passing raw privileged arrays when the bridge is unavailable.
- Record teardown errors while allowing later cleanup and overlay removal to continue.
- Construct each fenced-code closing expression once per fence without changing Markdown output.
- Add translation/bridge failure contracts and native teardown-failure regressions; retain the existing UI, font size, responsive layout, and annotation storage.

## 0.4.1 - 2026-10-26

- Use the full available outer margin for note cards while keeping the text size unchanged, so wider windows fit more words per line.
- Measure each card at the actual left and right margin widths before placement, preserving safe spacing on pages with unequal margins.
- Preserve editor focus, selected editor text, and unsaved drafts while responsive widths change.
- Add responsive-width and per-side height regression coverage alongside the existing Markdown and native Zotero reader tests.

## 0.4.0 - 2026-10-26

- Render Markdown in margin notes and the overflow list: headings, emphasis, lists, quotes, code, and links.
- Keep the original Markdown in double-click editors and Zotero annotation storage, including sidebar edits.
- Build formatted content from safe DOM elements; raw HTML and images remain inert, and links open through Zotero's external browser handler.
- Preserve selected note text when an unchanged card is laid out again, and retain the native rich-comment editor fallback.
- Add Markdown rendering, raw-source editing, persistence, and safety coverage alongside the existing native Zotero reader regression suite.

## 0.3.1 - 2026-10-08

- Display comments from Zotero note annotations in the outer PDF margins, alongside highlight and underline comments.
- Keep double-click editing, sidebar synchronization, blank-comment filtering, and Zotero 10 Reading Mode handling for note comments.
- Add native regression coverage for note-card visibility, editing, cancellation, persistence, and native reader selection.

## 0.3.0 - 2026-10-08

- Extend the manifest compatibility range to Zotero 10.0.* after adding Zotero 10-focused runtime handling.
- Suspend margin notes per PDF pane while Zotero 10 Reading Mode is active, then resume them when that pane returns to PDF view.
- Make Fit Notes skip hidden Reading Mode PDF panes so it only adjusts the visible PDF view.
- Preserve unsaved margin-note drafts across temporary Reading Mode suspension, including overflow editor drafts and Cancel behavior that leaves annotation data unchanged.
- Add a Zotero 9.0.6 and 10.0.6 native CI matrix with version checking for each launched Zotero app.
- Verify the release candidate with 26 Node tests, 219 native checks on Zotero 9.0.6, and 236 native checks on Zotero 10.0.6.

## 0.2.3 - 2026-10-07

- Give margin notes, overflow lists, and editors an opaque white background in both PDF themes.
- Use dark text, a clearer border, and a stronger card shadow so notes stand out while selected text stays readable.

## 0.2.2 - 2026-10-07

- Replace Edit buttons with double-click editing in margin notes and the overflow list. Enter and F2 also start editing when the comment is focused.
- Keep double-click word selection inside an active editor and preserve drafts when entering edit mode again.
- Restore readable selected text in note editors and comments in both light and dark themes, overriding the PDF reader's transparent selection background only inside margin notes.
- Extend mandatory native Zotero tests to cover double-click editing, selected-text contrast, keyboard selection, drafts, read-only comments, and rich-text delegation.

## 0.2.1 - 2026-10-07

- Fix a Zotero 9 native reader regression where the privileged focus guard wrapped native handlers with `original.apply(this, args)` and passed a privileged rest-args array into the PDF content window. Content code could not read that array's `length`, so native `dragstart` and keyboard handlers threw `Permission denied`.
- Use Zotero's function export bridge and avoid passing the privileged args array across the boundary, so text-selection popups, native annotation tools, keyboard selection, search, zoom/navigation, deletion, undo/redo, and copy conversion handling keep working.
- Add native runtime CI on macOS with the official Zotero 9.0.6 app, an isolated profile, and `scripts/runtime-smoke.py --timeout 300`.

## 0.2.0 - 2026-10-07

- Add direct editing for plain-text highlight comments from margin note cards.
- Keep rich-text comments safe by opening Zotero's native editor instead of flattening formatting.
- Add English-default UI strings with automatic Korean localization.
- Add GitHub release metadata and update manifest generation.

## 0.1.0 - 2026-10-07

- Display highlight and underline comments as cards in the outer PDF margins.
- Choose left or right placement from annotation coordinates, available margin space, and nearby card congestion.
- Add a toolbar toggle and a fit-to-notes zoom helper for Zotero 9.0.x.
