I would approach this as an **interactive audiovisual mathematics exhibition**, rather than a mathematical dashboard or a conventional music player.

The aesthetic should sit somewhere between a digital art gallery, an experimental music interface and a scientific publication. The mathematics should be the artwork itself, with the interface doing as little as possible to distract from it.

The most important feature is that the music and visualizations share the same underlying mathematical engine. As you hear a note, you should be able to see exactly where it originated mathematically.

## **Prompt for Codex**

# Project: Mathematics in Sound

Build a complete, interactive web application exploring the relationship between mathematics, music and visual art. The website should translate mathematical functions, sequences, geometric structures and dynamical systems into original musical compositions, accompanied by synchronized mathematical visualizations.

The experience should feel like an interactive digital art exhibition rather than a conventional educational website, analytics dashboard or music production application.

## 1. Design direction

Create a sophisticated, minimalist, editorial aesthetic inspired by:

- Generative mathematical art
- Contemporary digital art galleries
- Swiss graphic design
- Scientific publications
- Teenage Engineering product design
- Experimental electronic music interfaces
- Architectural drawings

Use the following design principles:

- Warm off-white background, approximately #F7F7F2.
- Near-black typography.
- Generous negative space.
- Thin, delicate mathematical linework.
- Subtle grid lines and restrained accent colours.
- Elegant serif typography for major titles.
- Clean sans-serif typography for supporting information.
- Monospaced typography for numerical values and coordinates.
- Beautifully typeset mathematical equations using LaTeX and KaTeX.
- Smooth, understated transitions.
- Light mode as the default, with an optional dark mode.

Avoid generic dashboard cards, excessive rounded corners, gradients, shadows, unnecessary borders, decorative illustrations and overly complicated navigation.

The mathematical visualizations themselves should provide the visual identity of the website.

Each mathematical principle should have its own accent colour and distinct visual character while remaining consistent with the overall design system.

## 2. Website structure

Create a single-page website with a persistent, minimal navigation system that allows users to explore individual mathematical compositions.

Working title:

**MATHEMATICS IN SOUND**

Subtitle:

*An exploration of the audible structures of the mathematical universe.*

Include the following compositions:

1. The Critical Line — Riemann zeta function
2. Phi — Fibonacci sequence and golden ratio
3. Strange Attractor — Lorenz system
4. Infinite Within — Fractal geometry
5. Indivisible — Prime numbers
6. Superposition — Fourier series
7. Emergence — Conway's Game of Life
8. Unity — Euler's identity
9. Geometric Harmony — Lissajous curves
10. Bifurcation — Logistic map

Users should be able to navigate between compositions without reloading the website.

Treat each composition as an individual exhibition rather than simply swapping data inside an identical chart template.

## 3. Individual composition layout

Every composition should contain the following elements.

### A. Mathematical introduction

At the top of the composition, display:

- Composition number.
- Artistic title.
- Mathematical principle.
- Primary mathematical equation or system of equations.
- A short, elegant explanation of the mathematical concept.
- A brief description of how the mathematics is translated into sound.

The equations should have a strong visual presence and feel like part of the artwork.

For mathematical systems with multiple equations, display them together in a balanced, properly aligned arrangement.

### B. Primary artistic visualization

The centrepiece of every composition should be a large, immersive, free-form mathematical visualization.

This should occupy approximately 50–65% of the available viewport height on desktop.

The visualization should:

- Be generated programmatically from actual mathematical data.
- Use clean, fine linework.
- Have little or no visible chart furniture.
- Feel organic and artistic while remaining mathematically accurate.
- Respond directly to musical playback.
- Highlight the current mathematical point, trajectory, region or structure responsible for the sound being played.
- Retain a subtle visual trail of recently played mathematical values.
- Allow the user to observe the entire mathematical structure as a faint background where appropriate.
- Gradually reveal or illuminate the structure as the music progresses.

For example, the Lorenz attractor should appear as a delicate three-dimensional butterfly-shaped trajectory against a clean background. As music plays, the active portion of the trajectory should illuminate, leaving a gradually fading trail behind it.

