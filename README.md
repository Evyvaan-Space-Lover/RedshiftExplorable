# Redshift Explorable

**An interactive astronomy explorable about stellar spectroscopy, redshift, and binary stars.**

[la site](https://redshiftexplorable.pages.dev/#overview)

So, stars are really far away. Annoyingly far away. We can't exactly go up to one and poke it to figure out what's happening.

Fortunately, light carries a ridiculous amount of information.

This project explores how we can use starlight to understand stars: their temperatures, compositions, motion, and even the behaviour of entire star systems.

It's an interactive collection of diagrams, simulations, explanations, and little experiments. Not just a page full of astronomy facts.

---

## What's in here?

### 1. Stellar spectra

Explore how stars emit light across different wavelengths.

- Blackbody radiation and Planck's law.
- How temperature changes a star's spectrum.
- Wien's displacement law.
- Absorption lines and what they tell us about stellar atmospheres.
- An atom diagram explaining how spectral lines form.

### 2. The Doppler effect

Light changes wavelength depending on the motion of its source relative to the observer.

Explore:

- Redshift and blueshift.
- Moving wavefronts.
- How radial velocity affects observed wavelengths.
- The difference between classical and relativistic Doppler calculations.

### 3. The Hertzsprung–Russell diagram

One of the most useful diagrams in stellar astronomy.

Explore the relationship between stellar luminosity and temperature, and see where different types of stars sit.

Includes an interactive diagram and star inspector.

### 4. The Sun

A closer look at our favourite local star.

Because having an entire star system named after you is apparently not enough.

### 5. Binary-star systems

Two stars orbiting a common centre of mass. Very cool stuff.

Explore:

- Orbital motion.
- Kepler's laws.
- Radial velocity curves.
- Eclipsing binary systems.
- How orbital motion produces changes in observed brightness.

### 6. Measuring wavelength shifts

Use observed and rest wavelengths to calculate redshift and understand what the result tells us about an object's motion.

### 7. Knowledge check

A small quiz to test whether the information actually entered your brain.

### 8. Python lab

There are copyable Python snippets to experiment with the physics outside the website.

These are intended for environments like Google Colab, Jupyter Notebook, or a local Python installation. The website does not execute Python internally.

---

## The physics

Some of the main relationships used throughout the project:

### Planck's law

The spectral radiance of a blackbody:

$$
B_\lambda(T) = \frac{2hc^2}{\lambda^5} \frac{1}{e^{hc/(\lambda k_B T)} - 1}
$$

### Wien's displacement law

$$
\lambda_{\max} = \frac{b}{T}
$$

Hotter blackbodies peak at shorter wavelengths.

### Redshift

$$
z = \frac{\lambda_{\text{observed}} - \lambda_{\text{rest}}}{\lambda_{\text{rest}}}
$$

A positive redshift means the observed wavelength is longer than the rest wavelength.

For radial motion in special relativity:

$$
1 + z = \sqrt{\frac{1 + \beta}{1 - \beta}}
$$

where $\beta = v/c$, with positive velocity defined as recession.

### Binary-star orbits

The orbital calculations use Keplerian motion, including:

$$
M = E - e\sin E
$$

where $M$ is mean anomaly, $E$ is eccentric anomaly, and $e$ is orbital eccentricity.

The eclipsing-binary visualisation uses an approximate stellar-disc overlap model to represent changes in observed flux.

These are educational models, not a complete replacement for professional stellar modelling software.

---


## Running locally

Clone the repository:

```bash
git clone https://github.com/Evyvaan-Space-Lover/RedshiftExplorable.git
cd RedshiftExplorable
