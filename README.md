# Quiet Notes

"Build a minimalist, dark-mode personal notes website structured as a clean, three-layer drill-down button interface.

Display a centered title and a subtle search bar at the top, followed by centered horizontal rows (flex-wrap) of pill-shaped buttons. Give each button a small count badge inside.

3-Layer Navigation Flow:

Layer 1 (Topics): The landing screen shows only the main Topic pill buttons.

Layer 2 (Subtopics): Clicking a Topic button smoothly transitions the screen to show a '← Back to Topics' breadcrumb and centered rows of Subtopic pill buttons belonging to that topic.

Layer 3 (Notes & Reader): Clicking a Subtopic button displays the list of individual .md (Markdown) notes under it. Clicking a note opens a clean, distraction-free reader view with properly formatted Markdown typography (headings, blockquotes, lists, and code blocks) and a '← Back' button.

Data Setup: Structure the app to read from local Markdown (.md) files organized by folder or YAML frontmatter tags (topic and subtopic) so I can easily drop in new notes without changing the UI code."

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/f7b57ff0-698f-4518-a12b-9e12ad972554).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