Do not create an unrelated music visualizer. The visualization must represent the mathematics that actually generates the music.

### C. Secondary analytical chart

Alongside or directly below the artistic visualization, include a more conventional scientific chart.

This chart should provide an analytical interpretation of what the user is experiencing in the primary visualization.

Include, where appropriate:

- Labelled axes.
- Units.
- Numerical scales.
- A moving playback cursor.
- Highlighted active data points.
- Current mathematical values.
- A legend for multiple variables.
- Hover interactions.
- Optional zoom and pan functionality.

The artistic visualization and analytical chart must remain synchronized with the music and with each other.

If a particular mathematical point produces a note, that same point must be highlighted simultaneously in both visualizations.

The secondary chart should be compact, understated and scientifically informative.

### D. Live mathematical readout

Include a small, elegant numerical display showing relevant live values.

For example:

- Current simulation time.
- Current x, y and z coordinates.
- Current frequency in Hz.
- Approximate musical note and tuning deviation.
- Current amplitude.
- Current mathematical iteration.

Update these values during playback.

Only display values relevant to the selected mathematical principle.

### E. Audio playback controls

Create a minimal music transport interface containing:

- Play and pause.
- Restart.
- Previous and next composition.
- Playback progress.
- Volume.
- Playback speed.
- Musical complexity.
- Instrument or timbre selection.
- Fullscreen or immersive mode.

Keep essential playback controls permanently accessible. Place advanced controls inside a collapsible panel.

Support keyboard shortcuts, including spacebar for play/pause.

Where mathematically appropriate, provide an interactive timeline that allows the user to scrub through the composition.

## 4. Mathematical compositions

Implement the following systems using real mathematical calculations rather than arbitrary or simulated visual data.

### 01 — The Critical Line

Mathematical foundation: Riemann zeta function.

Use numerically verified nontrivial zeros of the Riemann zeta function.

Primary visualization:

- An artistic representation of the complex plane.
- A delicate vertical critical line at Re(s) = 1/2.
- Points representing the nontrivial zeros.
- Active zeros illuminate as their corresponding frequencies are played.
- Previous zeros leave subtle fading traces.

Secondary chart:

- Imaginary components of consecutive zeros plotted against their index.
- Optional view showing the spacing between consecutive zeros.
- Optional view of the magnitude of the zeta function along the critical line, using accurately computed or precomputed values.

Musical interpretation:

- Convert imaginary components into audible frequencies using a documented scaling function.
- Use spacing between zeros to influence rhythmic timing.
- Preserve microtonal intervals in direct sonification mode.
- Create a spacious, mysterious composition using bells, soft synthesizers and sustained harmonic textures.

Clearly explain that the Riemann hypothesis remains unproven. Visualizing known zeros does not constitute a proof.

### 02 — Phi

Mathematical foundation: Fibonacci sequence and golden ratio.

Primary visualization:

- A mathematically constructed Fibonacci spiral.
- Expanding geometric subdivisions.
- Active segments illuminate as phrases develop.
- Optional animation showing the recursive growth of the sequence.

Secondary chart:

- Fibonacci values against sequence index, with an optional logarithmic scale.
- Ratio of consecutive Fibonacci numbers converging towards the golden ratio.

Musical interpretation:

- Derive melodic intervals and phrase lengths from Fibonacci numbers.
- Use recursive development of previous musical motifs.
- Structure sections using Fibonacci proportions.
- Use soft piano, plucked strings and warm ambient textures.

### 03 — Strange Attractor

Mathematical foundation: Lorenz system.

Display the three governing differential equations prominently.

Use classical default parameters:

- Sigma = 10
- Rho = 28
- Beta = 8/3

Numerically integrate the equations using a suitable solver such as fourth-order Runge–Kutta.

Primary visualization:

- A large, interactive three-dimensional Lorenz attractor.
- Fine, semi-transparent trajectory lines.
- A highlighted moving point following the actual numerical solution.
- A fading luminous trail corresponding to recent musical events.
- Optional slow camera rotation.
- Manual rotation and zoom.

Secondary chart:

