# Heavy Tab Finder

I wish my browser would tell me which tabs are slowing my laptop down when I am
on any page with twenty tabs open.

For me, Zayd: I keep too many tabs open and my laptop gets slow and hot. I built
it for myself, so the user test below was done by someone else, Naqib.

**Live:** https://zayd123455.github.io/heavy-tab-finder/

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

This is not in the Chrome Web Store, so there is no "Add to Chrome" button. You
load it yourself as a developer extension. It takes about a minute, and you can
remove it any time from `chrome://extensions`.

1. [Download the ZIP](https://github.com/zayd123455/heavy-tab-finder/archive/refs/heads/main.zip)
   and double-click it to unzip. You get a folder called `heavy-tab-finder-main`.
2. Type `chrome://extensions` in the address bar and turn on **Developer mode**
   with the switch at the top right.
3. Click **Load unpacked** at the top left and choose the `heavy-tab-finder-main`
   folder itself, not a file inside it.
4. Click the puzzle-piece icon next to the address bar and pin Heavy Tab Finder.
   Open a few tabs, click its icon, and press Scan.

## Tests

Run on 11/19 on a copy made the way Download ZIP makes it, unzipped and
installed with Load unpacked, not on the folder I built in.

| Test | What I did | What happened |
|---|---|---|
| Empty | Opened the popup | One line explaining it and a Scan button. No list. Passed |
| Loading | Clicked Scan | "Measuring 4 tabs…", then "Measured 1 of 4 tabs…" counting up. Passed |
| In use | Scan with example.com open | Example Domain, 1 MB, 22 elements, with Close. Total at the top. Passed |
| A page it cannot run on | Scan with chrome://extensions open | Listed as "Chrome does not let extensions measure this page", not an error. Passed |
| Sleeping tab | Put a Wikipedia tab to sleep, then Scan | "Asleep, using almost nothing". Passed |
| Many tabs | Scan with 20 tabs open | 1.4 s the first time, 0.3 s the second. YouTube 53 MB, CNN 48 MB (flagged playing media), ESPN 44 MB at the top. Passed |
| Close | Clicked Close on a row | The tab closed, 20 tabs to 19, and the row left the list. Passed |
| Invalid input | Nothing to refuse: the only input is the Scan button | Not applicable |

## User test

**Who:** Naqib, a friend, on 27 November 2026. He had never used Heavy Tab
Finder and installed it from this repo on his own laptop while I watched
without helping.

**What he tried:** he followed the install steps on the live page, then opened
his usual tabs, scanned, and closed the heaviest ones: YouTube, Gmail and a
couple of others. He said afterwards it was very useful and his computer felt
faster.

**Where he got stuck:** at the install. He followed the steps and said that is
not how he usually adds extensions. He looked for it in the Chrome Web Store
and found it weird that it was not there. The old steps never said why it was
different, or where on `chrome://extensions` the switch and the button were.

**What I changed:** the install steps on the live page and in this README now
say first that it is not in the Chrome Web Store and is loaded as a developer
extension, link the ZIP directly, name the folder it unzips to, and say where
Developer mode and Load unpacked are. After the change he finished the install
with no questions.
Commit: [2a278c3](https://github.com/zayd123455/heavy-tab-finder/commit/2a278c3)

**Heard but not changed yet:** he would like a different colour scheme for the
popup. He did not see any "not measurable" rows, because none of his tabs were
Chrome pages.

## The required question

**Pick one piece of AI output I did not accept as-is. What did it give me,
what did I change, and how did I know it needed changing? Point at the commit.**

The first working version (`ad88f66`) measured every tab and waited for all of
them to answer before it showed anything. I loaded it in my own Chrome with 18
tabs open, clicked Scan, and it sat there for a long time with nothing on
screen. One tab still loading, or one Chrome had frozen in the background, held
up the whole list, because by default Chrome waits until a page is idle before
it runs the extension's code there.

`b96ce9e` fixes it: the code runs in each tab straight away instead of waiting
for idle, each tab gets 1.5 seconds, a tab that does not answer in time is
listed as "Busy, didn't answer in time", and the popup counts up "Measured 12
of 18 tabs…" while it works. I knew it was fixed when the same kind of scan, 20
tabs, finished in 1.4 seconds.
