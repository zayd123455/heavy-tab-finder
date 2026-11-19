# Rules for the agent

- Use the simplest code that works, and add nothing I did not ask for.
- Manifest V3 only. Check `"manifest_version": 3` before anything else.
- Plain HTML, CSS and JavaScript. No framework, no library, nothing from a CDN.
- Keep permissions as small as the idea: `scripting` and `<all_urls>` only,
  and explain each in README.md.
- Measure a tab only when I click Scan. No content script on every page.
- Read sizes only (memory, element count, playing media). Never read page text
  or what someone types.
- No API key anywhere in the repo. If a model is added later, it goes through
  my own function in `api/` on Vercel.
- Show anything from a page with `textContent`, never `innerHTML`.
