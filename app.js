"use strict";

const C = 299792.458;
const AU_TO_KMS = 4.74047;
const AU_TO_SOLAR_RADII = 215.032;
const SOLAR_TEMPERATURE = 5772;
const $ = (id) => document.getElementById(id);

const PHOTO_URLS = {
  betelgeuse: "https://assets.science.nasa.gov/dynamicimage/assets/science/missions/hubble/releases/1996/12/STScI-01EVTASFNAT35WSB0DW9XR49ZX.jpg?fit=clip&h=2000&w=2000",
  pleiades: "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia08/pia08260/PIA08260.jpg?fit=clip&h=559&w=687",
  sun: "https://sdo.gsfc.nasa.gov/assets/img/latest/latest_1024_0171.jpg",
  realStar: "assets/1000010562.png"
};

const photoTextures = {};
for (const [key, src] of Object.entries(PHOTO_URLS)) {
  const image = new Image();
  image.src = src;
  photoTextures[key] = image;
  image.addEventListener("load", () => {
    if ($("waveCanvas")) drawWavefronts();
    if ($("binaryCanvas")) drawBinary();
  });
}

const buttonClickSound = new Audio("assets/click.mp3");
buttonClickSound.volume = 0.22;

document.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button || button.disabled) return;
  buttonClickSound.currentTime = 0;
  buttonClickSound.play().catch(() => {});
});

const LINES = [
  { id: "Hδ", wavelength: 410.174, family: "hydrogen", upper: 6 },
  { id: "Hγ", wavelength: 434.047, family: "hydrogen", upper: 5 },
  { id: "Hβ", wavelength: 486.135, family: "hydrogen", upper: 4 },
  { id: "Hα", wavelength: 656.281, family: "hydrogen", upper: 3 },
  { id: "Na D2", wavelength: 588.995, family: "sodium" },
  { id: "Na D1", wavelength: 589.592, family: "sodium" },
  { id: "Ca K", wavelength: 393.366, family: "calcium" },
  { id: "Ca H", wavelength: 396.847, family: "calcium" },
  { id: "He I", wavelength: 447.148, family: "helium" },
  { id: "He II", wavelength: 468.571, family: "helium" }
];

const STAR_COLOURS = {
  O: "#8bb7ff", B: "#a9c8ff", A: "#e2e7ff",
  F: "#f0ecc0", G: "#ffd878", K: "#f2a46e", M: "#ec7568"
};

const HR_STARS = [
  { name: "Rigel", temp: 12100, lum: 120000, spectral: "B8 Ia", type: "B-type", region: "Blue supergiant", category: "giant", description: "Rigel is a luminous blue supergiant in Orion. Its high luminosity is associated with its large radius as well as its high surface temperature." },
  { name: "Sirius A", temp: 9940, lum: 25.4, spectral: "A1 V", type: "A-type", region: "Main sequence", category: "main", description: "Sirius A is a hot, luminous main-sequence star. It is the brighter member of the Sirius binary system." },
  { name: "Vega", temp: 9602, lum: 40, spectral: "A0 V", type: "A-type", region: "Main sequence", category: "main", description: "Vega is a nearby A-type star often used as a reference in photometry." },
  { name: "Sirius B", temp: 25200, lum: 0.026, spectral: "DA2", type: "White dwarf", region: "White dwarf", category: "white", description: "Sirius B is a white dwarf: very hot, but faint because its radius is roughly comparable to Earth's." },
  { name: "Betelgeuse", temp: 3500, lum: 76000, spectral: "M1–M2 Ia", type: "M-type", region: "Red supergiant", category: "giant", description: "Betelgeuse is a cool red supergiant. Its enormous radius makes it highly luminous despite its relatively low surface temperature." },
  { name: "Arcturus", temp: 4286, lum: 170, spectral: "K1.5 III", type: "K-type", region: "Red giant", category: "giant", description: "Arcturus is an orange giant. It is cooler than the Sun but much more luminous because its radius is larger." },
  { name: "Pollux", temp: 4865, lum: 43, spectral: "K0 III", type: "K-type", region: "Red giant", category: "giant", description: "Pollux is a K-type giant. Its position above the main sequence reflects its expanded stellar radius." },
  { name: "The Sun", temp: 5772, lum: 1, spectral: "G2 V", type: "G-type", region: "Main sequence", category: "main", description: "The Sun is a G-type main-sequence star. Its energy is produced primarily by hydrogen fusion in its core." },
  { name: "Alpha Cen A", temp: 5790, lum: 1.52, spectral: "G2 V", type: "G-type", region: "Main sequence", category: "main", description: "Alpha Centauri A is a nearby G-type main-sequence star. Its temperature is close to the Sun's." },
  { name: "Proxima Cen", temp: 3042, lum: 0.0017, spectral: "M5.5 Ve", type: "M-type", region: "Main sequence", category: "main", description: "Proxima Centauri is a cool red dwarf. Its low luminosity is typical of low-mass M-type main-sequence stars." },
  { name: "Barnard's Star", temp: 3220, lum: 0.0035, spectral: "M4 V", type: "M-type", region: "Main sequence", category: "main", description: "Barnard's Star is a low-mass red dwarf. It is cool and intrinsically faint compared with the Sun." },
  { name: "40 Eridani B", temp: 16500, lum: 0.013, spectral: "DA4", type: "White dwarf", region: "White dwarf", category: "white", description: "40 Eridani B is a white dwarf. Its high temperature and low luminosity indicate a very small emitting surface." },
  { name: "Aldebaran", temp: 3900, lum: 440, spectral: "K5 III", type: "K-type", region: "Red giant", category: "giant", description: "Aldebaran is an orange giant. Its large radius gives it high luminosity even though its surface is relatively cool." }
];

const HR_STAR_PHOTOS = {
  "Betelgeuse": {
    src: PHOTO_URLS.betelgeuse,
    alt: "Hubble ultraviolet observation of Betelgeuse",
    credit: "Hubble ultraviolet observation · NASA / ESA · Andrea Dupree and Ronald Gilliland."
  },
  "The Sun": {
    src: PHOTO_URLS.sun,
    alt: "Solar Dynamics Observatory extreme-ultraviolet image of the Sun",
    credit: "Solar Dynamics Observatory · NASA / GSFC · 171 Å extreme-ultraviolet channel."
  }
};

const CLASS_INFO = {
  O: { range: "Above 30,000 K", name: "O-type stars", description: "Very hot, blue stars. Their spectra can show ionised helium and highly ionised atoms." },
  B: { range: "10,000–30,000 K", name: "B-type stars", description: "Blue-white stars. Neutral helium lines are important in this temperature range." },
  A: { range: "7,500–10,000 K", name: "A-type stars", description: "White stars. Hydrogen Balmer absorption lines are particularly prominent in many A-type spectra." },
  F: { range: "6,000–7,500 K", name: "F-type stars", description: "Yellow-white stars. Hydrogen lines weaken compared with A-type stars, while many metallic lines become more noticeable." },
  G: { range: "5,200–6,000 K", name: "G-type stars", description: "Yellow stars. The Sun is a G2 V star. Many metal lines are visible in their spectra." },
  K: { range: "3,700–5,200 K", name: "K-type stars", description: "Orange stars. Neutral metals and molecular features become increasingly important." },
  M: { range: "Below 3,700 K", name: "M-type stars", description: "Cool red stars. Molecular absorption bands, including titanium oxide in many examples, are important." }
};

const FIELD_STARS = [
  { id: "FIELD-01", x: .12, y: .23, mag: 6.4, type: "G", ra: "04h 18m", dec: "+21° 08′" },
  { id: "FIELD-02", x: .22, y: .67, mag: 5.1, type: "A", ra: "04h 22m", dec: "+18° 42′" },
  { id: "FIELD-03", x: .34, y: .36, mag: 7.2, type: "M", ra: "04h 29m", dec: "+20° 15′" },
  { id: "FIELD-04", x: .43, y: .79, mag: 4.8, type: "K", ra: "04h 34m", dec: "+16° 53′" },
  { id: "FIELD-05", x: .53, y: .19, mag: 6.0, type: "F", ra: "04h 38m", dec: "+22° 31′" },
  { id: "FIELD-06", x: .64, y: .51, mag: 3.9, type: "B", ra: "04h 45m", dec: "+19° 11′" },
  { id: "FIELD-07", x: .76, y: .27, mag: 5.6, type: "G", ra: "04h 51m", dec: "+23° 04′" },
  { id: "FIELD-08", x: .88, y: .72, mag: 6.8, type: "M", ra: "04h 57m", dec: "+17° 37′" },
  { id: "FIELD-09", x: .17, y: .89, mag: 7.7, type: "K", ra: "04h 20m", dec: "+15° 19′" },
  { id: "FIELD-10", x: .29, y: .12, mag: 4.4, type: "A", ra: "04h 25m", dec: "+24° 40′" },
  { id: "FIELD-11", x: .48, y: .55, mag: 5.9, type: "F", ra: "04h 36m", dec: "+19° 48′" },
  { id: "FIELD-12", x: .72, y: .88, mag: 4.9, type: "B", ra: "04h 49m", dec: "+15° 52′" },
  { id: "FIELD-13", x: .92, y: .13, mag: 7.1, type: "M", ra: "05h 00m", dec: "+25° 03′" },
  { id: "FIELD-14", x: .57, y: .91, mag: 6.3, type: "G", ra: "04h 41m", dec: "+15° 27′" }
];

