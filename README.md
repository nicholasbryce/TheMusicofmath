# The Music of Math

*An attempt at visualizing the musicality of math*

An interactive audiovisual exhibition that turns mathematical structures into original music and synchronized visual art. A shared mathematical engine drives each composition’s sound, visualization, analytical chart, and live numerical readout.

## First three compositions

- **Strange Attractor** explores the Lorenz system through a three-dimensional trajectory and synchronized sound.
- **The Critical Line** uses Riemann zeta zeros as events for microtonal sonification.
- **Superposition** lets visitors hear and see how Fourier harmonics combine into a waveform.

The [exhibition brief](EXHIBITION-BRIEF.md) describes all ten proposed compositions and the implementation requirements. The project title is The Music of Math.

## Status

The interactive site includes all eleven compositions, each with playable synthesis, a mathematical visualization, and a sample chart.

## Run locally

Serve the repository with `python3 -m http.server 3000` and open http://localhost:3000. The site uses browser-native modules, Canvas, and Web Audio. Vercel serves the repository root as a static site with no install or build command.

The ten compositions share a score generated in `mathematics.js`. Each sample carries its mathematical coordinates, a chart value, a readout, and a frequency. Direct sonification maps chart values continuously over two octaves starting at C3. The default Ensemble arrangement quantizes the same values to a pentatonic scale, adds accents, and layers a bass line, chords, and percussion. Lorenz samples also set stereo pan, and Fourier samples supply the harmonics for an oscillator waveform. The Critical Line uses up to 1,000 ordinates from [Odlyzko’s table](https://www-users.cse.umn.edu/~odlyzko/zeta_tables/zeros1), displayed to six decimal places.

`audio.js` schedules short oscillator envelopes using the AudioContext clock. The visual cursor reads the same clock through `app.js`, which updates the artwork, chart, readout and scrubber. Add a composition by defining its entry and sample generator in `mathematics.js` and reusing a drawing mode or adding one in `art.js`.

The Coffee Stir uses a rotation whose angle depends on distance from the origin, conjugated by a disk automorphism to place the fixed point at (0.26, 0). Both operations preserve the disk. The cream ribbons and the tracer use the same transformation. Visual references include the [coffee analogy](https://en.wikipedia.org/wiki/Brouwer_fixed-point_theorem), [Mandelbrot coloring](https://paulbourke.net/fractals/mandelbrot/), and [spiral phyllotaxis](https://en.wikipedia.org/wiki/Phyllotaxis).

In Infinite Within, drag a route through the Mandelbrot panel or select a preset. The route is sampled at equal distances through the complex plane. Escape time, final orbit radius, and vertical position use fixed pitch ranges, so the same coordinate and settings produce the same pitch across different paths. The drawing, chart, and audio cursor share those samples. Each exhibit has a short reading guide with a link to an online reference.

Use Playback samples to generate 2–1,000 samples per composition. Applying a new count keeps the current sample selected when it still exists. Additional samples continue the simulation or curve at the same step size. A drawn fractal path is traversed back and forth after reaching its endpoint.