- Three synchronized time-series curves for x(t), y(t) and z(t).
- A vertical moving playback cursor.
- Highlight the current values on each curve.

Musical interpretation:

- Map x to melodic pitch.
- Map y to dynamics or stereo position.
- Map z to filter frequency or harmonic complexity.
- Use trajectory velocity to influence rhythmic density.
- Use movement between attractor lobes to influence harmonic changes.

Allow users to modify the mathematical parameters and initial conditions. Changing these values must affect both the mathematical visualization and generated music.

### 04 — Infinite Within

Mathematical foundation: Mandelbrot set and recursive fractal structures.

Primary visualization:

- A high-resolution, procedurally generated fractal.
- Slow, controlled exploration of its geometry.
- Highlight the current complex coordinate or orbit.
- Reveal recursive structures as the musical composition develops.

Secondary chart:

- Orbit magnitude against iteration.
- Iteration count and escape-time information.
- Optional complex-plane orbit plot.

Musical interpretation:

- Generate recursive musical motifs.
- Use escape-time calculations to influence pitch, timbre or note duration.
- Develop nested phrases at multiple time scales.
- Create intricate, hypnotic musical textures.

### 05 — Indivisible

Mathematical foundation: prime numbers.

Primary visualization:

- An Ulam spiral constructed from prime numbers.
- Minimal geometric points.
- Active prime numbers pulse in synchronization with percussion.

Secondary chart:

- Prime gaps against prime index.
- Optional cumulative prime-counting function.

Musical interpretation:

- Trigger rhythmic events at prime-numbered positions.
- Use prime-number intervals to construct interlocking percussion patterns.
- Develop evolving polyrhythms from prime-length cycles.

### 06 — Superposition

Mathematical foundation: Fourier series.

Primary visualization:

- Rotating epicycles or layered sinusoidal waves.
- Show individual harmonics combining into a complex waveform.
- Highlight active harmonic components.
- Allow users to observe the waveform developing as additional harmonics are introduced.

Secondary chart:

- Frequency spectrum.
- Harmonic amplitude bar chart.
- Resulting time-domain waveform.

Musical interpretation:

- Implement real additive synthesis.
- Construct instruments by summing harmonic components.
- Allow users to modify the number and amplitude of harmonics.
- Make changes to the waveform immediately audible.

### 07 — Emergence

Mathematical foundation: Conway's Game of Life.

Primary visualization:

- A minimalist cellular automaton grid.
- Cells appear, disappear and evolve according to the original Game of Life rules.
- Active musical cells illuminate differently from ordinary living cells.

Secondary chart:

- Population against generation.
- Births and deaths per generation.
- Optional spatial activity distribution.

Musical interpretation:

- Cell births trigger notes.
- Cell positions determine pitch and stereo placement.
- Population density determines musical complexity.
- Repeating cellular structures generate recurring musical motifs.

Allow users to select starting patterns, draw their own patterns and restart the simulation.

### 08 — Unity

Mathematical foundation: Euler's identity and complex exponential functions.

Primary visualization:

- An elegant complex-plane unit circle.
- A rotating vector representing the complex exponential.
- Real and imaginary projections that trace sinusoidal curves.
- Highlight the relationship between geometric rotation and oscillation.

Secondary chart:

- Real and imaginary components against phase.
- Phase angle and instantaneous oscillator values.

Musical interpretation:

- Use complex exponentials as the basis for oscillator synthesis.
- Explore phase relationships, interference and harmonic alignment.
- Create a meditative, gradually resolving composition.

### 09 — Geometric Harmony

Mathematical foundation: Lissajous curves.

Primary visualization:

- Large, delicate, evolving Lissajous figures.
- Geometric transformations driven by frequency ratios and phase differences.
- A highlighted moving point tracing the curve.

Secondary chart:

- The two underlying sinusoidal oscillations.
- Current frequency ratio and phase difference.

Musical interpretation:

- Translate frequency ratios into audible musical intervals.
- Explore octaves, perfect fifths, fourths, thirds and irrational intervals.
- Allow users to change frequencies and phase while hearing the resulting harmony.

