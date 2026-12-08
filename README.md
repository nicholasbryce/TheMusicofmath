# The Music of Math

*An attempt at visualizing the musicality of math*

An interactive audiovisual exhibition that turns mathematical structures into original music and synchronized visual art. A shared mathematical engine drives each composition’s sound, visualization, analytical chart, and live numerical readout.

## First three compositions

- **Strange Attractor** explores the Lorenz system through a three-dimensional trajectory and synchronized sound.
- **The Critical Line** uses Riemann zeta zeros as events for microtonal sonification.
- **Superposition** lets visitors hear and see how Fourier harmonics combine into a waveform.

The [exhibition brief](EXHIBITION-BRIEF.md) describes all ten proposed compositions and the implementation requirements. The project title is The Music of Math.

## Status

The interactive site includes all ten compositions, each with playable synthesis, a mathematical visualization, and a sample chart.

## Run locally

Serve the repository with `python3 -m http.server 3000` and open http://localhost:3000. The site uses browser-native modules, Canvas, and Web Audio. Vercel serves the repository root as a static site with no install or build command.

The ten compositions share a score generated in `mathematics.js`. Each sample carries its mathematical coordinates, a chart value, a readout, and a frequency. The pitch mapping scales the chart values over two octaves starting at C3. Lorenz samples also set stereo pan, and Fourier samples supply the harmonics for an oscillator waveform. The zeta ordinates are tabulated values rounded to six decimals (see [Odlyzko’s tables](https://www-users.cse.umn.edu/~odlyzko/zeta_tables/)).

`audio.js` schedules short oscillator envelopes using the AudioContext clock. The visual cursor reads the same clock through `app.js`, which updates the artwork, chart, readout and scrubber. Add a composition by defining its entry and sample generator in `mathematics.js` and reusing a drawing mode or adding one in `art.js`.