const QUIZ_ANSWERS = {
  1: { answer: "b", correct: "Correct. Longer observed wavelengths indicate redshift; for ordinary stellar Doppler measurements, that means recession along the line of sight.", wrong: "Look at the redshift definition: a longer observed wavelength gives a positive z." },
  2: { answer: "a", correct: "Correct. Wien's displacement law says that a higher temperature corresponds to a shorter peak wavelength.", wrong: "Use Wien's law: λmax = b/T. If T increases, the peak wavelength decreases." },
  3: { answer: "c", correct: "Correct. H–R temperature decreases from left to right, so the hottest stars appear on the left.", wrong: "The temperature axis is reversed. Hot stars are on the left, cool stars on the right." },
  4: { answer: "b", correct: "Correct. The less massive star moves farther from the barycentre, so it follows the larger orbit.", wrong: "The centre-of-mass relation is M₁r₁ = M₂r₂. Lower mass means larger orbital distance." }
};

let selectedHRStar = HR_STARS.find((star) => star.name === "The Sun");
let selectedFieldStar = FIELD_STARS[0];
let binaryRunning = false;
let binaryAnimationFrame = null;
let previousBinaryTime = 0;
let waveRunning = false;
let waveAnimationFrame = null;
let previousWaveTime = 0;
let waveElapsed = 2.6;

const reducedMotion = window.matchMedia &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function formatNumber(value, digits = 2) {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits
  }).format(value);
}

function getCanvasSize(canvas) {
  if (!canvas) return null;
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return null;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.round(rect.width * dpr);
  const height = Math.round(rect.height * dpr);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, width: rect.width, height: rect.height };
}

function getTemperatureClass(temp) {
  if (temp >= 30000) return { letter: "O", name: "Blue star", colour: STAR_COLOURS.O };
  if (temp >= 10000) return { letter: "B", name: "Blue-white star", colour: STAR_COLOURS.B };
  if (temp >= 7500) return { letter: "A", name: "White star", colour: STAR_COLOURS.A };
  if (temp >= 6000) return { letter: "F", name: "Yellow-white star", colour: STAR_COLOURS.F };
  if (temp >= 5200) return { letter: "G", name: "Yellow-white star", colour: STAR_COLOURS.G };
  if (temp >= 3700) return { letter: "K", name: "Orange star", colour: STAR_COLOURS.K };
  return { letter: "M", name: "Red star", colour: STAR_COLOURS.M };
}

function getSelectedLine() {
  return LINES.find((line) => line.id === $("lineSelect").value) || LINES[3];
}

function dopplerFactor(velocity) {
  const beta = velocity / C;
  if (Math.abs(beta) >= 1) return NaN;
  return Math.sqrt((1 + beta) / (1 - beta));
}

function wavelengthAtVelocity(restWavelength, velocity) {
  return restWavelength * dopplerFactor(velocity);
}

/* SPECTRUM + BLACKBODY */

function planckAtWavelength(wavelengthNm, temperature) {
  const h = 6.62607015e-34;
  const c = 299792458;
  const k = 1.380649e-23;
  const wavelength = wavelengthNm * 1e-9;
  const exponent = (h * c) / (wavelength * k * temperature);
  if (exponent > 700) return 0;
  return 1 / (Math.pow(wavelength, 5) * (Math.exp(exponent) - 1));
}

function updateSpectrumReadouts() {
  const temperature = Number($("temperatureSlider").value);
  const velocity = Number($("velocitySlider").value);
  const line = getSelectedLine();
  const shifted = wavelengthAtVelocity(line.wavelength, velocity);
  const z = shifted / line.wavelength - 1;
  const spectral = getTemperatureClass(temperature);
  const shiftNm = shifted - line.wavelength;
  const peak = 2.898e6 / temperature;

  $("temperatureOutput").textContent = `${formatNumber(temperature, 0)} K`;
  $("velocityOutput").textContent = `${velocity > 0 ? "+" : ""}${formatNumber(velocity, 0)} km/s`;
  $("spectralClass").textContent = spectral.letter;
  $("spectralClass").style.color = spectral.colour;
  $("temperatureDescription").textContent = spectral.name;
  $("wienPeak").textContent = `Wien peak ≈ ${formatNumber(peak, 0)} nm`;
  $("selectedLineName").textContent = line.id;
  $("restLineValue").textContent = `${line.wavelength.toFixed(3)} nm`;
  $("observedWavelength").textContent = `${shifted.toFixed(3)} nm`;
  $("redshiftValue").textContent = z.toFixed(6);

  if (Math.abs(velocity) < .5) {
    $("directionValue").textContent = "NO RADIAL MOTION";
    $("shiftValue").textContent = "No wavelength shift";
  } else if (velocity > 0) {
    $("directionValue").textContent = "RECEDING / REDSHIFT";
    $("shiftValue").textContent = `+${shiftNm.toFixed(3)} nm · longer wavelength`;
  } else {
    $("directionValue").textContent = "APPROACHING / BLUESHIFT";
    $("shiftValue").textContent = `${shiftNm.toFixed(3)} nm · shorter wavelength`;
  }

  $("blackbodyPeak").textContent = `${formatNumber(peak, 1)} nm`;
  $("blackbodyTemp").textContent = `${formatNumber(temperature, 0)} K`;
}

function drawSpectrum() {
  const size = getCanvasSize($("spectrumCanvas"));
  if (!size) return;
  const { ctx, width, height } = size;
  const temperature = Number($("temperatureSlider").value);
  const velocity = Number($("velocitySlider").value);
  const factor = dopplerFactor(velocity);
  const minWavelength = 360;
  const maxWavelength = 710;
  const margin = { left: 48, right: 15, top: 23, bottom: 36 };
  const plotWidth = width - margin.left - margin.right;
  const plotHeight = height - margin.top - margin.bottom;
  const bottom = margin.top + plotHeight;
  const family = $("lineFamily").value;
  const xFor = (nm) => margin.left + (nm - minWavelength) / (maxWavelength - minWavelength) * plotWidth;
  const maxFlux = Math.max(...Array.from({ length: 200 }, (_, i) =>
    planckAtWavelength(minWavelength + (maxWavelength - minWavelength) * i / 199, temperature)
  ));
  const fluxAt = (observedNm) => planckAtWavelength(observedNm / factor, temperature) / maxFlux;

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#111a31";
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = "rgba(176, 198, 222, .17)";
  ctx.lineWidth = 1;

  for (let nm = 350; nm <= 710; nm += 25) {
    const x = xFor(nm);
    ctx.beginPath(); ctx.moveTo(x, margin.top); ctx.lineTo(x, bottom); ctx.stroke();
    if (nm >= minWavelength && nm <= maxWavelength && nm % 50 === 10) {
      ctx.fillStyle = "#b4c4d8"; ctx.font = "9px monospace"; ctx.textAlign = "center";
      ctx.fillText(String(nm), x, height - 15);
    }
  }

  for (let i = 0; i <= 4; i++) {
    const y = margin.top + plotHeight * i / 4;
    ctx.beginPath(); ctx.moveTo(margin.left, y); ctx.lineTo(width - margin.right, y); ctx.stroke();
  }

  const visibleLines = LINES.filter((line) => family === "all" || line.family === family);
  const shiftedLines = visibleLines.map((line) => ({ ...line, observed: line.wavelength * factor }));

  ctx.beginPath();
  for (let i = 0; i <= 500; i++) {
    const nm = minWavelength + (maxWavelength - minWavelength) * i / 500;
    const continuum = fluxAt(nm);
    let absorption = 0;
    for (const line of shiftedLines) {
      const distance = (nm - line.observed) / .72;
      absorption += .28 * Math.exp(-.5 * distance * distance);
    }
    const flux = Math.max(0, continuum * (1 - Math.min(absorption, .78)));
    const x = xFor(nm);
    const y = bottom - flux * plotHeight * .84;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }

  ctx.strokeStyle = "#57dce0";
  ctx.lineWidth = 2;
  ctx.shadowColor = "rgba(83,231,229,.55)";
  ctx.shadowBlur = 7;
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.lineTo(width - margin.right, bottom);
  ctx.lineTo(margin.left, bottom);
  ctx.closePath();

  const fill = ctx.createLinearGradient(0, margin.top, 0, bottom);
  fill.addColorStop(0, "rgba(83,231,229,.25)");
  fill.addColorStop(1, "rgba(83,231,229,.015)");
  ctx.fillStyle = fill;
  ctx.fill();

  const selected = getSelectedLine();
  for (const line of shiftedLines) {
    if (line.observed < minWavelength || line.observed > maxWavelength) continue;
    const x = xFor(line.observed);
    ctx.beginPath(); ctx.setLineDash([3, 4]); ctx.moveTo(x, margin.top + 15); ctx.lineTo(x, bottom);
    ctx.strokeStyle = line.id === selected.id ? "#ffdf91" : "rgba(240,128,188,.55)";
    ctx.lineWidth = line.id === selected.id ? 1.5 : 1;
    ctx.stroke(); ctx.setLineDash([]);
    if (line.id === selected.id) {
      ctx.fillStyle = "#ffdf91"; ctx.font = "10px monospace"; ctx.textAlign = "center";
      ctx.fillText(line.id, x, margin.top + 10);
    }
  }

  const restX = xFor(selected.wavelength);
  if (restX >= margin.left && restX <= width - margin.right) {
    ctx.beginPath(); ctx.setLineDash([2, 5]); ctx.moveTo(restX, margin.top + 17); ctx.lineTo(restX, bottom);
    ctx.strokeStyle = "rgba(255,211,130,.8)"; ctx.stroke(); ctx.setLineDash([]);
  }

  ctx.fillStyle = "#bdcadd"; ctx.font = "9px monospace"; ctx.textAlign = "left";
  ctx.fillText("MODEL STELLAR SPECTRUM", margin.left, 13);
  ctx.textAlign = "right"; ctx.fillStyle = velocity >= 0 ? "#ffca8e" : "#9bbcff";
  ctx.fillText(velocity >= 0 ? "RECEDING →" : "← APPROACHING", width - margin.right, 13);
}

