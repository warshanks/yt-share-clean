# YouTube Share Link Cleaner

A Firefox/Zen extension that strips YouTube's `si=` share-tracking parameter (and
`feature=shared`) from links you copy on YouTube:

    https://youtu.be/OdukppDj78w?si=J9vIcKOeItKkFrOZ  →  https://youtu.be/OdukppDj78w

It covers the Share dialog (the text box and its Copy button, including "Start at",
which keeps `?t=`), the player's "Copy link" buttons, Shorts, playlists, channels,
YouTube Music and embedded players, plus selecting a link and pressing Cmd+C.
Links on other sites are left alone.

## Install in Zen

Permanent install (the extension isn't signed by Mozilla, so allow unsigned add-ons first):

1. Go to `about:config` and set `xpinstall.signatures.required` to `false`.
2. Go to `about:addons`, click the gear icon, choose **Install Add-on From File…**
   and pick `yt-share-clean.xpi`.
3. Reload any YouTube tabs that are already open.

To try it without changing that setting, open `about:debugging#/runtime/this-firefox`,
click **Load Temporary Add-on…** and pick `manifest.json`. A temporary add-on is
removed when Zen restarts.

## Development

    node --test test/                                          # unit tests
    zip -X yt-share-clean.xpi manifest.json clean-links.js     # rebuild the .xpi

All the logic is in `clean-links.js`. It runs in YouTube's own page context at
document start, so it can wrap `navigator.clipboard.writeText` and rewrite `copy`
events before YouTube's code runs.