### 10 — Bifurcation

Mathematical foundation: logistic map.

Primary visualization:

- An interactive bifurcation diagram.
- Highlight the current parameter value and corresponding trajectory.
- Show the transition between stability, periodic behaviour and chaos.

Secondary chart:

- Successive values of the logistic map against iteration.
- Optional cobweb diagram.

Musical interpretation:

- Translate successive map values into pitches.
- Stable regimes produce repeated notes.
- Periodic regimes produce repeating melodies.
- Chaotic regimes produce irregular melodic sequences.

Allow the user to move the growth parameter through its valid range and hear the mathematical transition from order to chaos.

## 5. Musical generation philosophy

The website should offer two distinct listening modes.

**Direct sonification**

Translate mathematical values into sound as directly as reasonably possible. Preserve meaningful mathematical relationships, including microtonal intervals and irregular timings.

**Artistic composition**

Use the same mathematical data but introduce intentional musical interpretation through scales, harmony, instrumentation, envelopes, rhythmic organization and arrangement.

Artistic mode should produce music that is genuinely pleasant and interesting to listen to, rather than a succession of disconnected scientific beeps.

The mathematical structure should remain the source of the composition.

Use a thoughtful combination of:

- Additive synthesis.
- Soft synthesizer voices.
- Bell-like tones.
- Plucked-string synthesis.
- Ambient pads.
- Subtle percussion.
- Reverb.
- Delay.
- Stereo positioning.
- Dynamic envelopes.

Avoid copyrighted musical material and external music recordings. Generate all music programmatically.

Expose the mathematical-to-musical mappings to the user in an optional expandable section.

Clearly distinguish inherent mathematical relationships from artistic mapping decisions.

## 6. Audio and visual synchronization

This is the most important technical requirement.

Build a shared mathematical event system that drives:

1. The audio engine.
2. The primary artistic visualization.
3. The secondary analytical chart.
4. The live numerical readout.
5. The playback timeline.

Every musical event should contain, where applicable:

- A unique event identifier.
- Mathematical simulation time.
- Source mathematical coordinates or values.
- Musical playback time.
- Frequency.
- Amplitude.
- Duration.
- Instrument.
- Visual highlight information.

Use the Web Audio clock as the authoritative playback clock.

Schedule audio events accurately ahead of time. Render visual updates using requestAnimationFrame and synchronize them against the audio clock.

Do not use independent timers for the sound and visualizations.

Pausing, restarting, changing playback speed and seeking must keep all systems synchronized.

When mathematical parameters change, safely regenerate the relevant mathematical data and update the audio and visualization systems together.

For continuously generated simulations, use a deterministic seed and simulation state management wherever appropriate.

## 7. Interactive mathematical controls

Allow users to experiment with the underlying mathematics.

Include adjustable parameters appropriate to each composition, such as:

- Lorenz system parameters.
- Number of Fourier harmonics.
- Lissajous frequency ratios.
- Phase differences.
- Fractal iteration limits.
- Logistic map growth parameter.
- Frequency scaling.
- Musical scale.
- Rhythmic density.
- Number of active musical voices.

Include a reset-to-defaults option.

Parameter changes should be reflected accurately in both the sound and visualizations.

Provide subtle explanations of what each mathematical parameter changes.

## 8. Immersive mode

Create a dedicated fullscreen exhibition mode.

In this mode:

- Hide navigation and secondary controls.
- Expand the primary mathematical visualization.
- Retain a small, elegant equation overlay.
- Keep minimal playback controls available.
- Allow the mathematical artwork and sound to dominate the experience.
- Fade controls away during inactivity.
- Support an optional continuous journey through all compositions.

This mode should feel like an audiovisual installation in a contemporary art gallery.

## 9. Technical architecture

Use:

- Next.js and TypeScript.
- React for the interface.
- Tailwind CSS for styling.
- Web Audio API and optionally Tone.js for audio scheduling, synthesis and effects.
- Three.js or React Three Fiber for three-dimensional mathematical visualizations.
- Canvas, SVG or WebGL for procedural two-dimensional visualizations.
- D3.js or an appropriate lightweight charting library for analytical charts.
- KaTeX for mathematical notation.
- Web Workers for computationally expensive mathematical calculations where beneficial.

