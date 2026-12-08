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

Serve the repository with `python3 -m http.server 3000` and open http://localhost:3000. The site uses browser-native modules, Canvas, and Web Audio. Vercel serves the repository root as a static site with no install or build command. The visitor guide opens at `/`, Pure Mathematics at `/pure`, and Mathematical Physics at `/physics`. Use `vercel dev` locally to test the collection rewrites.

Compositions share a score generated in `mathematics.js`. Each sample carries its mathematical coordinates, a chart value, a readout, and a frequency. Direct sonification maps chart values continuously over two octaves starting at C3. The default Ensemble arrangement quantizes the same values to a pentatonic scale, adds accents, and layers a bass line, chords, and percussion. Lorenz samples also set stereo pan, and Fourier samples supply the harmonics for an oscillator waveform. The Critical Line uses up to 1,000 ordinates from [Odlyzko’s table](https://www-users.cse.umn.edu/~odlyzko/zeta_tables/zeros1), displayed to six decimal places.

`audio.js` schedules short oscillator envelopes using the AudioContext clock. The visual cursor reads the same clock through `app.js`, which updates the artwork, chart, readout and scrubber. Add a composition by defining its entry and sample generator in `mathematics.js` and reusing a drawing mode or adding one in `art.js`.

The Coffee Stir uses a rotation whose angle depends on distance from the origin, conjugated by a disk automorphism to place the fixed point at (0.26, 0). Both operations preserve the disk. The cream ribbons and the tracer use the same transformation. Visual references include the [coffee analogy](https://en.wikipedia.org/wiki/Brouwer_fixed-point_theorem), [Mandelbrot coloring](https://paulbourke.net/fractals/mandelbrot/), and [spiral phyllotaxis](https://en.wikipedia.org/wiki/Phyllotaxis).

In Infinite Within, drag a route through the Mandelbrot panel or select a preset. The route is sampled at equal distances through the complex plane. Escape time, final orbit radius, and vertical position use fixed pitch ranges, so the same coordinate and settings produce the same pitch across different paths. The drawing, chart, and audio cursor share those samples. Each exhibit has a short reading guide with a link to an online reference.

Use Playback samples to generate 2–1,000 samples per composition. Applying a new count keeps the current sample selected when it still exists. Additional samples continue the simulation or curve at the same step size. A drawn fractal path is traversed back and forth after reaching its endpoint.

## Exhibition expansion

Twenty-one exhibits share the existing audio-clock transport. Pure Mathematics contains the five new number and geometry exhibits. Mathematical Physics contains Harper spectra, idealized Chladni modes, circle-map locking, Gray–Scott reaction–diffusion, and Kuramoto synchronization. Conway’s original Emergence remains available.

- `expansion.js` implements the mathematical generators. `expansion-art.js` renders their primary scenes and selected diagnostics. Each exhibit links to its underlying mathematical reference.
- `studio.js` resolves mathematical signals into note events. Up to eight routes can use linear, logarithmic, exponential, or smoothstep curves with strength, ranges, inversion, smoothing and quantization. Up to five additional voices can use separate sources, instruments, synthesis, scales, envelopes, accents and panning.
- `audio.js` schedules synthesis against the Web Audio clock. It uses bounded gain, a dynamics compressor, and a live output analyser. Studio tempo, subdivision and swing control event scheduling. Mathematical controls such as Gray–Scott steps per sample and Kuramoto coupling remain separate.
- `exports.js` uses the scored events for offline WAV and note-based MIDI. CSV exports scalar sample fields. PNG captures the displayed visualization at its current canvas resolution. JSON saves the exhibit parameters and studio configuration. Saved presets stay in browser storage.

### Numerical and feature limits

- The reconstruction uses finitely many known zeta zeros and sampled prime powers. Increasing the number of zeros improves the available reconstruction without proving the Riemann hypothesis.
- Hopf fibres use an orthographic view of their stereographic coordinates with a bounded depth scale. The base sphere inset and fibre selector share the same choice. Penrose uses a finite Robinson-triangle patch. Circle packing uses a rotatable integral seed configuration.
- Harper uses finite periodic matrices with up to 24 sites and four sampled phase offsets, so the spectral diagram is a finite approximation. Chladni uses an idealized standing-wave field and particle drift, with an optional circular mask. It does not solve the eigenmodes of a physical circular plate. Arnold tongues use estimated rotation numbers and rational-locking tolerances. Gray–Scott uses an explicit, 64×64 periodic finite-difference model.
- The studio uses procedural instrument-inspired patches. Grain bursts are synthesized rather than played from recorded samples. Wavetable patches use periodic harmonic waveforms, and reverberation uses bounded feed-forward taps. MIDI approximates pitches as semitones and does not carry synthesis, modulation, or effects. WAV exports a single pass of up to five minutes.
- Comparison supports two values of the primary parameter on eligible exhibits, with a second visualization and a panned voice. Automation is currently a linear coupling ramp in Kuramoto. General keyframe editing, cross-exhibit tracks, freehand paths outside Mandelbrot, full spectral/recurrence diagnostics for every exhibit, custom tuning tables, and audiovisual video recording are not implemented.

Run the numerical and routing checks with `node --test tests/expansion.test.mjs`.
