# Claude Course Notes

A personal library for notes on Anthropic's Claude courses, created by PriyanshuKSharma for educational purposes, personal understanding, and saving notes. Open `index.html` in a browser to browse the dashboard.

The library includes [AI Fluency: Framework & Foundations notes](ai_fluency.html) and [Claude Code 101 course notes (DOCX)](docs/Claude%20Code%20101%20-%20Course%20Notes.docx).

## Adding a resource

1. Add your HTML course page or DOCX notes file to the repository.
2. In `index.html`, copy the existing `.resource-card` inside `#resource-grid` and update its title, description, metadata, and link to your file. Use `data-type="course"` for an HTML course or `data-type="notes"` for a document. Update `data-keywords` with relevant search terms.
3. Optionally add links to specific sections of an HTML course in the Explore by topic section.

The dashboard is a static page: new files are not listed automatically. DOCX links open or download according to the visitor's browser and device.