function drawBlackbody() {
  const size = getCanvasSize($("blackbodyCanvas"));
  if (!size) return;
  const { ctx, width, height } = size;
  const margin = { left: 42, right: 12, top: 15, bottom: 32 };
  const minNm = 250, maxNm = 1100;
  const plotW = width - margin.left - margin.right;
  const plotH = height - margin.top - margin.bottom;
  const bottom = margin.top + plotH;
  const selectedTemp = Number($("temperatureSlider").value);
  const xFor = (nm) => margin.left + (nm - minNm) / (maxNm - minNm) * plotW;

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#111a31"; ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = "rgba(176,198,222,.15)"; ctx.lineWidth = 1;

  for (let nm = 300; nm <= 1100; nm += 100) {
    const x = xFor(nm);
    ctx.beginPath(); ctx.moveTo(x, margin.top); ctx.lineTo(x, bottom); ctx.stroke();
    ctx.fillStyle = "#aebcd0"; ctx.font = "8px monospace"; ctx.textAlign = "center";
    ctx.fillText(String(nm), x, height - 11);
  }

  const curves = [
    { temp: 3500, colour: "#ef9b7f", width: 1.4 },
    { temp: 5800, colour: "#f0cf7c", width: 1.4 },
    { temp: 10000, colour: "#a9c7ff", width: 1.4 },
    { temp: selectedTemp, colour: "#60e0df", width: 2.5 }
  ];

  for (const curve of curves) {
    let max = 0;
    for (let i = 0; i <= 250; i++) {
      const nm = minNm + (maxNm - minNm) * i / 250;
      max = Math.max(max, planckAtWavelength(nm, curve.temp));
    }
    ctx.beginPath();
    for (let i = 0; i <= 250; i++) {
      const nm = minNm + (maxNm - minNm) * i / 250;
      const flux = planckAtWavelength(nm, curve.temp) / max;
      const x = xFor(nm);
      const y = bottom - flux * plotH * .88;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = curve.colour; ctx.lineWidth = curve.width; ctx.stroke();
  }

  const peak = 2.898e6 / selectedTemp;
  if (peak >= minNm && peak <= maxNm) {
    const x = xFor(peak);
    ctx.beginPath(); ctx.setLineDash([3, 4]); ctx.moveTo(x, margin.top); ctx.lineTo(x, bottom);
    ctx.strokeStyle = "#fff0b0"; ctx.stroke(); ctx.setLineDash([]);
  }

  ctx.fillStyle = "#b8c7d8"; ctx.font = "8px monospace"; ctx.textAlign = "left";
  ctx.fillText("RELATIVE SPECTRAL RADIANCE", 7, 10);
}

function drawAtomDiagram() {
  const size = getCanvasSize($("atomCanvas"));
  if (!size) return;
  const { ctx, width, height } = size;
  const line = getSelectedLine();
  const balmer = line.family === "hydrogen";
  const levels = [1, 2, 3, 4, 5, 6];
  const baseY = height - 35, topY = 24, left = 62, right = width - 18;

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#111a31"; ctx.fillRect(0, 0, width, height);

  if (!balmer) {
    ctx.fillStyle = "#e4c5df"; ctx.font = "13px Georgia"; ctx.textAlign = "center";
    ctx.fillText(`${line.id} is not a hydrogen Balmer line.`, width / 2, height / 2 - 5);
    ctx.fillStyle = "#b9c6d8"; ctx.font = "9px monospace";
    ctx.fillText("Choose H-alpha, H-beta, H-gamma or H-delta to view a Balmer transition.", width / 2, height / 2 + 17);
    return;
  }

  const yFor = (n) => baseY - (1 - 1 / (n * n)) * (baseY - topY);
  ctx.strokeStyle = "rgba(179,197,222,.2)"; ctx.lineWidth = 1;

  for (const n of levels) {
    const y = yFor(n);
    ctx.beginPath(); ctx.moveTo(left, y); ctx.lineTo(right, y);
    ctx.strokeStyle = n === 2 ? "#e8a2cb" : "#7195c5";
    ctx.lineWidth = n === 2 ? 2.5 : 1.2; ctx.stroke();
    ctx.fillStyle = "#b8c8da"; ctx.font = "10px monospace"; ctx.textAlign = "right";
    ctx.fillText(`n = ${n}`, left - 10, y + 4);
  }

  const xPositions = [width * .35, width * .53, width * .72, width * .86];
  const balmerLines = LINES.filter((item) => item.family === "hydrogen").sort((a, b) => a.upper - b.upper);
  const colours = ["#f3c983", "#a8c4fb", "#cbabe7", "#e5a1cb"];

  balmerLines.forEach((item, index) => {
    const x = xPositions[index];
    const selected = item.id === line.id;
    const endY = yFor(2), startY = yFor(item.upper);
    ctx.beginPath(); ctx.moveTo(x, startY); ctx.lineTo(x, endY - 6);
    ctx.strokeStyle = selected ? "#fff0a8" : colours[index];
    ctx.lineWidth = selected ? 3 : 1.5; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 5, endY - 13); ctx.lineTo(x, endY - 5); ctx.lineTo(x + 5, endY - 13); ctx.stroke();
    ctx.fillStyle = selected ? "#fff0a8" : colours[index];
    ctx.font = selected ? "10px monospace" : "8px monospace"; ctx.textAlign = "center";
    ctx.fillText(item.id, x, endY + 17);
  });

  ctx.fillStyle = "#c1cde0"; ctx.font = "9px monospace"; ctx.textAlign = "left";
  ctx.fillText("ENERGY", 8, 14);
  ctx.fillText(`SELECTED: ${line.id} · ${line.upper} → 2`, 8, height - 8);
}

/* DOPPLER WAVEFRONTS */

function getWaveBeta() {
  return Number($("waveVelocitySlider").value);
}

function updateWaveReadouts() {
  const beta = getWaveBeta();
  const factor = Math.sqrt((1 + beta) / (1 - beta));
  $("waveVelocityLabel").textContent = `${beta > 0 ? "+" : ""}${beta.toFixed(3)} c`;
  $("waveVelocityOutput").textContent = `${beta > 0 ? "+" : ""}${beta.toFixed(3)} c`;
  $("waveRatioOutput").textContent = factor.toFixed(3);

  if (Math.abs(beta) < .0001) {
    $("waveDirection").textContent = "SOURCE AT REST";
    $("waveShiftOutput").textContent = "No shift";
  } else if (beta > 0) {
    $("waveDirection").textContent = "SOURCE RECEDING";
    $("waveShiftOutput").textContent = "Longer λ";
  } else {
    $("waveDirection").textContent = "SOURCE APPROACHING";
    $("waveShiftOutput").textContent = "Shorter λ";
  }
}

function drawPhotoDisc(ctx, image, x, y, radius, colour = "#f4cc95") {
  if (!image?.complete || !image.naturalWidth) return;

  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.clip();

  const side = Math.min(image.naturalWidth, image.naturalHeight);
  const sx = (image.naturalWidth - side) / 2;
  const sy = (image.naturalHeight - side) / 2;

  ctx.drawImage(image, sx, sy, side, side, x - radius, y - radius, radius * 2, radius * 2);
  ctx.restore();

  ctx.beginPath();
  ctx.arc(x, y, radius + 2, 0, Math.PI * 2);
  ctx.strokeStyle = colour;
  ctx.lineWidth = 1;
  ctx.stroke();
}

