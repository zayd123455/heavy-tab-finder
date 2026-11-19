# Heavy Tab Finder: proposal

## What I am building

I wish my browser would tell me which tabs are slowing my laptop down when I
am on any page with twenty tabs open.

## Who it is for

Me. I keep a lot of tabs open (charts, Canvas, docs, YouTube) and my laptop
gets slow and hot, and I never know which tab to close. Chrome's own Task
Manager is hidden in a menu and lists processes, not my tabs.

## Where it runs

It looks at every open tab, so it needs `<all_urls>` in `host_permissions`.
It does not run on its own on any page: it only measures a tab when I click
Scan in the popup, using `chrome.scripting`. No content script sits on every
page. It reads only size numbers (memory, element count, playing media),
never what is on the page or what I type.

## What the user does

Clicks the extension icon, then Scan. Clicks Close next to a tab to close it.

## What it does with that

For each tab it measures:

- how much memory the page's JavaScript is using
- how many elements are on the page
- how many videos or sounds are playing

It ranks the tabs from heaviest to lightest by memory, shows the total, and
marks the top three. Chrome's normal build does not let an extension read the
real CPU or memory of each tab, so these are estimates from inside each page.

## Features

1. Scan every open tab and rank them by memory, heaviest first
2. Show the total memory across all tabs
3. Flag tabs that are playing video or sound
4. Close a heavy tab from the popup with one click
5. Later: a model reads the list and says in one sentence which tabs to close

## States and tests

| State | What I do | What I should see |
|---|---|---|
| Empty | Open the popup | One line explaining it, and a Scan button. No list yet |
| Loading | Click Scan | "Measuring 20 tabs…" while it runs |
| In use | Click Scan with several tabs open | Tabs ranked heaviest first, MB beside each, total at the top |
| A page it cannot run on | Have chrome://extensions open, then Scan | That tab is listed as "Chrome does not let extensions measure this page", not as an error |
| Sleeping tab | A tab Chrome has put to sleep, then Scan | Listed as "Asleep, using almost nothing" |
| Invalid input | Nothing to refuse: the only input is the Scan button | Not applicable |

## What I do not know yet

- Whether the memory number from inside a page is close to what Chrome's Task
  Manager shows
- How to measure a tab that was open before the extension was installed
- How slow scanning gets with forty tabs
