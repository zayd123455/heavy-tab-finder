# Heavy Tab Finder

I wish my browser would tell me which tabs are slowing my laptop down when I am
on any page with twenty tabs open.

For me, with too many tabs and a laptop that gets slow and hot.

## What it does

Click the icon, then **Scan**. Every open tab is measured and ranked by how much
memory its page's JavaScript is using, heaviest first, with the total at the
top. Tabs playing video or sound are flagged. **Close** shuts a tab from the
popup.

These are estimates from inside each page. Chrome's normal build does not let
an extension read the real CPU or memory of a tab the way its Task Manager does.

## Where it runs, and why

- `host_permissions: <all_urls>`: it has to be able to measure any tab you have
  open, whatever the site.
- `permissions: scripting`: it measures a tab only when you click Scan, by
  running one small function in it. No script sits on any page the rest of the
  time.
- It reads sizes only (memory, number of elements, playing media), never the
  page's text or anything you type.
- Chrome's own pages (chrome://, the Web Store) refuse every extension, so
  those are listed as "Chrome does not let extensions measure this page".

## Install

1. Code, then Download ZIP, and unzip it
2. Open `chrome://extensions` and turn on Developer mode
3. Click Load unpacked and pick the folder that holds `manifest.json`
4. Pin the extension, open a few tabs, click it and press Scan