Build the project so it can be deployed directly to Vercel.

Separate the architecture into reusable modules:

- Mathematical computation engine.
- Mathematical system definitions.
- Musical mapping engine.
- Audio synthesis and scheduling engine.
- Playback state management.
- Artistic visualization components.
- Analytical chart components.
- Composition definitions.
- Design system.

Avoid unnecessary dependencies and backend infrastructure.

Where browser-based numerical computation is impractical, use accurately precomputed mathematical datasets with documented sources.

Make the application responsive and accessible. Support reduced-motion preferences and provide appropriate keyboard navigation.

Do not autoplay audio before the user interacts with the website.

## 10. Quality and completion requirements

Build the actual working website, not a mockup or static prototype.

All mathematical visualizations must be functional.

All audio controls must work.

All mathematical equations must correspond to the implemented calculations.

All compositions must generate audible original music.

Verify synchronization between sound, artistic visualizations, analytical charts and numerical readouts.

Ensure that switching between compositions does not leave old audio playing or create duplicate audio contexts, animation loops or memory leaks.

Test the mathematical calculations against known reference values.

Test playback, pause, restart, seeking, parameter changes and composition switching.

Run the production build and fix errors before completing the implementation.

Include a README documenting:

- How to run the website locally.
- How to deploy to Vercel.
- The mathematical foundations of each composition.
- Musical mapping decisions.
- Audio and visualization synchronization architecture.
- How to add new mathematical compositions.

Make thoughtful design and implementation decisions independently. Prioritize mathematical accuracy, musical quality, synchronization and visual sophistication over adding unnecessary features.

The finished product should make mathematics feel alive. A user should be able to discover a mathematical structure visually, understand it intellectually and experience it musically, all at the same time.

## **The layout I envision**

For the Lorenz attractor, for example, I would arrange the desktop experience roughly like this:

M / S — MATHEMATICS IN SOUND

003 / DYNAMICAL SYSTEMS

# **Strange Attractor**

Order within chaos.

\\(\dot{x}=\sigma(y-x)\\)\\(\dot{y}=x(\rho-z)-y\\)\\(\dot{z}=xy-\beta z\\)

01 / TEMPORAL ANALYSIS

● Active trajectory

PITCH

D4

FREQUENCY

293.66 Hz

TIME

12.00 s

MODE

Artistic

0:12

0:43

Illustrative design concept. The trajectories are numerically generated, while the musical readout and playback controls are illustrative rather than functional.

## **Give each mathematical principle its own visual identity**

I would also encourage Codex to avoid making every composition feel like the same page with a different graph.

