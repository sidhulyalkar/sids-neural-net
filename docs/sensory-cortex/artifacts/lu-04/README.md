# LU-04 visual check

Route: `http://127.0.0.1:3456/sensory-cortex/luma` (Next.js 16.4.1 dev server).

Browser: `google-chrome --version` reported Google Chrome 157.0.8103.50. The DevTools endpoint reported `Chrome/157.0.8103.50`. The headless user agent was `HeadlessChrome/157.0.0.0`.

Every `<details>` block was opened before the capture so the verification lines are on screen. A label bar was added in the page for the capture. It is not part of the application.

The labeled commit is `fcbc0307380196b7de630067c24fed6541e389fc`, the commit that contains the seed and evidence these pixels render. The image files themselves are added after that commit.

| File | Viewport | Image size | Horizontal overflow |
|---|---|---|---|
| `luma-desktop-1440x900-chrome157-fcbc0307.png` | 1440×900 | 1440×3275 | 0 (`clientWidth` 1432, the rest is the scrollbar) |
| `luma-mobile-320x900-chrome157-fcbc0307.png` | 320×900 | 320×7314 | 0 (`clientWidth` 320) |

Both captures include the strings "To verify", "unknown", and "Exact model documentation pending". Galaxy light and the desktop light bar read "autonomous native".
