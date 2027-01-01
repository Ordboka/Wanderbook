# Measuring the same journey twice

Run npm run benchmark, then npm run benchmark -- --low on an otherwise idle machine. Install Chromium as described in the README. The tool builds into .cache/benchmark and instruments only that build. Each profile starts in a fresh context and visits the globe, Norway and Sagene twice. CDP counts encoded bytes between samples, including late requests. Build time covers synchronous world construction. Ready time runs from navigation to the frame after a recenter command with the curtain open. This is a proxy for interaction readiness. Frame samples cover the next 24 frames. Resource counts are Three.js geometry and texture allocations, not GPU bytes.

## First run on Windows

Chromium used SwiftShader software rendering. Desktop was 1440 by 900. The mobile simulation used 390 by 844 and fourfold CPU throttling, with no network throttling. These numbers describe this machine. Repeat on hardware before choosing mobile defaults.

| Profile and place | Bytes | Build ms | Ready ms | Median / p95 frame ms | Repeat bytes | Geometry / textures, first to repeat |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| Desktop globe | 700934 | 96 | 332 | 92 / 113 | 127 | 19 / 3 to 22 / 3 |
| Desktop Norway | 399312 | 1210 | 8793 | 149 / 177 | 1524 | 293 / 6 to 294 / 6 |
| Desktop Sagene | 48288 | 496 | 6997 | 182 / 194 | 127 | 264 / 14 to 265 / 14 |
| Mobile globe | 700934 | 631 | 1813 | 50 / 80 | 127 | 19 / 3 to 22 / 3 |
| Mobile Norway | 399312 | 8636 | 15860 | 104 / 123 | 1524 | 293 / 6 to 294 / 6 |
| Mobile Sagene | 48288 | 1712 | 6063 | 98 / 125 | 127 | 264 / 14 to 265 / 14 |

Every previous root detached. Texture counts stayed level. A second visit used up to three more geometries. Two laps cannot establish a leak. Investigate if repeated visits continue to add resources. During a 1.5 second CDP freeze the second run recorded 70 ms of desktop task time and 103 ms on mobile, including transition overhead. Freezing is stronger than hiding a tab.

## Decisions and regression checks

- Flag cold transfer growth above 10% per stop, repeat transfers above 5 KB, or repeat growth above three geometries or one texture. Compare median build and p95 frame time across three runs on the same machine before treating a 20% slowdown as a regression.
- The low-resolution experiment requests 0.75 pixel ratio after arrival. Desktop Sagene median frame time fell from 182 to 132 ms and mobile from 98 to 92 ms. The existing adaptive controller can override the request, as it did on the first desktop Norway visit. The second run also included the Sagene split. Keep the current controller until hardware measurements isolate the benefit.
- Norway still took 9126 ms on a repeat desktop visit despite only 1524 bytes transferred. Prefer profiling construction and shader compilation before broadening prefetch. Existing voyage preloading already targets known next stops.
- The cold globe transfer includes shared designs. The benchmark does not isolate their contribution. Measure a lazy design build separately before delaying styles that the book needs immediately.