[Riemannsche Vermutung – Wikipedia](https://images.openai.com/static-rsc-4/m6x8f_R1bDVzAlVE77AIr0QFVtfl0RzVq2hiCLXwDV8NUYEVhKr12y5P3P5Yk-DEEFscF9prpnhJthjT1RluFYYYnkep4p3v_ZCJcBRiGMtfVCfMncKdN7_lnEhEgNNAW_lD24011jc6dgN_AN04QkYTvYccl47ucBvb_uYh0Qc?purpose=inline)

**The Critical Line**

Architectural, sparse, monochromatic. Deep blue highlights.

[Store — Banah Winn](https://images.openai.com/static-rsc-4/RiAKM1COZiSvkwZE4QCv7JrIh0oU5ZU_5m4IP6DUdQqRDUmG-Fpl2C9lQHMhTLwlvqZ-Y1h6iiT1O2wyoQfjQRGXtjU71kjNFbXZ59pYGaYc-G2bF6RGPcsVqVO-8ciI-MXzf3SKRdQ1jBCZ8mJrBBuoAMie6agW8UTZB78ruAU?purpose=inline)

**Phi**

Organic proportions, warm ochre, recursive geometry.

[Cinderellaでカオスを描く：ローレンツアトラクタ｜クリヤキン](https://images.openai.com/static-rsc-4/5udEkg0vVGWKJ5lF6zZ0mdPx9PahlsnMhZ4zc2cEP-UAb_ZXSOOsPy5Dvm1KBOonrpr1V5iYoKuro-74uQ-yGuVeWPg3dZsMFT-cQBS-LVg2b8ahED7VRfjHZMxdV1IWCtkR2RLbTflLi239SXFzKriBdE2cq3DIvKx3a18xPZY?purpose=inline)

**Strange Attractor**

Expressive, flowing linework with burnt-orange accents.

[Limit Point | Full-Stack Software Development](https://images.openai.com/static-rsc-4/tsv3eRy1V1Q5WFOiStUnKS1w_lr9LBKS5-Tl-mARxOeHcQI7Rx9IMvj24LgVqf4Kued3IzVsAOM3IOzpoRwUKyTcmWIkJdgfVeHHgp_xxuCTlfCt_JQu8pUMff08SWEfjY1uIS4f17ZNt-WvrqCvpbVPVT2Z07bYMmRo7z0wEig?purpose=inline)

**Superposition**

Precise, mechanical, oscillatory. Cool blue accents.

[Неожиданная красота простых чисел / Хабр](https://images.openai.com/static-rsc-4/iWtaUjb3RbDzRQgplPaMFj7GAmsIuMdSVlhzo3n1CaxVWaS_3FVgUl_4js30PPzNFcVZJcq4TPBhHV0ouzv9EQumPCYAYJLHmukEg96Xv9KIG3e87l142pOwK9izLxF54RgZJhztufHZACDqHHjMuou6RvFAQ9gX1iCcNmAlLU4?purpose=inline)

**Indivisible**

Discrete, rhythmic, point-based geometric patterns.

[Chaos and Feigenbaum’s Constant — Math 583 - Analysis of and on Rough Sets](https://images.openai.com/static-rsc-4/FxqKEUGJY6lqFviB1ER8_nG4r9vvQEy82sk-RNQeyjmZ9tdVEI9zEbqxRbiyY6tFtwqcr2idrzrwIBEYTjjPSGr_IAA_HuH96RuYee2qr4JD5DqTHsxsKVSg3Rgrbsa4fV2KEb8fFdzriKy__SAKTt-W-SK0nM2vGpZ4zi9vH40?purpose=inline)

**Bifurcation**

Branching structures that gradually dissolve into chaos.

## **Potential names for the project**

| Name                       | Character                        |
| -------------------------- | -------------------------------- |
| **Mathematics in Sound**   | Scientific and accessible        |
| **Audible Infinite**       | Artistic and philosophical       |
| **The Geometry of Sound**  | Elegant and interdisciplinary    |
| **Axiom**                  | Minimalist and distinctive       |
| **Sonora Mathematica**     | Classical and experimental       |
| **Between Numbers**        | Abstract and approachable        |
| **The Sound of Structure** | Intellectual and descriptive     |
| **Harmonic Universe**      | Atmospheric and expansive        |
| **Form & Frequency**       | Contemporary and design-oriented |
| **The Audible Equation**   | Scientific and artistic          |

I particularly like **Form & Frequency** as a brand name.

*Form & Frequency — An audiovisual exploration of mathematical beauty.*

## **Implementation priorities**

Although the prompt asks for ten compositions, I would initially prioritize three as the benchmarks for the entire website:

- **Lorenz attractor:** Establishes the 3D visualization and synchronization architecture.
- **Riemann zeta function:** Establishes discrete mathematical events and microtonal sonification.
- **Fourier series:** Establishes continuous waveform synthesis and interactive mathematical instruments.

These three cover fundamentally different mathematical and musical approaches. Once they work well, the remaining compositions can build on their architecture.

I've introduced several design decisions beyond your original description, including the dual listening modes, immersive exhibition mode, default light theme, suggested technology stack and ten-composition scope. These are suggestions rather than hard constraints you need to retain.

Above all, I would want someone to visit this website without any prior knowledge of advanced mathematics, enjoy the audiovisual experience, and then become curious about the equations responsible for it. That is what would distinguish this from a standard mathematical visualization website.