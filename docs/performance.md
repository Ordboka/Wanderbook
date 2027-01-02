# Measuring the same journey twice

Run npm run benchmark on an idle machine with Playwright Chromium installed. The tool creates a disposable production build and generates the same precomputed terrain answers as deployment for the three measured places. The earlier benchmark skipped those answers, so its build times are not comparable. Each profile opens a fresh browser context and visits the globe, Norway and Sagene twice.

## Comparison for issue #41

Both builds used the updated harness. The baseline is 525c2141. Chromium used SwiftShader on Windows at 1440 by 900 and a 390 by 844 touch viewport with fourfold CPU throttling. The network was unthrottled. These are single paired runs, not predictions for physical devices.

Each pair below gives baseline / tuned in milliseconds. Build measures synchronous scene construction. Ready ends on the frame after a recenter command once the curtain has opened. This approximates when visitors can use the map. Median and p95 cover 24 animation frames after another 4.2 seconds of settling time.

| First visit | Build | Ready | Median frame | p95 frame | Repeat ready |
| --- | ---: | ---: | ---: | ---: | ---: |
| Desktop globe | 126 / 83 | 426 / 315 | 74 / 47 | 143 / 52 | 990 / 828 |
| Desktop Norway | 539 / 343 | 8826 / 3522 | 171 / 144 | 182 / 156 | 8295 / 3486 |
| Desktop Sagene | 511 / 369 | 7939 / 3011 | 197 / 151 | 215 / 169 | 7447 / 2898 |
| Mobile globe | 363 / 382 | 1144 / 1183 | 34 / 35 | 41 / 42 | 803 / 766 |
| Mobile Norway | 1411 / 1346 | 6521 / 4411 | 95 / 82 | 119 / 96 | 5537 / 3667 |
| Mobile Sagene | 930 / 746 | 4869 / 3098 | 97 / 77 | 109 / 97 | 4409 / 2878 |

The reveal previously advanced at most 50 ms per frame. It now allows up to 200 ms, keeping the same authored duration on fast screens while limiting jumps after pauses. This accounts for much of the ready-time difference. The adaptive controller tries less frequent shadows before reducing pixel ratio. On first visits the tuned renderer ended at 0.75 on desktop globe and Sagene and mobile Norway and Sagene. The other two ended at 1. Reduced resolution trades sharpness for speed. The optional --low experiment can still be overridden by adaptation.

## Transfer, memory and budgets

- CDP recorded 702708, 490241 and 52918 encoded bytes on first visits, including late requests. Repeat transfers were 127, 1397 and 0 bytes. Focus on rendering before adding broad speculative prefetch. Keep the existing targeted voyage preloading.
- A size-only Vite build omitting the design registry reduced gzip size of the entry and static imports from 407128 to 353241 bytes. This upper bound of about 53 KiB excludes the lazy loader and any designs immediately needed. Keep synchronous book styling until a lazy implementation can avoid flashes and missing styles.
- Every previous scene root detached. Three.js texture counts stayed at 3, 6 and 14. Geometry counts on repeat visits changed from 19 to 21, 293 to 293 and 263 to 263. These counts do not measure GPU bytes or rule out longer-term growth.
- Over a 1.5 second CDP freeze, desktop task time changed from 30 to 31 ms and mobile from 178 to 169 ms. This includes transition overhead. A frozen tab differs from an ordinary hidden tab.
- Flag cold transfer growth above 10% per stop, repeat transfers above 5 KiB, or repeat growth above three geometries or one texture. Compare three runs on the same hardware before treating a 20% slowdown in build or p95 frame time as a regression.
