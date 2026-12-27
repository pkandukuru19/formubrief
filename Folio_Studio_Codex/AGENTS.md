# Folio Studio development guide

- Preserve the standalone static app in app/. No server credentials, third-party trackers or account requirements.
- app/index.html loads classic scripts in order. app/templates.js holds template builders and shared constructors. app/draw.js is the common renderer for thumbnails, canvas, presentations and exports. app/editor.js holds the editing state, controls, history and browser-local storage. app/export.js handles project-file validation and PDF/image exports. app/style.css defines the responsive layout.
- Add new template builders via add(title, category, build). Each call must return a fresh independent project. Work in document coordinates. Price tables use [description, quantity, rate] rows, and chart data uses [label, value] rows.
- Keep user input escaped in HTML and validate imported project data. Do not upload project content. Retain the existing file format, or implement backward compatibility for older .folio files.
- Check syntax and run node --test tests/*.test.cjs. In the browser, test opening a template, editing text, changing prices, drag/undo, reload, and downloading a four-page PDF. Verify locally on a narrow viewport when changing layout.
- The included fonts and interface icons retain their license files. The bundled photography was generated for the sample templates.
