# Travel integration staging — 2026-12-03

Base c8eb447a429c45bb05730704bbde9ec3fd92baee (PR #232 corrected reel lint; fresh qualification pending). Source 258ab757622869c5da6991f6782315e93c793922 (#213), incremental ancestor #210 b2fd45f6d76fc54cdb5046fa91dedcd7e7aabe0e.

Scope: travel routes, globe, travel data, existing globe and chapter media, tests, wild-to-travel links, additive photography and life navigation. Preserve existing waterfall, living twin, renderer, sports, package lock, globals, FRONTIER and marine playback fixes. Concert section intentionally removed from staged travel detail because /concerts is not integrated; concert/music/lineup lanes remain independent. The source includes draft first-person stories and photos of others; no production approval implied. Travel overview and draft entries are noindex; existing sitemap is unchanged. Noindex is not access control. Owner approval of locations, stories and media is required before public release.

Globe uses on-demand frames and DPR cap 1.5, static pin rings instead of decorative constant animation, controls invalidate on interaction, camera focus advances until converged, reduced-motion focus snaps. This is a deliberate visual trade-off; fresh hardware and browser tests required. Existing three.js dependencies retained. No claim of a measured FPS improvement. No renderer edits or media re-encoding.