function drawWaveStar(ctx, x, y) {
  drawPhotoDisc(ctx, photoTextures.realStar, x, y, 17, "#e99c73");
}

function drawWavefronts() {
  const size = getCanvasSize($("waveCanvas"));
  if (!size) return;
  const { ctx, width, height } = size;
  const beta = getWaveBeta();
  const observerX = width * .12;
  const centreY = height * .53;
  const startX = width * .53;
  const visualC = 95;
  const sourceSpeed = beta * visualC;
  const emissionPeriod = .58;
  const elapsed = waveElapsed;
  const lastEmission = Math.floor(elapsed / emissionPeriod) * emissionPeriod;
  const currentSourceX = startX + sourceSpeed * elapsed;

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#101a31"; ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = "rgba(156,181,214,.13)"; ctx.lineWidth = 1;

  for (let x = 0; x < width; x += 28) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
  }
  for (let y = 0; y < height; y += 28) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
  }

  ctx.strokeStyle = "#f2c6d9"; ctx.setLineDash([4, 4]);
  ctx.beginPath(); ctx.moveTo(observerX, 25); ctx.lineTo(observerX, height - 30); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "#f0c4d9"; ctx.font = "9px monospace"; ctx.textAlign = "center";
  ctx.fillText("OBSERVER", observerX, height - 12);

  for (let n = 0; n < 8; n++) {
    const emissionTime = lastEmission - n * emissionPeriod;
    const age = elapsed - emissionTime;
    if (age < 0 || age > 2.85) continue;
    const emissionX = startX + sourceSpeed * emissionTime;
    const radius = visualC * age;
    ctx.beginPath(); ctx.arc(emissionX, centreY, radius, 0, Math.PI * 2);
    ctx.strokeStyle = n === 0 ? "rgba(250,199,225,.8)" : "rgba(112,207,225,.36)";
    ctx.lineWidth = n === 0 ? 1.7 : 1; ctx.stroke();
  }

  ctx.beginPath(); ctx.moveTo(observerX, centreY); ctx.lineTo(currentSourceX, centreY);
  ctx.strokeStyle = "rgba(240,209,161,.65)"; ctx.setLineDash([3, 5]); ctx.stroke(); ctx.setLineDash([]);
  drawWaveStar(ctx, currentSourceX, centreY);
  ctx.fillStyle = "#d5e3f1"; ctx.font = "9px monospace"; ctx.textAlign = "left";
  ctx.fillText("SUCCESSIVE EMISSIONS", 12, 17);
  ctx.fillStyle = "#f0cae1"; ctx.textAlign = "center";
  ctx.fillText("SOURCE", currentSourceX, centreY + 30);
}

function waveAnimationStep(timestamp) {
  if (!waveRunning) return;
  if (!previousWaveTime) previousWaveTime = timestamp;
  const dt = Math.min((timestamp - previousWaveTime) / 1000, .05);
  previousWaveTime = timestamp;
  waveElapsed += dt;
  if (waveElapsed > 5.8) waveElapsed = 0;
  drawWavefronts();
  waveAnimationFrame = requestAnimationFrame(waveAnimationStep);
}

function toggleWaveAnimation() {
  waveRunning = !waveRunning;
  $("waveRunButton").textContent = waveRunning ? "Ⅱ Pause waves" : "▶ Play waves";
  if (waveRunning) {
    previousWaveTime = 0;
    waveAnimationFrame = requestAnimationFrame(waveAnimationStep);
  } else if (waveAnimationFrame) {
    cancelAnimationFrame(waveAnimationFrame);
    waveAnimationFrame = null;
  }
}

function resetWave() {
  waveRunning = false;
  if (waveAnimationFrame) cancelAnimationFrame(waveAnimationFrame);
  waveAnimationFrame = null;
  previousWaveTime = 0;
  waveElapsed = 2.6;
  $("waveRunButton").textContent = "▶ Play waves";
  $("waveVelocitySlider").value = 0;
  updateWaveReadouts();
  drawWavefronts();
}

/* H-R DIAGRAM */

function starPosition(star, width, height) {
  const margin = { left: 58, right: 20, top: 25, bottom: 45 };
  const minLogT = Math.log10(2200);
  const maxLogT = Math.log10(35000);
  const minLogL = -4;
  const maxLogL = 6.2;
  const plotWidth = width - margin.left - margin.right;
  const plotHeight = height - margin.top - margin.bottom;
  return {
    x: margin.left + ((maxLogT - Math.log10(star.temp)) / (maxLogT - minLogT)) * plotWidth,
    y: margin.top + ((maxLogL - Math.log10(star.lum)) / (maxLogL - minLogL)) * plotHeight
  };
}

function drawHRDiagram() {
  const size = getCanvasSize($("hrCanvas"));
  if (!size) return;
  const { ctx, width, height } = size;
  const margin = { left: 58, right: 20, top: 25, bottom: 45 };
  const plotWidth = width - margin.left - margin.right;
  const plotHeight = height - margin.top - margin.bottom;
  const bottom = margin.top + plotHeight;
  const minLogT = Math.log10(2200);
  const maxLogT = Math.log10(35000);
  const minLogL = -4;
  const maxLogL = 6.2;
  const xForTemp = (temp) => margin.left + ((maxLogT - Math.log10(temp)) / (maxLogT - minLogT)) * plotWidth;
  const yForLum = (lum) => margin.top + ((maxLogL - Math.log10(lum)) / (maxLogL - minLogL)) * plotHeight;

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#111a31"; ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = "rgba(180,198,221,.18)"; ctx.lineWidth = 1; ctx.font = "8px monospace";

  for (let temp = 3000; temp <= 30000; temp += 3000) {
    const x = xForTemp(temp);
    ctx.beginPath(); ctx.moveTo(x, margin.top); ctx.lineTo(x, bottom); ctx.stroke();
    ctx.fillStyle = "#b6c3d5"; ctx.textAlign = "center";
    ctx.fillText(`${Math.round(temp / 1000)}k`, x, height - 27);
  }

  for (let exponent = -4; exponent <= 6; exponent += 2) {
    const y = yForLum(Math.pow(10, exponent));
    ctx.beginPath(); ctx.moveTo(margin.left, y); ctx.lineTo(width - margin.right, y); ctx.stroke();
    ctx.fillStyle = "#b6c3d5"; ctx.textAlign = "right";
    ctx.fillText(`10${exponent < 0 ? "⁻" + Math.abs(exponent) : exponent}`, margin.left - 8, y + 3);
  }

  if ($("radiusGuides").checked) {
    for (const radius of [.01, .1, 1, 10, 100]) {
      ctx.beginPath();
      for (let i = 0; i <= 100; i++) {
        const logT = maxLogT - (maxLogT - minLogT) * i / 100;
        const temp = Math.pow(10, logT);
        const lum = radius * radius * Math.pow(temp / SOLAR_TEMPERATURE, 4);
        const x = xForTemp(temp), y = yForLum(lum);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = "rgba(213,198,244,.27)";
      ctx.setLineDash([3, 4]); ctx.lineWidth = 1; ctx.stroke(); ctx.setLineDash([]);
    }
  }

  ctx.fillStyle = "#c1cddd"; ctx.font = "8px monospace"; ctx.textAlign = "left";
  ctx.fillText("LUMINOSITY / L☉", 7, 12);
  ctx.textAlign = "center"; ctx.fillText("EFFECTIVE TEMPERATURE (K) · HOT ←", width / 2, height - 7);
  ctx.fillStyle = "rgba(255,202,104,.12)"; ctx.textAlign = "left";
  ctx.fillText("GIANTS", margin.left + plotWidth * .59, margin.top + 20);
  ctx.fillStyle = "rgba(83,231,229,.1)";
  ctx.fillText("MAIN SEQUENCE", margin.left + plotWidth * .28, margin.top + plotHeight * .55);
  ctx.fillStyle = "rgba(220,229,245,.1)";
  ctx.fillText("WHITE DWARFS", margin.left + 10, margin.top + plotHeight * .85);

  for (const star of HR_STARS) {
    const point = starPosition(star, width, height);
    const classLetter = getTemperatureClass(star.temp).letter;
    const colour = star.category === "white" ? "#e6e9fa" :
      star.category === "giant" ? (classLetter === "K" || classLetter === "M" ? "#ff9b83" : "#ffca68") :
      STAR_COLOURS[classLetter];
    const selected = selectedHRStar && star.name === selectedHRStar.name;

    drawPhotoDisc(ctx, photoTextures.realStar, point.x, point.y, selected ? 8 : 5.5, colour);

    if (selected) {
      ctx.beginPath(); ctx.arc(point.x, point.y, 10, 0, Math.PI * 2);
      ctx.strokeStyle = "#fff0a8"; ctx.lineWidth = 1; ctx.stroke();
    }

    ctx.fillStyle = selected ? "#fff0a8" : "#bdc8d8";
    ctx.font = selected ? "9px monospace" : "7px monospace";
    ctx.textAlign = point.x > width * .72 ? "right" : "left";
    ctx.fillText(star.name, point.x + (point.x > width * .72 ? -8 : 8), point.y - 7);
  }

  ctx.strokeStyle = "#8396ae";
  ctx.strokeRect(margin.left, margin.top, plotWidth, plotHeight);
}

function updateHRInspector(star) {
  if (!star) return;
  selectedHRStar = star;
  const classLetter = getTemperatureClass(star.temp).letter;

  $("hrStarName").textContent = star.name;
  $("hrStarClass").textContent = `${star.spectral} · ${star.region.toUpperCase()}`;
  $("hrStarTemp").textContent = `${formatNumber(star.temp, 0)} K`;
  $("hrStarLum").textContent = `${formatNumber(star.lum, 4)} L☉`;
  $("hrStarType").textContent = star.type;
  $("hrStarRegion").textContent = star.region;
  $("hrStarDescription").textContent = star.description;

  drawHRDiagram();
}

function handleHRClick(event) {
  const canvas = $("hrCanvas");
  const rect = canvas.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  const size = getCanvasSize(canvas);
  if (!size) return;

  let nearest = null;
  let distance = Infinity;
  for (const star of HR_STARS) {
    const point = starPosition(star, size.width, size.height);
    const d = Math.hypot(point.x - x, point.y - y);
    if (d < distance) { distance = d; nearest = star; }
  }
  if (nearest && distance < 27) updateHRInspector(nearest);
}

function updateClassInfo(letter) {
  const info = CLASS_INFO[letter];
  if (!info) return;
  document.querySelectorAll(".class-button").forEach((button) => {
    button.classList.toggle("selected", button.dataset.class === letter);
  });
  $("classInfo").innerHTML = `<strong>${info.name} · ${info.range}</strong><span>${info.description}</span>`;
}

/* BINARY ORBIT */

function getBinaryParameters() {
  return {
    m1: Number($("mass1Slider").value),
    m2: Number($("mass2Slider").value),
    a: Number($("separationSlider").value),
    e: Number($("eccentricitySlider").value),
    inclination: Number($("inclinationSlider").value) * Math.PI / 180,
    meanAnomaly: Number($("phaseSlider").value) * Math.PI / 180
  };
}

function solveKepler(meanAnomaly, eccentricity) {
  let E = eccentricity < .8 ? meanAnomaly : Math.PI;
  for (let i = 0; i < 12; i++) {
    const f = E - eccentricity * Math.sin(E) - meanAnomaly;
    const derivative = 1 - eccentricity * Math.cos(E);
    const change = f / derivative;
    E -= change;
    if (Math.abs(change) < 1e-10) break;
  }
  return E;
}

function binaryStateAtMeanAnomaly(params, meanAnomaly) {
  const { m1, m2, a, e, inclination } = params;
  const totalMass = m1 + m2;
  const period = Math.sqrt(Math.pow(a, 3) / totalMass);
  const meanMotion = 2 * Math.PI / period;
  const E = solveKepler(meanAnomaly, e);
  const denominator = 1 - e * Math.cos(E);
  const root = Math.sqrt(1 - e * e);
  const relativeX = a * (Math.cos(E) - e);
  const relativeY = a * root * Math.sin(E);
  const relativeVx = -a * Math.sin(E) * meanMotion / denominator;
  const relativeVy = a * root * Math.cos(E) * meanMotion / denominator;
  const fraction1 = -m2 / totalMass;
  const fraction2 = m1 / totalMass;
  const x1 = fraction1 * relativeX, y1 = fraction1 * relativeY;
  const x2 = fraction2 * relativeX, y2 = fraction2 * relativeY;
  const vx1 = fraction1 * relativeVx, vy1 = fraction1 * relativeVy;
  const vx2 = fraction2 * relativeVx, vy2 = fraction2 * relativeVy;
  return {
    period, E, x1, y1, x2, y2, vx1, vy1, vx2, vy2,
    rv1: vy1 * Math.sin(inclination) * AU_TO_KMS,
    rv2: vy2 * Math.sin(inclination) * AU_TO_KMS,
    relativeX, relativeY
  };
}

function currentBinaryState() {
  const params = getBinaryParameters();
  return { params, state: binaryStateAtMeanAnomaly(params, params.meanAnomaly) };
}

function drawBinaryStar(ctx, x, y, radius, colour, photo) {
  ctx.save();
  ctx.shadowColor = colour;
  ctx.shadowBlur = 11;
  drawPhotoDisc(ctx, photo, x, y, radius, colour);
  ctx.restore();
}

function drawVelocityCurves(ctx, left, right, top, bottom, params, currentState) {
  const plotWidth = right - left;
  const plotHeight = bottom - top;
  let maxVelocity = 1;

  for (let i = 0; i <= 100; i++) {
    const M = i / 100 * Math.PI * 2;
    const state = binaryStateAtMeanAnomaly(params, M);
    maxVelocity = Math.max(maxVelocity, Math.abs(state.rv1), Math.abs(state.rv2));
  }

  maxVelocity *= 1.25;
  const xFor = (M) => left + M / (2 * Math.PI) * plotWidth;
  const yFor = (velocity) => bottom - ((velocity + maxVelocity) / (2 * maxVelocity)) * plotHeight;
  ctx.strokeStyle = "rgba(180,198,221,.18)"; ctx.lineWidth = 1;

  for (let i = 0; i <= 4; i++) {
    const y = top + plotHeight * i / 4;
    ctx.beginPath(); ctx.moveTo(left, y); ctx.lineTo(right, y); ctx.stroke();
  }
  for (let i = 0; i <= 4; i++) {
    const x = left + plotWidth * i / 4;
    ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x, bottom); ctx.stroke();
  }

  ctx.beginPath(); ctx.moveTo(left, yFor(0)); ctx.lineTo(right, yFor(0));
  ctx.strokeStyle = "#a5b2c4"; ctx.stroke();

  for (const curve of [{ key: "rv1", colour: "#56d9df" }, { key: "rv2", colour: "#f08cba" }]) {
    ctx.beginPath();
    for (let i = 0; i <= 180; i++) {
      const M = i / 180 * Math.PI * 2;
      const state = binaryStateAtMeanAnomaly(params, M);
      const x = xFor(M), y = yFor(state[curve.key]);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = curve.colour; ctx.lineWidth = 2; ctx.stroke();
  }

  const phaseX = xFor(params.meanAnomaly);
  ctx.beginPath(); ctx.setLineDash([3, 4]); ctx.moveTo(phaseX, top); ctx.lineTo(phaseX, bottom);
  ctx.strokeStyle = "#ffe39d"; ctx.stroke(); ctx.setLineDash([]);
  ctx.beginPath(); ctx.arc(phaseX, yFor(currentState.rv1), 4, 0, Math.PI * 2); ctx.fillStyle = "#56d9df"; ctx.fill();
  ctx.beginPath(); ctx.arc(phaseX, yFor(currentState.rv2), 4, 0, Math.PI * 2); ctx.fillStyle = "#f08cba"; ctx.fill();
  ctx.fillStyle = "#b8c7d8"; ctx.font = "8px monospace"; ctx.textAlign = "center";
  ["0°", "90°", "180°", "270°", "360°"].forEach((label, i) => {
    ctx.fillText(label, left + plotWidth * i / 4, bottom + 14);
  });
}

function drawBinary() {
  const size = getCanvasSize($("binaryCanvas"));
  if (!size) return;
  const { ctx, width, height } = size;
  const params = getBinaryParameters();
  const state = binaryStateAtMeanAnomaly(params, params.meanAnomaly);
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#111a31"; ctx.fillRect(0, 0, width, height);

  for (let x = 0; x < width; x += 26) {
    ctx.strokeStyle = "rgba(174,194,222,.1)";
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
  }
  for (let y = 0; y < height; y += 26) {
    ctx.strokeStyle = "rgba(174,194,222,.1)";
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
  }

  const split = width * .51;
  const orbitCentreX = width * .255;
  const orbitCentreY = height * .51;
  const orbitScale = Math.min(width * .205, height * .36) / Math.max(params.a * 1.08, .08);
  const factor1 = params.m2 / (params.m1 + params.m2);
  const factor2 = params.m1 / (params.m1 + params.m2);
  const orbitRoot = Math.sqrt(1 - params.e * params.e);

  ctx.strokeStyle = "rgba(255,255,255,.18)";
  ctx.beginPath(); ctx.moveTo(split, 12); ctx.lineTo(split, height - 12); ctx.stroke();

  ctx.beginPath();
  for (let i = 0; i <= 180; i++) {
    const E = i / 180 * 2 * Math.PI;
    const rx = params.a * (Math.cos(E) - params.e);
    const ry = params.a * orbitRoot * Math.sin(E);
    const x1 = orbitCentreX - factor1 * rx * orbitScale;
    const y1 = orbitCentreY - factor1 * ry * orbitScale;
    if (i === 0) ctx.moveTo(x1, y1); else ctx.lineTo(x1, y1);
  }
  ctx.strokeStyle = "rgba(83,217,223,.55)"; ctx.setLineDash([4, 5]); ctx.stroke(); ctx.setLineDash([]);

  ctx.beginPath();
  for (let i = 0; i <= 180; i++) {
    const E = i / 180 * 2 * Math.PI;
    const rx = params.a * (Math.cos(E) - params.e);
    const ry = params.a * orbitRoot * Math.sin(E);
    const x2 = orbitCentreX + factor2 * rx * orbitScale;
    const y2 = orbitCentreY + factor2 * ry * orbitScale;
    if (i === 0) ctx.moveTo(x2, y2); else ctx.lineTo(x2, y2);
  }
  ctx.strokeStyle = "rgba(240,140,186,.6)"; ctx.setLineDash([4, 5]); ctx.stroke(); ctx.setLineDash([]);

  const x1 = orbitCentreX + state.x1 * orbitScale;
  const y1 = orbitCentreY + state.y1 * orbitScale;
  const x2 = orbitCentreX + state.x2 * orbitScale;
  const y2 = orbitCentreY + state.y2 * orbitScale;

  ctx.strokeStyle = "#8293aa";
  ctx.beginPath();
  ctx.moveTo(orbitCentreX - 7, orbitCentreY); ctx.lineTo(orbitCentreX + 7, orbitCentreY);
  ctx.moveTo(orbitCentreX, orbitCentreY - 7); ctx.lineTo(orbitCentreX, orbitCentreY + 7);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(orbitCentreX, orbitCentreY); ctx.lineTo(x1, y1);
  ctx.moveTo(orbitCentreX, orbitCentreY); ctx.lineTo(x2, y2);
  ctx.strokeStyle = "rgba(255,255,255,.22)"; ctx.stroke();

  const radius1 = 6 + Math.min(params.m1, 5) * 1.2;
  const radius2 = 6 + Math.min(params.m2, 5) * 1.2;

  drawBinaryStar(ctx, x1, y1, radius1, "#56d9df", photoTextures.realStar);
  drawBinaryStar(ctx, x2, y2, radius2, "#f08cba", photoTextures.realStar);

  ctx.fillStyle = "#c8d5e6"; ctx.font = "9px monospace"; ctx.textAlign = "left";
  ctx.fillText(`STAR 1 · ${params.m1.toFixed(2)} M☉`, 12, 17);
  ctx.fillStyle = "#f1a0c6"; ctx.fillText(`STAR 2 · ${params.m2.toFixed(2)} M☉`, 12, 32);
  ctx.fillStyle = "#aebdd0"; ctx.fillText("BARYCENTRE", orbitCentreX + 9, orbitCentreY - 11);
  ctx.fillText(`e = ${params.e.toFixed(2)}`, 12, height - 12);
  ctx.fillStyle = "#9dacc1"; ctx.font = "7px monospace"; ctx.textAlign = "left";
  ctx.fillText("OBSERVATION TEXTURES · MODEL ORBIT", 12, height - 25);

  const plotLeft = split + 27;
  const plotRight = width - 14;
  const plotTop = 46;
  const plotBottom = height - 40;
  ctx.fillStyle = "#d5e0ee"; ctx.font = "9px monospace";
  ctx.fillText("RADIAL VELOCITY", plotLeft, 17);
  ctx.fillStyle = "#56d9df"; ctx.font = "8px monospace";
  ctx.fillText(`v₁ ${state.rv1.toFixed(1)} km/s`, plotLeft, 30);
  ctx.fillStyle = "#f08cba";
  ctx.fillText(`v₂ ${state.rv2.toFixed(1)} km/s`, plotLeft + 105, 30);
  drawVelocityCurves(ctx, plotLeft, plotRight, plotTop, plotBottom, params, state);

  const period = state.period;
  $("periodValue").textContent = period < .01 ? `${(period * 365.25).toFixed(2)} days` : `${period.toFixed(3)} years`;
  $("star1Velocity").textContent = `${state.rv1 >= 0 ? "+" : ""}${state.rv1.toFixed(2)} km/s`;
  $("star2Velocity").textContent = `${state.rv2 >= 0 ? "+" : ""}${state.rv2.toFixed(2)} km/s`;
  $("separationValue").textContent = `${params.a.toFixed(3)} AU`;
  $("mass1Output").textContent = `${params.m1.toFixed(2)} M☉`;
  $("mass2Output").textContent = `${params.m2.toFixed(2)} M☉`;
  $("separationOutput").textContent = `${params.a.toFixed(3)} AU`;
  $("eccentricityOutput").textContent = params.e.toFixed(2);
  $("inclinationOutput").textContent = `${Math.round(params.inclination * 180 / Math.PI)}°`;
  $("phaseOutput").textContent = `${Math.round(params.meanAnomaly * 180 / Math.PI)}°`;
  drawEclipse();
}

function stopBinaryAnimation() {
  binaryRunning = false;
  if (binaryAnimationFrame) cancelAnimationFrame(binaryAnimationFrame);
  binaryAnimationFrame = null;
  previousBinaryTime = 0;
  $("animateBinary").textContent = "▶ Run orbit";
}

function binaryAnimationStep(timestamp) {
  if (!binaryRunning) return;
  if (!previousBinaryTime) previousBinaryTime = timestamp;
  const dt = Math.min((timestamp - previousBinaryTime) / 1000, .05);
  previousBinaryTime = timestamp;
  const params = getBinaryParameters();
  const period = Math.sqrt(Math.pow(params.a, 3) / (params.m1 + params.m2));
  const meanMotion = 2 * Math.PI / period;
  const visualTime = dt * period / 30;
  const nextM = (params.meanAnomaly + meanMotion * visualTime) % (2 * Math.PI);
  $("phaseSlider").value = nextM * 180 / Math.PI;
  drawBinary();
  binaryAnimationFrame = requestAnimationFrame(binaryAnimationStep);
}

function toggleBinaryAnimation() {
  binaryRunning = !binaryRunning;
  $("phaseSlider").step = "any";
  $("animateBinary").textContent = binaryRunning ? "Ⅱ Pause orbit" : "▶ Run orbit";
  if (binaryRunning) {
    previousBinaryTime = 0;
    binaryAnimationFrame = requestAnimationFrame(binaryAnimationStep);
  } else {
    stopBinaryAnimation();
  }
}

function resetBinary() {
  stopBinaryAnimation();
  $("mass1Slider").value = 1;
  $("mass2Slider").value = .8;
  $("separationSlider").value = .5;
  $("eccentricitySlider").value = 0;
  $("inclinationSlider").value = 90;
  $("phaseSlider").value = 0;
  drawBinary();
}

function loadEclipsePreset() {
  stopBinaryAnimation();
  $("mass1Slider").value = 1;
  $("mass2Slider").value = .8;
  $("separationSlider").value = .012;
  $("eccentricitySlider").value = 0;
  $("inclinationSlider").value = 89;
  $("phaseSlider").value = 90;
  drawBinary();
}

/* ECLIPSING BINARY */

function circleOverlapArea(r1, r2, distance) {
  if (distance >= r1 + r2) return 0;
  if (distance <= Math.abs(r1 - r2)) return Math.PI * Math.min(r1, r2) ** 2;
  const alpha = Math.acos((distance * distance + r1 * r1 - r2 * r2) / (2 * distance * r1));
  const beta = Math.acos((distance * distance + r2 * r2 - r1 * r1) / (2 * distance * r2));
  return r1 * r1 * alpha + r2 * r2 * beta -
    .5 * Math.sqrt((-distance + r1 + r2) * (distance + r1 - r2) * (distance - r1 + r2) * (distance + r1 + r2));
}

function estimateMainSequenceRadius(mass) {
  return Math.pow(mass, .8);
}

function estimateMainSequenceLuminosity(mass) {
  return Math.pow(mass, 3.5);
}

function eclipseAtMeanAnomaly(params, meanAnomaly) {
  const state = binaryStateAtMeanAnomaly(params, meanAnomaly);
  const r1 = estimateMainSequenceRadius(params.m1);
  const r2 = estimateMainSequenceRadius(params.m2);
  const luminosity1 = estimateMainSequenceLuminosity(params.m1);
  const luminosity2 = estimateMainSequenceLuminosity(params.m2);
  const projectedX = state.relativeX * AU_TO_SOLAR_RADII;
  const projectedY = state.relativeY * Math.cos(params.inclination) * AU_TO_SOLAR_RADII;
  const projectedDistance = Math.hypot(projectedX, projectedY);
  const lineOfSightDifference = state.relativeY * Math.sin(params.inclination);
  const overlap = circleOverlapArea(r1, r2, projectedDistance);
  let blockedFlux = 0;

  if (overlap > 0) {
    if (lineOfSightDifference > 0) {
      blockedFlux = luminosity1 * overlap / (Math.PI * r1 * r1);
    } else {
      blockedFlux = luminosity2 * overlap / (Math.PI * r2 * r2);
    }
  }

  const totalLuminosity = luminosity1 + luminosity2;
  const relativeFlux = Math.max(0, (totalLuminosity - blockedFlux) / totalLuminosity);
  return { flux: relativeFlux, projectedDistance, r1, r2, luminosity1, luminosity2, state, lineOfSightDifference };
}

function drawEclipse() {
  const size = getCanvasSize($("eclipseCanvas"));
  if (!size) return;
  const { ctx, width, height } = size;
  const params = getBinaryParameters();
  const state = binaryStateAtMeanAnomaly(params, params.meanAnomaly);
  const current = eclipseAtMeanAnomaly(params, params.meanAnomaly);
  const samples = [];
  let minimum = 1;

  for (let i = 0; i <= 360; i++) {
    const M = i / 360 * 2 * Math.PI;
    const value = eclipseAtMeanAnomaly(params, M).flux;
    samples.push({ M, flux: value });
    minimum = Math.min(minimum, value);
  }

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#111a31"; ctx.fillRect(0, 0, width, height);
  const split = width * .42;
  const geometryWidth = split - 10;
  const geometryX = split * .5;
  const geometryY = height * .5;
  const totalSeparation = params.a * AU_TO_SOLAR_RADII;
  const scale = Math.min(geometryWidth * .36, height * .31) / Math.max(totalSeparation * 1.1, 2.5);

  ctx.strokeStyle = "rgba(180,198,221,.16)"; ctx.setLineDash([4, 4]);
  ctx.beginPath(); ctx.moveTo(split, 10); ctx.lineTo(split, height - 10); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = "#d3dfed"; ctx.font = "9px monospace"; ctx.textAlign = "center";
  ctx.fillText("PROJECTED ORBIT", geometryX, 17);
  ctx.beginPath();
  ctx.ellipse(geometryX, geometryY, totalSeparation * scale, Math.max(8, totalSeparation * scale * Math.cos(params.inclination)), 0, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(177,168,224,.55)"; ctx.setLineDash([3, 4]); ctx.stroke(); ctx.setLineDash([]);

  const x1 = geometryX - (params.m2 / (params.m1 + params.m2)) * state.relativeX * AU_TO_SOLAR_RADII * scale;
  const y1 = geometryY - (params.m2 / (params.m1 + params.m2)) * state.relativeY * Math.cos(params.inclination) * AU_TO_SOLAR_RADII * scale;
  const x2 = geometryX + (params.m1 / (params.m1 + params.m2)) * state.relativeX * AU_TO_SOLAR_RADII * scale;
  const y2 = geometryY + (params.m1 / (params.m1 + params.m2)) * state.relativeY * Math.cos(params.inclination) * AU_TO_SOLAR_RADII * scale;
  const visualR1 = Math.max(3, current.r1 * scale);
  const visualR2 = Math.max(3, current.r2 * scale);

  ctx.beginPath(); ctx.arc(geometryX, geometryY, 3, 0, Math.PI * 2); ctx.fillStyle = "#fff0a8"; ctx.fill();
  const star1 = { x: x1, y: y1, r: visualR1, colour: "#5bdae0", name: "1", z: -state.relativeY };
  const star2 = { x: x2, y: y2, r: visualR2, colour: "#ef8fbe", name: "2", z: state.relativeY };

  for (const star of [star1, star2].sort((a, b) => a.z - b.z)) {
  drawPhotoDisc(ctx, photoTextures.realStar, star.x, star.y, star.r, star.colour);
  ctx.fillStyle = "#111a31";
  ctx.font = "9px monospace";
  ctx.textAlign = "center";
  ctx.fillText(star.name, star.x, star.y + 3);
  }

  ctx.fillStyle = "#aebbd0"; ctx.textAlign = "center"; ctx.font = "8px monospace";
  ctx.fillText(`i = ${Math.round(params.inclination * 180 / Math.PI)}°`, geometryX, height - 12);

  const left = split + 35, right = width - 15, top = 42, bottom = height - 42;
  const plotWidth = right - left, plotHeight = bottom - top;
  const minFlux = Math.max(.5, minimum - .04), maxFlux = 1.015;
  const xFor = (M) => left + M / (2 * Math.PI) * plotWidth;
  const yFor = (flux) => bottom - (flux - minFlux) / (maxFlux - minFlux) * plotHeight;

  ctx.fillStyle = "#d5e0ee"; ctx.textAlign = "left"; ctx.font = "9px monospace";
  ctx.fillText("RELATIVE LIGHT CURVE", left, 17);
  ctx.strokeStyle = "rgba(180,198,221,.17)";
  for (let i = 0; i <= 4; i++) {
    const y = top + plotHeight * i / 4;
    ctx.beginPath(); ctx.moveTo(left, y); ctx.lineTo(right, y); ctx.stroke();
  }

  ctx.beginPath();
  samples.forEach((sample, index) => {
    const x = xFor(sample.M), y = yFor(sample.flux);
    if (index === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.strokeStyle = "#f09ac7"; ctx.lineWidth = 2; ctx.stroke();

  const phaseX = xFor(params.meanAnomaly);
  ctx.beginPath(); ctx.setLineDash([3, 4]); ctx.moveTo(phaseX, top); ctx.lineTo(phaseX, bottom);
  ctx.strokeStyle = "#ffdf91"; ctx.stroke(); ctx.setLineDash([]);
  ctx.beginPath(); ctx.arc(phaseX, yFor(current.flux), 4, 0, Math.PI * 2);
  ctx.fillStyle = "#fff0a8"; ctx.fill();

  ctx.fillStyle = "#aebdd0"; ctx.font = "8px monospace"; ctx.textAlign = "center";
  ["0°", "90°", "180°", "270°", "360°"].forEach((label, i) => {
    ctx.fillText(label, left + plotWidth * i / 4, bottom + 14);
  });

  const depth = (1 - minimum) * 100;
  $("eclipseMinimum").textContent = minimum.toFixed(4);
  $("eclipseDepth").textContent = `${depth.toFixed(2)}%`;
  $("eclipseStatus").textContent = minimum < .9999 ? "Eclipses occur" : "No eclipse at this setting";
}

/* REDSHIFT MEASUREMENTS */

function calculateMeasurement() {
  const rest = Number($("restWavelength").value);
  const observed = Number($("measuredWavelength").value);
  if (!Number.isFinite(rest) || !Number.isFinite(observed) || rest <= 0 || observed <= 0) {
    $("calculationResult").innerHTML = `<small>INVALID MEASUREMENT</small><strong>Check the wavelengths</strong><span>Both values must be positive finite numbers.</span>`;
    return;
  }

  const ratio = observed / rest;
  const ratioSquared = ratio * ratio;
  const beta = (ratioSquared - 1) / (ratioSquared + 1);
  const velocity = beta * C;
  const z = ratio - 1;
  let direction = "NO RADIAL SHIFT";
  if (velocity > .001) direction = "RECEDING / REDSHIFT";
  if (velocity < -.001) direction = "APPROACHING / BLUESHIFT";

  $("calculationResult").innerHTML = `
    <small>INFERRED RADIAL VELOCITY · ${direction}</small>
    <strong>${velocity >= 0 ? "+" : ""}${formatNumber(velocity, 3)} km/s</strong>
    <span>z = ${z.toFixed(8)} · β = ${beta.toFixed(8)}</span>
  `;
}

function loadTrainingCase(button) {
  const velocity = Number(button.dataset.velocity);
  const line = LINES.find((item) => item.id === button.dataset.line);
  if (!line || !Number.isFinite(velocity)) return;
  const observed = wavelengthAtVelocity(line.wavelength, velocity);
  $("restWavelength").value = line.wavelength.toFixed(3);
  $("measuredWavelength").value = observed.toFixed(6);
  $("calculationResult").innerHTML = `
    <small>TRAINING MEASUREMENT LOADED</small>
    <strong>Ready to calculate</strong>
    <span>${line.id} · ${line.wavelength.toFixed(3)} nm reference · ${observed.toFixed(6)} nm observed</span>
  `;
  document.querySelectorAll(".case-button").forEach((item) => {
    item.classList.toggle("active", item === button);
  });
  $("lineSelect").value = line.id;
  updateSpectrumReadouts();
  drawSpectrum();
  drawBlackbody();
  drawAtomDiagram();
}

/* QUICK CHECK */

const quizSelections = {};

function chooseQuizAnswer(question, button) {
  const answer = QUIZ_ANSWERS[question];
  if (!answer || quizSelections[question] !== undefined) return;
  const options = document.querySelectorAll(`.quiz-options[data-question="${question}"] button`);
  options.forEach((item) => {
    item.disabled = true;
    if (item.dataset.answer === answer.answer) item.classList.add("correct");
  });
  const isCorrect = button.dataset.answer === answer.answer;
  quizSelections[question] = isCorrect;
  if (!isCorrect) button.classList.add("incorrect");
  $(`feedback${question}`).textContent = isCorrect ? answer.correct : answer.wrong;
  updateQuizScore();
}

function updateQuizScore() {
  const score = Object.values(quizSelections).filter(Boolean).length;
  $("quizScore").textContent = `${score} / 4`;
}

function resetQuiz() {
  Object.keys(quizSelections).forEach((key) => delete quizSelections[key]);
  document.querySelectorAll(".quiz-options button").forEach((button) => {
    button.disabled = false;
    button.classList.remove("correct", "incorrect");
  });
  [1, 2, 3, 4].forEach((number) => { $(`feedback${number}`).textContent = ""; });
  updateQuizScore();
}

/* SYNTHETIC STAR FIELD */

function drawField() {
  const size = getCanvasSize($("fieldCanvas"));
  if (!size) return;
  const { ctx, width, height } = size;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#101a31"; ctx.fillRect(0, 0, width, height);

  for (let i = 0; i < 70; i++) {
    const x = ((i * 139 + 41) % 997) / 997 * width;
    const y = ((i * 271 + 77) % 991) / 991 * height;
    const radius = (i % 4) * .25 + .35;
    ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = i % 7 === 0 ? "#7ca8d6" : "#b2c1d4";
    ctx.globalAlpha = .25 + (i % 5) * .1; ctx.fill();
  }
  ctx.globalAlpha = 1;

  for (const star of FIELD_STARS) {
    const x = star.x * width, y = star.y * height;
    const radius = Math.max(1.5, 5 - star.mag * .45);
    const colour = STAR_COLOURS[star.type] || "#fff";
    ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = colour; ctx.shadowColor = colour; ctx.shadowBlur = radius * 4; ctx.fill(); ctx.shadowBlur = 0;

    if (selectedFieldStar && selectedFieldStar.id === star.id) {
      ctx.beginPath(); ctx.arc(x, y, radius + 8, 0, Math.PI * 2);
      ctx.strokeStyle = "#ffe3a0"; ctx.lineWidth = 1; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - 13, y); ctx.lineTo(x + 13, y);
      ctx.moveTo(x, y - 13); ctx.lineTo(x, y + 13); ctx.stroke();
    }

    ctx.fillStyle = "#bfcbda"; ctx.font = "8px monospace";
    ctx.textAlign = x > width * .8 ? "right" : "left";
    ctx.fillText(star.id, x + (x > width * .8 ? -8 : 8), y - 7);
  }

  ctx.fillStyle = "#bac8da"; ctx.font = "9px monospace"; ctx.textAlign = "left";
  ctx.fillText("SYNTHETIC FIELD · SELECT A TARGET", 10, 15);
}

function updateFieldInspector(star) {
  selectedFieldStar = star;
  $("fieldTargetName").textContent = star.id;
  $("fieldCoordinates").textContent = `RA ${star.ra} · DEC ${star.dec}`;
  $("fieldSpectrum").textContent = `TYPE ${star.type} · APPARENT MAGNITUDE ${star.mag.toFixed(1)}`;
  drawField();
}

function handleFieldClick(event) {
  const canvas = $("fieldCanvas");
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width;
  const y = (event.clientY - rect.top) / rect.height;
  let nearest = null, distance = Infinity;

  for (const star of FIELD_STARS) {
    const d = Math.hypot(star.x - x, star.y - y);
    if (d < distance) { distance = d; nearest = star; }
  }
  if (nearest && distance < .07) updateFieldInspector(nearest);
}

/* COPY PYTHON EXAMPLES */

document.addEventListener("click", async (event) => {
  const button = event.target.closest(".copy-code");
  if (!button) return;
  const code = button.closest(".code-window")?.querySelector(".python-code code");
  if (!code) return;

  try {
    if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
    await navigator.clipboard.writeText(code.textContent);
    button.textContent = "COPIED ✓";
  } catch {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(code);
    selection.removeAllRanges();
    selection.addRange(range);
    button.textContent = "SELECTED — COPY";
  }
  window.setTimeout(() => { button.textContent = "COPY CODE"; }, 1800);
});

/* EVENT SETUP */

function setupEvents() {
    const browserWindow = document.querySelector(".browser-window");
  const address = $("browserAddress");

  const updateAddress = () => {
    address.value = location.hash || "#overview";
  };

  const goToAddress = () => {
    let destination = address.value.trim();
    if (!destination) return;

    if (destination.startsWith("#")) {
      const target = document.querySelector(destination);
      if (target) {
        location.hash = destination;
        target.scrollIntoView({ behavior: "smooth" });
      }
      return;
    }

    if (/^https?:\/\//i.test(destination)) {
      window.open(destination, "_blank", "noopener,noreferrer");
      return;
    }

    destination = destination.replace(/^\/+/, "");
    const target = document.getElementById(destination);

    if (target) {
      location.hash = destination;
      target.scrollIntoView({ behavior: "smooth" });
    } else {
      address.value = "Unknown page — use #section-id";
    }
  };

  $("browserBack").addEventListener("click", () => history.back());
  $("browserForward").addEventListener("click", () => history.forward());
  $("browserReload").addEventListener("click", () => location.reload());

  $("browserHome").addEventListener("click", () => {
    location.hash = "#overview";
    $("overview").scrollIntoView({ behavior: "smooth" });
  });

  $("browserGo").addEventListener("click", goToAddress);

  address.addEventListener("keydown", event => {
    if (event.key === "Enter") goToAddress();
  });

  window.addEventListener("hashchange", updateAddress);
  updateAddress();

  $("windowMinimize").addEventListener("click", () => {
    browserWindow.classList.toggle("is-minimized");
  });

  $("windowMaximize").addEventListener("click", () => {
    browserWindow.classList.toggle("is-maximized");
  });

  const reopen = () => {
    browserWindow.classList.remove("is-minimized", "is-closed");
    $("windowClosedScreen").hidden = true;
  };

  $("windowClose").addEventListener("click", () => {
    browserWindow.classList.remove("is-minimized", "is-maximized");
    browserWindow.classList.add("is-closed");
    $("windowClosedScreen").hidden = false;
  });

  $("windowReopen").addEventListener("click", reopen);
  $("taskbarRestore").addEventListener("click", reopen);
  ["temperatureSlider", "velocitySlider", "lineSelect", "lineFamily"].forEach((id) => {
    $(id).addEventListener("input", () => {
      updateSpectrumReadouts();
      drawSpectrum();
      drawBlackbody();
      drawAtomDiagram();
    });
    $(id).addEventListener("change", () => {
      updateSpectrumReadouts();
      drawSpectrum();
      drawBlackbody();
      drawAtomDiagram();
    });
  });

  $("resetSpectrum").addEventListener("click", () => {
    $("temperatureSlider").value = 5800;
    $("velocitySlider").value = 0;
    $("lineSelect").value = "Hα";
    $("lineFamily").value = "all";
    updateSpectrumReadouts();
    drawSpectrum();
    drawBlackbody();
    drawAtomDiagram();
  });

  $("waveVelocitySlider").addEventListener("input", () => {
    updateWaveReadouts();
    drawWavefronts();
  });
  $("waveRunButton").addEventListener("click", toggleWaveAnimation);
  $("waveResetButton").addEventListener("click", resetWave);
  $("hrCanvas").addEventListener("click", handleHRClick);
  $("radiusGuides").addEventListener("change", drawHRDiagram);

  document.querySelectorAll(".class-button").forEach((button) => {
    button.addEventListener("click", () => updateClassInfo(button.dataset.class));
  });

  ["mass1Slider", "mass2Slider", "separationSlider", "eccentricitySlider", "inclinationSlider", "phaseSlider"].forEach((id) => {
    $(id).addEventListener("input", drawBinary);
  });

  $("animateBinary").addEventListener("click", toggleBinaryAnimation);
  $("resetBinary").addEventListener("click", resetBinary);
  $("eclipsePreset").addEventListener("click", loadEclipsePreset);
  $("calculateVelocity").addEventListener("click", calculateMeasurement);

  document.querySelectorAll(".case-button").forEach((button) => {
    button.addEventListener("click", () => loadTrainingCase(button));
  });

  document.querySelectorAll(".quiz-options button").forEach((button) => {
    button.addEventListener("click", () => {
      const question = Number(button.parentElement.dataset.question);
      chooseQuizAnswer(question, button);
    });
  });

  $("resetQuiz").addEventListener("click", resetQuiz);
  $("fieldCanvas").addEventListener("click", handleFieldClick);

  window.addEventListener("resize", () => {
    drawSpectrum();
    drawBlackbody();
    drawAtomDiagram();
    drawWavefronts();
    drawHRDiagram();
    drawBinary();
    drawField();
  });
}

/* INITIALISE */

function initialise() {
  setupEvents();
  updateSpectrumReadouts();
  drawSpectrum();
  drawBlackbody();
  drawAtomDiagram();
  updateWaveReadouts();
  drawWavefronts();
  updateHRInspector(selectedHRStar);
  drawBinary();
  updateFieldInspector(selectedFieldStar);
  updateClassInfo("G");
  updateQuizScore();

  if (reducedMotion) {
    $("waveRunButton").disabled = true;
    $("waveRunButton").textContent = "Animation reduced";
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initialise);
} else {
  initialise();
}