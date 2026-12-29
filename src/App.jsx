```react
import React, { useState, useMemo, useEffect, Component } from 'react';
import {
  Calculator,
  FlaskConical,
  BookOpen,
  Trophy,
  Search,
  Sun,
  Moon,
  Crown,
  Lock,
  Unlock,
  Download,
  Copy,
  Check,
  Star,
  Trash2,
  Clock,
  AlertTriangle,
  Code,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  X,
  Plus,
  RotateCcw,
  Play,
  Pause,
  CheckCircle,
  XCircle,
  Smartphone,
  Wifi,
  WifiOff,
  Printer,
  ArrowRight,
  Activity,
  FileText,
  Zap,
  ShieldCheck,
  RefreshCw,
  Beaker,
  Pill,
} from 'lucide-react';

// ============================================================================
// SAFE BROWSER HELPERS (SANDBOX-PROOF)
// ============================================================================

const safeStorageGet = (key, fallback = null) => {
  try {
    const val = window.localStorage.getItem(key);
    return val !== null ? val : fallback;
  } catch (e) {
    return fallback;
  }
};

const safeStorageSet = (key, val) => {
  try {
    window.localStorage.setItem(key, val);
  } catch (e) {}
};

const safeCopy = (text, onSuccess) => {
  try {
    if (navigator && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        if (onSuccess) onSuccess();
      }).catch(() => {
        fallbackCopy(text, onSuccess);
      });
    } else {
      fallbackCopy(text, onSuccess);
    }
  } catch (e) {
    fallbackCopy(text, onSuccess);
  }
};

const fallbackCopy = (text, onSuccess) => {
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    if (onSuccess) onSuccess();
  } catch (e) {}
};

const safePrint = () => {
  try {
    window.print();
  } catch (e) {}
};

// ============================================================================
// ERROR BOUNDARY (PREVENTS BLANK SCREEN)
// ============================================================================

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMsg: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, errorMsg: error?.message || 'Unexpected rendering error.' };
  }

  componentDidCatch(error, info) {
    try {
      console.error('PharmaCalc Pro ErrorBoundary:', error, info);
    } catch (e) {}
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-100 p-6">
          <div className="max-w-md w-full rounded-2xl border border-rose-500/40 bg-slate-900 p-6 text-center space-y-4">
            <AlertTriangle className="w-10 h-10 text-rose-500 mx-auto" />
            <h1 className="text-lg font-extrabold">PharmaCalc Pro Recovered from an Error</h1>
            <p className="text-xs text-slate-400 font-mono break-words">{this.state.errorMsg}</p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, errorMsg: '' })}
              className="px-4 py-2 rounded-xl bg-teal-600 text-white text-xs font-bold cursor-pointer"
            >
              Reload Interface
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// ============================================================================
// MATH & UNIT CONVERSION HELPERS
// ============================================================================

const fmt = (num, decimals = 4) => {
  if (num === null || num === undefined || Number.isNaN(num) || !Number.isFinite(num)) return '—';
  return Number(num.toFixed(decimals)).toString();
};

const toGrams = (val, unit) => {
  if (unit === 'kg') return val * 1000;
  if (unit === 'mg') return val / 1000;
  if (unit === 'mcg') return val / 1e6;
  return val;
};

const fromGrams = (g, unit) => {
  if (unit === 'kg') return g / 1000;
  if (unit === 'mg') return g * 1000;
  if (unit === 'mcg') return g * 1e6;
  return g;
};

const toLiters = (val, unit) => (unit === 'mL' ? val / 1000 : val);
const toMilliLiters = (val, unit) => (unit === 'L' ? val * 1000 : val);
const toKg = (val, unit) => (unit === 'lbs' ? val * 0.45359237 : val);
const toLbs = (val, unit) => (unit === 'kg' ? val * 2.20462262 : val);
const toCm = (val, unit) => (unit === 'in' ? val * 2.54 : val);

// ============================================================================
// PWA TEMPLATES
// ============================================================================

const PWA_ICON_SVG = encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="112" fill="#0d9488"/><path d="M196 112h120M224 112v96l-84 148a36 36 0 0 0 31 54h170a36 36 0 0 0 31-54l-84-148v-96" fill="none" stroke="#ffffff" stroke-width="28" stroke-linecap="round" stroke-linejoin="round"/></svg>'
);

const MANIFEST_OBJECT = {
  name: 'PharmaCalc Pro',
  short_name: 'PharmaCalc',
  description: 'Modern B.Pharm Pharmacy Calculator & Lab Assistant Suite (1st to 4th Year)',
  start_url: '/',
  display: 'standalone',
  theme_color: '#0d9488',
  background_color: '#0f172a',
  icons: [
    { src: `data:image/svg+xml,${PWA_ICON_SVG}`, sizes: '192x192', type: 'image/svg+xml' },
    { src: `data:image/svg+xml,${PWA_ICON_SVG}`, sizes: '512x512', type: 'image/svg+xml' },
  ],
};

const SW_CODE_STRING = `const CACHE_NAME = 'pharmacalc-pro-v3';
const ASSETS = ['/', '/index.html', '/manifest.json'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(ASSETS)).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request).catch(() => r)));
});`;

// ============================================================================
// EXAM TRAP ALERTS & VIVA PREP BANK
// ============================================================================

const CALC_EXTRAS = {
  young: {
    traps: [
      'Applying Young’s rule to infants (< 1 yr) or teenagers (> 12 yrs) — use Fried’s for infants and Dilling’s/BSA for older children.',
      'Forgetting to add 12 in the denominator: Age / (Age + 12), NOT Age / 12.',
    ],
    viva: [
      { q: 'What is the age range for Young’s rule?', a: 'Children between 1 and 12 years of age.' },
      { q: 'Why is Young’s rule less accurate than BSA?', a: 'Children of the same age can vary widely in body weight and surface area.' },
      { q: 'What does Posology study?', a: 'The branch of pharmacy dealing with the determination of drug doses.' },
      { q: 'What fraction of adult dose does Young’s rule give for a 12-year-old?', a: '12 / (12 + 12) = 1/2 (50%) of the adult dose.' },
      { q: 'Name two patient factors other than age that modify dose.', a: 'Body weight, renal/hepatic function, sex, route, and drug interactions.' },
    ],
  },
  dilling: {
    traps: [
      'Using 12 instead of 20 in the denominator — Dilling’s rule assumes adulthood at 20 years (Age / 20).',
      'Using Dilling’s rule for infants under 4 years where it can miscalculate doses.',
    ],
    viva: [
      { q: 'State Dilling’s formula.', a: 'Child Dose = (Age in years / 20) × Adult Dose.' },
      { q: 'Which age group is Dilling’s rule best suited for?', a: 'Children from 4 to 20 years of age.' },
      { q: 'Why is Dilling’s rule easy for mental calculation?', a: 'Dividing by 20 equals multiplying by 5% per year of age.' },
      { q: 'Compare Young’s and Dilling’s dose for an 8-year-old.', a: 'Both give 40% of the adult dose (8/20 = 0.40).' },
      { q: 'When does Dilling’s rule give a higher dose than Young’s?', a: 'For children older than 8 years.' },
    ],
  },
  clark: {
    traps: [
      'Forgetting to convert body weight from kg to pounds (lbs) before dividing by 150 (1 kg = 2.2046 lbs).',
      'Dividing kg by 150 directly — if using kg, the approximate adult denominator is 70 kg, not 150.',
    ],
    viva: [
      { q: 'What standard adult weight does Clark’s rule assume?', a: '150 pounds (~68–70 kg).' },
      { q: 'Why is Clark’s rule preferred over age-based rules?', a: 'Body weight correlates better with drug distribution volume than age alone.' },
      { q: 'How do you convert kg to lbs quickly?', a: 'Multiply weight in kg by 2.2 (exact: 2.20462).' },
      { q: 'When can Clark’s rule be misleading?', a: 'In obese or edematous children where total weight overestimates lean body mass.' },
      { q: 'What is the SI denominator if weight is in kg?', a: 'Approximately 70 kg.' },
    ],
  },
  fried: {
    traps: [
      'Entering age in YEARS instead of MONTHS — Fried’s rule strictly requires age in months.',
      'Dividing by 12 instead of 150 in the denominator.',
    ],
    viva: [
      { q: 'Who is Fried’s rule used for?', a: 'Infants under 2 years (24 months) of age.' },
      { q: 'State Fried’s formula.', a: 'Infant Dose = (Age in months / 150) × Adult Dose.' },
      { q: 'Why do neonates require special dosing care?', a: 'Immature hepatic glucuronidation and reduced GFR prolong drug half-life.' },
      { q: 'What is Grey Baby Syndrome?', a: 'Chloramphenicol toxicity in neonates due to immature UDP-glucuronosyltransferase.' },
      { q: 'For a 15-month-old infant, what % of adult dose does Fried’s rule give?', a: '15 / 150 = 10% of the adult dose.' },
    ],
  },
  bsa: {
    traps: [
      'Forgetting to take the square root in Mosteller’s formula: BSA = √[(Height_cm × Weight_kg) / 3600].',
      'Mixing inches with kg without converting height to cm and weight to kg first.',
    ],
    viva: [
      { q: 'What is the standard adult BSA used in pediatric dosing?', a: '1.73 m².' },
      { q: 'Why is BSA considered the most accurate pediatric method?', a: 'BSA correlates closely with basal metabolic rate, cardiac output, and GFR.' },
      { q: 'Which class of drugs is routinely dosed by BSA (mg/m²)?', a: 'Antineoplastic / cancer chemotherapy agents.' },
      { q: 'State the Mosteller formula for BSA.', a: 'BSA (m²) = √[(Height in cm × Weight in kg) / 3600].' },
      { q: 'Name another BSA formula.', a: 'DuBois and DuBois formula or Haycock formula.' },
    ],
  },
  compare: {
    traps: [
      'Assuming all 5 pediatric formulas yield the same dose — BSA and Clark’s often differ from age-based rules.',
      'Forgetting to check age suitability before selecting a rule.',
    ],
    viva: [
      { q: 'Which pediatric rule is the clinical gold standard?', a: 'Body Surface Area (BSA) method, followed by mg/kg dosing.' },
      { q: 'What is therapeutic index?', a: 'The ratio TD50 / ED50 (or LD50 / ED50) indicating drug safety margin.' },
      { q: 'Give examples of Narrow Therapeutic Index (NTI) drugs.', a: 'Digoxin, warfarin, phenytoin, lithium, theophylline.' },
      { q: 'Why do Young’s and Fried’s differ at 1 year?', a: 'Young’s gives 1/13 (7.7%) while Fried’s gives 12/150 (8.0%).' },
      { q: 'How is pediatric dose verified in hospitals?', a: 'Cross-checking against standard pediatric monographs (mg/kg/day) and max limits.' },
    ],
  },
  'alligation-alt': {
    traps: [
      'Swapping the parts of Higher and Lower strengths — read horizontally across the cross-diagram!',
      'Using Alligation Alternate when Desired % is outside the range of Lower % and Higher %.',
    ],
    viva: [
      { q: 'What is Alligation Alternate used for?', a: 'Finding the proportion in which two strengths must be mixed to get a desired strength.' },
      { q: 'What strength is assigned to pure water or diluent?', a: '0%.' },
      { q: 'What strength is assigned to pure active drug powder?', a: '100%.' },
      { q: 'Can Alligation Alternate be used for more than two strengths?', a: 'Yes, by pairing strengths above and below the desired concentration.' },
      { q: 'How do you verify an alligation answer?', a: 'Check that (Parts_H × Higher% + Parts_L × Lower%) / Total Parts equals Desired%.' },
    ],
  },
  'alligation-med': {
    traps: [
      'Taking a simple arithmetic average of percentages instead of a quantity-weighted average.',
      'Mixing mL and L in the quantity column without converting to a common unit.',
    ],
    viva: [
      { q: 'Difference between Alligation Medial and Alternate?', a: 'Medial finds final % of a known mixture; Alternate finds the ratio needed for a target %.' },
      { q: 'State the formula for Alligation Medial.', a: 'Final % = Σ(% Strength × Quantity) / Σ(Quantity).' },
      { q: 'Does Alligation Medial apply to ointments (% w/w)?', a: 'Yes, as long as all quantities are in consistent mass units (g).' },
      { q: 'What happens if you add 100 mL of water to a mixture?', a: 'Water adds 0 to numerator and 100 mL to denominator, lowering final %.' },
      { q: 'Why is Alligation Medial useful in compounding?', a: 'To verify exact final concentration when combining stock preparations.' },
    ],
  },
  isotonicity: {
    traps: [
      'Using 0.52°C as ΔTf of 1% NaCl instead of blood plasma (1% NaCl has ΔTf = 0.576°C).',
      'Forgetting that a negative result means the solution is ALREADY hypertonic — do not add NaCl!',
    ],
    viva: [
      { q: 'What is the freezing point depression (ΔTf) of blood plasma?', a: '-0.52°C.' },
      { q: 'What concentration of NaCl is isotonic with plasma?', a: '0.9% w/v NaCl.' },
      { q: 'Define Sodium Chloride Equivalent (E-value).', a: 'Weight of NaCl (g) producing the same osmotic effect as 1 g of the drug.' },
      { q: 'What happens to RBCs in hypotonic vs. hypertonic solutions?', a: 'Hypotonic causes hemolysis (bursting); hypertonic causes crenation (shrinking).' },
      { q: 'Which dosage forms must strictly be isotonic?', a: 'Ophthalmic solutions, large-volume parenterals (LVPs), and intrathecal injections.' },
    ],
  },
  'proof-spirit': {
    traps: [
      'Using the US Proof factor (×2) instead of the Indian/UK Pharmacopoeia factor (×1.753).',
      'Forgetting that 100° Proof equals 57.1% v/v ethanol; below 57.1% is Under Proof (U.P.).',
    ],
    viva: [
      { q: 'What % v/v ethanol equals 100° Proof Spirit (IP)?', a: '57.1% v/v ethanol at 15.5°C.' },
      { q: 'What does 25° O.P. mean?', a: 'Over Proof: 100 + 25 = 125° Proof (71.3% v/v alcohol).' },
      { q: 'What does 30° U.P. mean?', a: 'Under Proof: 100 - 30 = 70° Proof (39.9% v/v alcohol).' },
      { q: 'Why is Proof Spirit calculated in pharma industry?', a: 'For excise duty calculation under the Medicinal and Toilet Preparations Act.' },
      { q: 'What is the Proof strength of 95% v/v Rectified Spirit?', a: '95 × 1.753 = 166.5° Proof (66.5° O.P.).' },
    ],
  },
  molarity: {
    traps: [
      'Forgetting to convert solution volume from mL to Liters (L) before dividing.',
      'Forgetting to divide Molecular Weight by n-factor for Normality (e.g., n = 2 for H2SO4).',
    ],
    viva: [
      { q: 'Difference between Molarity and Molality?', a: 'Molarity is moles/L of solution (temp-dependent); Molality is moles/kg of solvent (temp-independent).' },
      { q: 'How is Normality related to Molarity?', a: 'Normality (N) = Molarity (M) × n-factor.' },
      { q: 'What is the n-factor of KMnO4 in acidic medium?', a: 'n = 5 (Mn7+ reduced to Mn2+).' },
      { q: 'What is a primary standard? Give two examples.', a: 'Highly pure, stable, non-hygroscopic substance (e.g., KHP, anhydrous Na2CO3).' },
      { q: 'Why is NaOH a secondary standard?', a: 'It is hygroscopic and absorbs atmospheric CO2, requiring standardization.' },
    ],
  },
  percent: {
    traps: [
      'Confusing % w/v (g per 100 mL) with % w/w (g per 100 g) for dense liquids like syrups.',
      'Forgetting to convert mg to g before multiplying by 100.',
    ],
    viva: [
      { q: 'What does 5% w/v Dextrose mean?', a: '5 g of dextrose dissolved in enough water to make 100 mL of solution.' },
      { q: 'When is % w/w preferred over % w/v?', a: 'For semisolids (ointments, creams) and viscous liquids.' },
      { q: 'How many mg/mL is a 1% w/v solution?', a: '10 mg/mL.' },
      { q: 'Express 1:1000 epinephrine as % w/v.', a: '0.1% w/v.' },
      { q: 'What is the IP strength of Simple Syrup?', a: '66.7% w/w sucrose in purified water.' },
    ],
  },
  dilution: {
    traps: [
      'Using different volume units for V1 and V2 (e.g., mL on left and L on right) without converting.',
      'Confusing V1 (stock volume) with diluent volume to add (Diluent = V2 - V1).',
    ],
    viva: [
      { q: 'What principle is C1V1 = C2V2 based on?', a: 'Conservation of solute moles before and after dilution.' },
      { q: 'If V1 = 25 mL and V2 = 100 mL, how much diluent is added?', a: 'q.s. to 100 mL (~75 mL diluent).' },
      { q: 'Add acid to water or water to acid?', a: 'Always add concentrated acid slowly to water.' },
      { q: 'Can C1V1 = C2V2 be used for % w/v solutions?', a: 'Yes, if C1 and C2 share the same concentration unit.' },
      { q: 'What is serial dilution?', a: 'Stepwise dilution using a constant dilution factor.' },
    ],
  },
  buffer: {
    traps: [
      'Using natural log (ln) instead of base-10 log (log10) in Henderson-Hasselbalch.',
      'For Basic buffers, forgetting to subtract pOH from 14 to get pH (pH = 14 - pOH).',
    ],
    viva: [
      { q: 'When does a buffer have maximum buffer capacity?', a: 'When pH = pKa ([Salt] = [Acid]).' },
      { q: 'What is the effective pH range of a buffer?', a: 'pKa ± 1.' },
      { q: 'Define Buffer Capacity (β).', a: 'Moles/L of strong acid or base required to change buffer pH by 1 unit.' },
      { q: 'Major physiological buffer in human blood?', a: 'Bicarbonate buffer system (H2CO3 / HCO3⁻, pH ~7.4).' },
      { q: 'Why are buffers added to ophthalmic drops?', a: 'To maintain drug stability, solubility, and patient comfort.' },
    ],
  },
  'pk-suite': {
    traps: [
      'Confusing ln(2) = 0.693 with log10(2) = 0.301 when calculating t½ = 0.693 / Ke.',
      'Mismatching Dose units (mg) and C0 units (mg/L) when calculating Vd = Dose / C0.',
    ],
    viva: [
      { q: 'What does a very large Vd (> 42 L) indicate?', a: 'Extensive drug distribution into peripheral tissues rather than plasma.' },
      { q: 'How many half-lives to reach >95% steady state?', a: '4 to 5 half-lives (93.75% at 4 t½, 96.88% at 5 t½).' },
      { q: 'In first-order kinetics, does t½ depend on dose?', a: 'No, half-life is constant and independent of dose.' },
      { q: 'Give examples of zero-order kinetics drugs.', a: 'Phenytoin, ethanol, high-dose aspirin.' },
      { q: 'How are CL, Vd, and t½ related?', a: 't½ = (0.693 × Vd) / CL.' },
    ],
  },
  'pk-graph': {
    traps: [
      'Expecting a straight line on a Linear plot — 1st-order decay is straight ONLY on a Semi-Log plot.',
      'Forgetting that the slope of a log10(Cp) vs. t plot is -Ke / 2.303, not -Ke.',
    ],
    viva: [
      { q: 'What is the slope of a Semi-Log (log10 Cp vs. t) plot?', a: 'Slope = -Ke / 2.303.' },
      { q: 'How is AUC(0→∞) calculated for 1-compartment IV bolus?', a: 'AUC = C0 / Ke.' },
      { q: 'What is the Y-intercept of the Semi-Log IV bolus curve?', a: 'log10(C0), used to determine Vd.' },
      { q: 'What % of drug remains after 3 half-lives?', a: '12.5% (50% → 25% → 12.5%).' },
      { q: 'How does a 2-compartment model appear on Semi-Log plot?', a: 'Bi-exponential curve with steep distribution (α) and slower elimination (β) phases.' },
    ],
  },
  dosing: {
    traps: [
      'Forgetting to divide by Bioavailability (F) for oral drugs (IV F = 1.0, oral F < 1.0).',
      'Confusing Vd (for Loading Dose) with CL (for Maintenance Dose).',
    ],
    viva: [
      { q: 'Why is a Loading Dose administered?', a: 'To rapidly achieve therapeutic Css for drugs with long half-lives.' },
      { q: 'Which PK parameter determines Loading Dose?', a: 'Volume of Distribution (Vd): DL = (Css × Vd) / F.' },
      { q: 'Which PK parameter determines Maintenance Dose?', a: 'Clearance (CL): DM = (Css × CL × τ) / F.' },
      { q: 'Does renal failure usually change Loading Dose?', a: 'Usually NO (Vd rarely changes), but Maintenance Dose must be reduced.' },
      { q: 'Define Absolute Bioavailability (F).', a: 'Fraction of an extravascular dose reaching systemic circulation unchanged.' },
    ],
  },
  'iv-drip': {
    traps: [
      'Using infusion time in HOURS instead of MINUTES when calculating drops/min (gtt/min).',
      'Confusing Microdrip (60 gtt/mL) with Macrodrip (10, 15, or 20 gtt/mL).',
    ],
    viva: [
      { q: 'What is the drop factor of a microdrip set?', a: '60 drops/mL (gtt/mL).' },
      { q: 'With 60 gtt/mL microdrip, how does gtt/min compare to mL/hr?', a: 'They are numerically identical (100 mL/hr = 100 gtt/min).' },
      { q: 'Why round drops/min to the nearest whole number?', a: 'You cannot clinically count a fraction of a drop.' },
      { q: 'What is an IV piggyback (IVPB)?', a: 'Intermittent secondary IV infusion (typically 50–100 mL over 30–60 min).' },
      { q: 'Main advantage of constant-rate IV infusion?', a: 'Zero-order input maintaining steady plasma levels without peak-trough swings.' },
    ],
  },
  crcl: {
    traps: [
      'Forgetting to multiply by 0.85 for female patients in the Cockcroft-Gault equation.',
      'Using weight in pounds (lbs) instead of kilograms (kg) in [(140 - Age) × Weight_kg].',
    ],
    viva: [
      { q: 'Why is 0.85 applied for females in Cockcroft-Gault?', a: 'Females generally have ~15% lower lean muscle mass and creatinine production.' },
      { q: 'What is normal Creatinine Clearance in healthy adults?', a: 'Approximately 90–120 mL/min.' },
      { q: 'When is Ideal Body Weight (IBW) used instead of actual weight?', a: 'In obese patients (Actual Weight > 120% IBW) to avoid overestimating CrCl.' },
      { q: 'At what CrCl is renal dose adjustment usually needed?', a: 'Typically below 50–60 mL/min for renally cleared drugs.' },
      { q: 'Why is SCr imperfect in elderly patients?', a: 'Low muscle mass keeps SCr falsely normal despite reduced GFR.' },
    ],
  },
};

// ============================================================================
// CALCULATOR CATALOG FOR SEARCH
// ============================================================================

const CALCULATOR_CATALOG = [
  { id: 'young', module: 'posology', tab: 'young', title: "Young's Rule", year: '1st/2nd', pro: false, desc: 'Pediatric dose by age (1–12 yrs)', keywords: 'posology child age pediatric young' },
  { id: 'dilling', module: 'posology', tab: 'dilling', title: "Dilling's Rule", year: '1st/2nd', pro: false, desc: 'Pediatric dose by age (4–20 yrs)', keywords: 'posology child age pediatric dilling' },
  { id: 'clark', module: 'posology', tab: 'clark', title: "Clark's Rule", year: '1st/2nd', pro: false, desc: 'Pediatric dose by body weight', keywords: 'posology child weight lbs kg clark' },
  { id: 'fried', module: 'posology', tab: 'fried', title: "Fried's Rule", year: '1st/2nd', pro: false, desc: 'Infant dose by age in months', keywords: 'posology infant months fried' },
  { id: 'bsa', module: 'posology', tab: 'bsa', title: 'BSA (Mosteller)', year: '1st/2nd', pro: false, desc: 'Body Surface Area pediatric dosing', keywords: 'posology bsa mosteller surface area' },
  { id: 'compare', module: 'posology', tab: 'compare', title: 'Compare All Posology', year: '1st/2nd', pro: false, desc: 'Side-by-side comparison of all 5 rules', keywords: 'posology compare all pediatric' },
  { id: 'alligation-alt', module: 'pharmaceutics', tab: 'alligation-alt', title: 'Alligation Alternate', year: '1st/2nd', pro: false, desc: 'Visual SVG cross-diagram for mixing strengths', keywords: 'pharmaceutics alligation alternate ratio cross' },
  { id: 'alligation-med', module: 'pharmaceutics', tab: 'alligation-med', title: 'Alligation Medial', year: '1st/2nd', pro: false, desc: 'Weighted average % of multiple mixtures', keywords: 'pharmaceutics alligation medial average' },
  { id: 'isotonicity', module: 'pharmaceutics', tab: 'isotonicity', title: 'Isotonicity Calculator', year: '1st/2nd', pro: false, desc: 'Freezing Point Depression & E-value methods', keywords: 'pharmaceutics isotonicity freezing point nacl' },
  { id: 'proof-spirit', module: 'pharmaceutics', tab: 'proof-spirit', title: 'Proof Spirit Calculator', year: '1st/2nd', pro: false, desc: '% v/v to O.P./U.P. Proof Spirit conversion', keywords: 'pharmaceutics proof spirit alcohol op up' },
  { id: 'molarity', module: 'analysis', tab: 'molarity', title: 'Molarity, Normality & Molality', year: '1st/2nd', pro: false, desc: 'M, N (with n-factor), and m calculations', keywords: 'analysis molarity normality molality' },
  { id: 'percent', module: 'analysis', tab: 'percent', title: 'Percentage Concentrations', year: '1st/2nd', pro: false, desc: '% w/v, % w/w, and % v/v solutions', keywords: 'analysis percentage w/v w/w v/v' },
  { id: 'dilution', module: 'analysis', tab: 'dilution', title: 'Stock Dilution (C1V1 = C2V2)', year: '1st/2nd', pro: false, desc: 'Solve for C1, V1, C2, or V2', keywords: 'analysis stock dilution c1v1 c2v2' },
  { id: 'buffer', module: 'analysis', tab: 'buffer', title: 'Buffer pH (Henderson-Hasselbalch)', year: '1st/2nd', pro: false, desc: 'Acidic & Basic buffer pH / pOH', keywords: 'analysis buffer ph poh pka pkb henderson' },
  { id: 'pk-suite', module: 'clinical', tab: 'pk-suite', title: 'PK Parameters (t½, Ke, Vd, CL)', year: '3rd/4th', pro: true, desc: 'Half-life, Elimination Rate, Vd & Clearance', keywords: 'biopharmaceutics clinical half life ke vd cl' },
  { id: 'pk-graph', module: 'clinical', tab: 'pk-graph', title: 'PK Concentration-Time Curve', year: '3rd/4th', pro: true, desc: 'Pure SVG Linear & Semi-Log Cp plot', keywords: 'biopharmaceutics clinical pk graph curve semi-log' },
  { id: 'dosing', module: 'clinical', tab: 'dosing', title: 'Loading & Maintenance Dose', year: '3rd/4th', pro: true, desc: 'DL and DM with Bioavailability (F)', keywords: 'biopharmaceutics clinical loading maintenance dose' },
  { id: 'iv-drip', module: 'clinical', tab: 'iv-drip', title: 'IV Drip Rate', year: '3rd/4th', pro: true, desc: 'Infusion rate in mL/hr and drops/min', keywords: 'clinical iv drip rate drops gtt infusion' },
  { id: 'crcl', module: 'clinical', tab: 'crcl', title: 'Creatinine Clearance (Cockcroft-Gault)', year: '3rd/4th', pro: true, desc: 'Renal function estimation in mL/min', keywords: 'clinical creatinine clearance cockcroft gault' },
];

// ============================================================================
// SHARED UI COMPONENTS
// ============================================================================

function ProBadge({ small = false, locked = false }) {
  return (
    <span
      className={`inline-flex items-center gap-1 font-bold uppercase tracking-wider rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-sm ${
        small ? 'text-[9px] px-1.5 py-0.5' : 'text-[10px] px-2 py-0.5'
      }`}
    >
      {locked ? <Lock className={small ? 'w-2.5 h-2.5' : 'w-3 h-3'} /> : <Crown className={small ? 'w-2.5 h-2.5' : 'w-3 h-3'} />}
      PRO
    </span>
  );
}

function UnitInput({ label, value, onChange, unit, units, onUnitChange, placeholder = '0', error, hint, darkMode, min }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label className={`text-xs font-semibold uppercase tracking-wide ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>{label}</label>
        {hint && <span className={`text-[11px] ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{hint}</span>}
      </div>
      <div
        className={`flex rounded-xl border transition-all overflow-hidden ${
          error
            ? 'border-rose-500 ring-2 ring-rose-500/20'
            : darkMode
            ? 'border-slate-700 bg-slate-800/90 focus-within:border-teal-400 focus-within:ring-2 focus-within:ring-teal-500/20'
            : 'border-slate-300 bg-white focus-within:border-teal-600 focus-within:ring-2 focus-within:ring-teal-500/20'
        }`}
      >
        <input
          type="number"
          step="any"
          min={min}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`w-full px-3.5 py-2.5 text-sm font-medium outline-none bg-transparent ${
            darkMode ? 'text-slate-100 placeholder-slate-500' : 'text-slate-900 placeholder-slate-400'
          }`}
        />
        {units && units.length > 0 ? (
          <select
            value={unit}
            onChange={(e) => onUnitChange(e.target.value)}
            className={`px-3 py-2.5 text-xs font-semibold border-l outline-none cursor-pointer ${
              darkMode ? 'bg-slate-900 border-slate-700 text-teal-300' : 'bg-slate-50 border-slate-200 text-teal-700'
            }`}
          >
            {units.map((u) => (
              <option key={u} value={u}>{u}</option>
            ))}
          </select>
        ) : unit ? (
          <span
            className={`px-3 py-2.5 text-xs font-semibold border-l flex items-center whitespace-nowrap ${
              darkMode ? 'bg-slate-900 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-600'
            }`}
          >
            {unit}
          </span>
        ) : null}
      </div>
      {error && (
        <p className="flex items-center gap-1 text-xs text-rose-500 font-medium">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

function CalcHeader({ title, subtitle, onExample, onReset, darkMode, badge }) {
  return (
    <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-dashed no-print ${darkMode ? 'border-slate-700' : 'border-slate-300'}`}>
      <div>
        <div className="flex items-center gap-2 flex-wrap">
          <h2 className={`text-lg sm:text-xl font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>{title}</h2>
          {badge}
        </div>
        <p className={`text-xs sm:text-sm mt-0.5 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{subtitle}</p>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {onExample && (
          <button
            type="button"
            onClick={onExample}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              darkMode ? 'bg-teal-500/15 text-teal-300 hover:bg-teal-500/25 border border-teal-500/30' : 'bg-teal-50 text-teal-700 hover:bg-teal-100 border border-teal-200'
            }`}
          >
            <Zap className="w-3.5 h-3.5" /> Load Example
          </button>
        )}
        {onReset && (
          <button
            type="button"
            onClick={onReset}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              darkMode ? 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        )}
      </div>
    </div>
  );
}

function SubTabBar({ tabs, active, onChange, darkMode }) {
  return (
    <div className="flex flex-wrap gap-1.5 pb-2 no-print">
      {tabs.map((t) => {
        const isActive = active === t.id;
        return (
          <button
            key={t.id}
            type="button"
            onClick={() => onChange(t.id)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
              isActive ? 'bg-teal-600 text-white shadow-sm' : darkMode ? 'bg-slate-800 text-slate-300 hover:bg-slate-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {t.label}
            {t.pro && <ProBadge small />}
          </button>
        );
      })}
    </div>
  );
}

// ============================================================================
// UPGRADED RESULT CARD (STEP-BY-STEP + EXAM TRAP + NEP PYTHON + VIVA PREP)
// ============================================================================

function SolutionCard({
  calcId,
  formula,
  steps,
  answer,
  unit,
  extra,
  error,
  emptyMessage,
  darkMode,
  isPro,
  onRequestPro,
  onSaveHistory,
  reportTitle,
  inputSummary,
  pythonCode,
}) {
  const [openDrawer, setOpenDrawer] = useState(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [isFav, setIsFav] = useState(false);

  const meta = CALC_EXTRAS[calcId] || { traps: [], viva: [] };
  const toggleDrawer = (key) => setOpenDrawer((prev) => (prev === key ? null : key));

  const handleCopyPython = () => {
    if (!pythonCode) return;
    safeCopy(pythonCode, () => {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    });
  };

  const handleSave = (markFav = false) => {
    if (!onSaveHistory || answer === null || answer === undefined) return;
    if (markFav) setIsFav(true);
    onSaveHistory({
      id: Date.now(),
      calcName: reportTitle || calcId,
      inputs: inputSummary || (steps && steps[0]) || formula,
      result: `${answer}${unit ? ` ${unit}` : ''}`,
      favorite: markFav || isFav,
      timestamp: new Date().toLocaleString(),
    });
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 1800);
  };

  const handlePdfExport = () => {
    if (!isPro) {
      onRequestPro('PDF Lab Report Export');
      return;
    }
    safePrint();
  };

  if (error) {
    return (
      <div className={`rounded-2xl border p-5 ${darkMode ? 'bg-rose-950/30 border-rose-800/60 text-rose-200' : 'bg-rose-50 border-rose-200 text-rose-800'}`}>
        <div className="flex items-start gap-3">
          <XCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-bold">Validation Error</h3>
            <p className="text-xs mt-1 leading-relaxed">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`rounded-2xl border overflow-hidden shadow-sm ${darkMode ? 'bg-slate-900 border-teal-800/60' : 'bg-white border-teal-200'}`}>
      <div className={`px-4 py-3 flex flex-wrap items-center justify-between gap-2 border-b ${darkMode ? 'bg-teal-950/60 border-teal-800/50 text-teal-300' : 'bg-teal-50/80 border-teal-100 text-teal-800'}`}>
        <div className="flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
          <span className="text-xs font-bold uppercase tracking-wider">Step-by-Step Solution</span>
        </div>

        <div className="no-print flex items-center gap-1.5">
          {answer !== null && answer !== undefined && (
            <>
              <button
                type="button"
                onClick={() => handleSave(true)}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                  isFav
                    ? 'bg-amber-500/20 text-amber-500 border border-amber-500/40'
                    : darkMode
                    ? 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700'
                    : 'bg-white text-slate-600 hover:bg-amber-50 border border-slate-200'
                }`}
                title="Save as Favorite"
              >
                <Star className={`w-3.5 h-3.5 ${isFav ? 'fill-amber-400 text-amber-400' : ''}`} />
              </button>
              <button
                type="button"
                onClick={() => handleSave(false)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                  savedToast
                    ? 'bg-emerald-600 text-white'
                    : darkMode
                    ? 'bg-slate-800 text-teal-300 hover:bg-slate-700 border border-slate-700'
                    : 'bg-white text-teal-700 hover:bg-teal-50 border border-teal-200'
                }`}
              >
                {savedToast ? <Check className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
                <span>{savedToast ? 'Saved!' : 'Save'}</span>
              </button>
            </>
          )}
          <button
            type="button"
            onClick={handlePdfExport}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
              isPro
                ? 'bg-teal-600 text-white hover:bg-teal-700 shadow-sm'
                : darkMode
                ? 'bg-slate-800 text-slate-200 hover:bg-slate-700 border border-slate-700'
                : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Export PDF</span>
            {!isPro && <ProBadge small locked />}
          </button>
        </div>
      </div>

      <div className="p-4 sm:p-5 space-y-4">
        {answer === null || answer === undefined ? (
          <div className="py-6 text-center opacity-70">
            <Calculator className="w-7 h-7 mx-auto mb-2 text-teal-500 opacity-60" />
            <p className="text-xs">{emptyMessage || 'Enter valid values or click "Load Example" to see the step-by-step solution.'}</p>
          </div>
        ) : (
          <>
            <div>
              <span className={`text-[11px] font-bold uppercase tracking-wider ${darkMode ? 'text-teal-400' : 'text-teal-700'}`}>1. Formula Used</span>
              <div className={`mt-1.5 px-3.5 py-2.5 rounded-xl font-mono text-xs sm:text-sm ${darkMode ? 'bg-slate-800 text-emerald-300' : 'bg-slate-50 text-slate-800 border border-slate-200'}`}>
                {formula}
              </div>
            </div>

            <div>
              <span className={`text-[11px] font-bold uppercase tracking-wider ${darkMode ? 'text-teal-400' : 'text-teal-700'}`}>2. Substituted Values</span>
              <div className={`mt-1.5 px-3.5 py-2.5 rounded-xl space-y-1.5 font-mono text-xs ${darkMode ? 'bg-slate-800/70 text-slate-200' : 'bg-slate-50 text-slate-700 border border-slate-200'}`}>
                {steps.map((s, idx) => (
                  <div key={idx} className="leading-relaxed break-words">{s}</div>
                ))}
              </div>
            </div>

            <div>
              <span className={`text-[11px] font-bold uppercase tracking-wider ${darkMode ? 'text-teal-400' : 'text-teal-700'}`}>3. Final Answer</span>
              <div className={`mt-1.5 p-4 rounded-xl flex flex-wrap items-baseline justify-between gap-2 ${darkMode ? 'bg-gradient-to-r from-teal-900/60 to-emerald-900/50 border border-teal-700/60' : 'bg-gradient-to-r from-teal-50 to-emerald-50 border border-teal-200'}`}>
                <span className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${darkMode ? 'text-white' : 'text-teal-900'}`}>
                  {answer}{' '}
                  {unit && <span className={`text-base sm:text-lg font-bold ${darkMode ? 'text-teal-300' : 'text-teal-700'}`}>{unit}</span>}
                </span>
              </div>
            </div>

            {extra && <div className="pt-1">{extra}</div>}
          </>
        )}

        {/* 3 Compact Study Pill-Buttons */}
        <div className={`no-print pt-3 border-t space-y-3 ${darkMode ? 'border-slate-800' : 'border-slate-200'}`}>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => toggleDrawer('trap')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                openDrawer === 'trap'
                  ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                  : darkMode
                  ? 'bg-amber-500/10 text-amber-300 border-amber-500/30 hover:bg-amber-500/20'
                  : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              Exam Trap Alert
              {openDrawer === 'trap' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>

            <button
              type="button"
              onClick={() => toggleDrawer('python')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                openDrawer === 'python'
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                  : darkMode
                  ? 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30 hover:bg-indigo-500/25'
                  : 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100'
              }`}
            >
              <Code className="w-3.5 h-3.5" />
              NEP Python Code
              {openDrawer === 'python' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>

            <button
              type="button"
              onClick={() => toggleDrawer('viva')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                openDrawer === 'viva'
                  ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                  : darkMode
                  ? 'bg-teal-500/15 text-teal-300 border-teal-500/30 hover:bg-teal-500/25'
                  : 'bg-teal-50 text-teal-800 border-teal-200 hover:bg-teal-100'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5" />
              Viva Prep
              <ProBadge small locked={!isPro} />
            </button>
          </div>

          {openDrawer === 'trap' && (
            <div className={`rounded-xl border p-3.5 space-y-2 text-xs ${darkMode ? 'bg-amber-950/30 border-amber-800/60 text-amber-200' : 'bg-amber-50 border-amber-200 text-amber-950'}`}>
              <p className={`font-bold flex items-center gap-1.5 ${darkMode ? 'text-amber-400' : 'text-amber-700'}`}>
                <AlertTriangle className="w-4 h-4 shrink-0" /> Common B.Pharm Exam Mistakes
              </p>
              <ul className="list-disc pl-4 space-y-1.5 leading-relaxed">
                {meta.traps.map((t, i) => (
                  <li key={i}>{t}</li>
                ))}
              </ul>
            </div>
          )}

          {openDrawer === 'python' && (
            <div className="rounded-xl overflow-hidden border border-slate-700 bg-slate-950 text-slate-100">
              <div className="px-3.5 py-2 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
                <span className="text-[11px] font-mono text-indigo-300 flex items-center gap-1.5">
                  <Code className="w-3.5 h-3.5" /> nep_pharmacalc.py
                </span>
                <button
                  type="button"
                  onClick={handleCopyPython}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-indigo-600 hover:bg-indigo-500 text-white transition cursor-pointer"
                >
                  {copiedCode ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  {copiedCode ? 'Copied!' : 'Copy Code'}
                </button>
              </div>
              <pre className="p-3.5 text-[11px] font-mono leading-relaxed overflow-x-auto text-emerald-300">
                {pythonCode || '# Enter values above to generate NEP Python snippet'}
              </pre>
            </div>
          )}

          {openDrawer === 'viva' && (
            <div className={`rounded-xl border p-3.5 space-y-3 text-xs ${darkMode ? 'bg-slate-800/70 border-teal-800/50' : 'bg-teal-50/40 border-teal-200'}`}>
              <div className="flex items-center justify-between">
                <p className={`font-bold flex items-center gap-1.5 ${darkMode ? 'text-teal-300' : 'text-teal-800'}`}>
                  <HelpCircle className="w-4 h-4" /> External Examiner Viva Questions (5)
                </p>
                {!isPro && <span className="text-[10px] font-semibold opacity-70">1 Free · 4 Pro</span>}
              </div>

              <div className="space-y-2.5">
                {meta.viva.map((item, idx) => {
                  const locked = !isPro && idx > 0;
                  return (
                    <div
                      key={idx}
                      className={`p-2.5 rounded-lg border ${darkMode ? 'bg-slate-900/80 border-slate-700' : 'bg-white border-slate-200'} ${locked ? 'relative overflow-hidden select-none' : ''}`}
                    >
                      <div className={locked ? 'blur-sm opacity-50 pointer-events-none' : ''}>
                        <p className={`font-bold ${darkMode ? 'text-teal-400' : 'text-teal-700'}`}>Q{idx + 1}. {item.q}</p>
                        <p className={`mt-1 leading-relaxed ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                          <strong>Ans:</strong> {item.a}
                        </p>
                      </div>
                      {locked && idx === 1 && (
                        <div className="absolute inset-0 flex items-center justify-center bg-slate-950/20">
                          <button
                            type="button"
                            onClick={() => onRequestPro('Full 5-Question Viva Prep Bank')}
                            className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold text-[11px] shadow-md flex items-center gap-1.5 cursor-pointer"
                          >
                            <Crown className="w-3.5 h-3.5" /> Unlock All 5 Viva Questions
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// MODULE 1: POSOLOGY (1st/2nd Yr — FREE)
// ============================================================================

function PosologyModule({ darkMode, subTab, setSubTab, isPro, onRequestPro, onSaveHistory }) {
  const [adultDose, setAdultDose] = useState('500');
  const [doseUnit, setDoseUnit] = useState('mg');
  const [ageYrs, setAgeYrs] = useState('6');
  const [ageMonths, setAgeMonths] = useState('10');
  const [weight, setWeight] = useState('20');
  const [weightUnit, setWeightUnit] = useState('kg');
  const [height, setHeight] = useState('115');
  const [heightUnit, setHeightUnit] = useState('cm');

  const tabs = [
    { id: 'young', label: "Young's Rule" },
    { id: 'dilling', label: "Dilling's Rule" },
    { id: 'clark', label: "Clark's Rule" },
    { id: 'fried', label: "Fried's Rule" },
    { id: 'bsa', label: 'BSA (Mosteller)' },
    { id: 'compare', label: 'Compare All' },
  ];

  const loadExample = () => {
    setAdultDose('500'); setDoseUnit('mg'); setAgeYrs('6'); setAgeMonths('10');
    setWeight('20'); setWeightUnit('kg'); setHeight('115'); setHeightUnit('cm');
  };
  const reset = () => { setAdultDose(''); setAgeYrs(''); setAgeMonths(''); setWeight(''); setHeight(''); };

  const D = parseFloat(adultDose);
  const Y = parseFloat(ageYrs);
  const M = parseFloat(ageMonths);
  const W = parseFloat(weight);
  const H = parseFloat(height);

  const wKg = W > 0 ? toKg(W, weightUnit) : NaN;
  const wLbs = W > 0 ? toLbs(W, weightUnit) : NaN;
  const hCm = H > 0 ? toCm(H, heightUnit) : NaN;

  const youngRes = D > 0 && Y > 0 ? (Y / (Y + 12)) * D : null;
  const dillingRes = D > 0 && Y > 0 ? (Y / 20) * D : null;
  const clarkRes = D > 0 && wLbs > 0 ? (wLbs / 150) * D : null;
  const friedRes = D > 0 && M > 0 ? (M / 150) * D : null;
  const bsaVal = hCm > 0 && wKg > 0 ? Math.sqrt((hCm * wKg) / 3600) : null;
  const bsaRes = D > 0 && bsaVal > 0 ? (bsaVal / 1.73) * D : null;

  const solProps = useMemo(() => {
    if (subTab === 'young') {
      return {
        reportTitle: "Young's Rule Pediatric Dose",
        formula: 'Child Dose = [Age (yrs) / (Age + 12)] × Adult Dose',
        steps: youngRes !== null ? [`Child Dose = [${Y} / (${Y} + 12)] × ${D} ${doseUnit}`, `= (${Y} / ${Y + 12}) × ${D} = ${fmt(youngRes, 2)} ${doseUnit}`] : [],
        answer: youngRes !== null ? fmt(youngRes, 2) : null,
        unit: doseUnit,
        pythonCode: `age_yrs = ${Y || 6}\nadult_dose = ${D || 500}  # ${doseUnit}\nchild_dose = (age_yrs / (age_yrs + 12)) * adult_dose\nprint(f"Young's Dose: {child_dose:.2f} ${doseUnit}")`,
      };
    }
    if (subTab === 'dilling') {
      return {
        reportTitle: "Dilling's Rule Pediatric Dose",
        formula: 'Child Dose = [Age (yrs) / 20] × Adult Dose',
        steps: dillingRes !== null ? [`Child Dose = (${Y} / 20) × ${D} ${doseUnit}`, `= ${fmt(Y / 20, 4)} × ${D} = ${fmt(dillingRes, 2)} ${doseUnit}`] : [],
        answer: dillingRes !== null ? fmt(dillingRes, 2) : null,
        unit: doseUnit,
        pythonCode: `age_yrs = ${Y || 6}\nadult_dose = ${D || 500}  # ${doseUnit}\nchild_dose = (age_yrs / 20) * adult_dose\nprint(f"Dilling's Dose: {child_dose:.2f} ${doseUnit}")`,
      };
    }
    if (subTab === 'clark') {
      return {
        reportTitle: "Clark's Rule Pediatric Dose",
        formula: 'Child Dose = [Weight (lbs) / 150] × Adult Dose',
        steps: clarkRes !== null ? [`Weight in lbs = ${fmt(wLbs, 2)} lbs`, `Child Dose = (${fmt(wLbs, 2)} / 150) × ${D} ${doseUnit} = ${fmt(clarkRes, 2)} ${doseUnit}`] : [],
        answer: clarkRes !== null ? fmt(clarkRes, 2) : null,
        unit: doseUnit,
        pythonCode: `weight_lbs = ${fmt(wLbs || 44.09, 2)}\nadult_dose = ${D || 500}  # ${doseUnit}\nchild_dose = (weight_lbs / 150) * adult_dose\nprint(f"Clark's Dose: {child_dose:.2f} ${doseUnit}")`,
      };
    }
    if (subTab === 'fried') {
      return {
        reportTitle: "Fried's Rule Infant Dose",
        formula: 'Infant Dose = [Age (months) / 150] × Adult Dose',
        steps: friedRes !== null ? [`Infant Dose = (${M} / 150) × ${D} ${doseUnit}`, `= ${fmt(M / 150, 4)} × ${D} = ${fmt(friedRes, 2)} ${doseUnit}`] : [],
        answer: friedRes !== null ? fmt(friedRes, 2) : null,
        unit: doseUnit,
        pythonCode: `age_months = ${M || 10}\nadult_dose = ${D || 500}  # ${doseUnit}\ninfant_dose = (age_months / 150) * adult_dose\nprint(f"Fried's Dose: {infant_dose:.2f} ${doseUnit}")`,
      };
    }
    if (subTab === 'bsa') {
      return {
        reportTitle: 'BSA (Mosteller) Pediatric Dose',
        formula: 'BSA (m²) = √[(Height_cm × Weight_kg) / 3600]  |  Dose = (BSA / 1.73) × Adult Dose',
        steps: bsaRes !== null ? [`BSA = √[(${fmt(hCm, 1)} × ${fmt(wKg, 2)}) / 3600] = ${fmt(bsaVal, 3)} m²`, `Child Dose = (${fmt(bsaVal, 3)} / 1.73) × ${D} ${doseUnit} = ${fmt(bsaRes, 2)} ${doseUnit}`] : [],
        answer: bsaRes !== null ? fmt(bsaRes, 2) : null,
        unit: doseUnit,
        pythonCode: `import math\nheight_cm, weight_kg = ${fmt(hCm || 115, 1)}, ${fmt(wKg || 20, 2)}\nbsa = math.sqrt((height_cm * weight_kg) / 3600)\nchild_dose = (bsa / 1.73) * ${D || 500}\nprint(f"BSA: {bsa:.3f} m2 | Dose: {child_dose:.2f} ${doseUnit}")`,
      };
    }
    return {
      reportTitle: 'Posology Compare All',
      formula: 'Side-by-side comparison of Young, Dilling, Clark, Fried & BSA rules',
      steps: D > 0 ? [
        `Young's (${Y || 0} yrs): ${youngRes !== null ? fmt(youngRes, 2) : '—'} ${doseUnit}`,
        `Dilling's (${Y || 0} yrs): ${dillingRes !== null ? fmt(dillingRes, 2) : '—'} ${doseUnit}`,
        `Clark's (${fmt(wLbs, 1)} lbs): ${clarkRes !== null ? fmt(clarkRes, 2) : '—'} ${doseUnit}`,
        `Fried's (${M || 0} mos): ${friedRes !== null ? fmt(friedRes, 2) : '—'} ${doseUnit}`,
        `BSA (${fmt(bsaVal, 3)} m²): ${bsaRes !== null ? fmt(bsaRes, 2) : '—'} ${doseUnit}`,
      ] : [],
      answer: bsaRes !== null ? fmt(bsaRes, 2) : youngRes !== null ? fmt(youngRes, 2) : null,
      unit: `${doseUnit} (BSA/Ref)`,
      pythonCode: `import math\nD = ${D || 500}\nprint("Young:", (6/18)*D, "Dilling:", (6/20)*D, "Clark:", (44.09/150)*D)`,
    };
  }, [subTab, D, Y, M, wKg, wLbs, hCm, doseUnit, youngRes, dillingRes, clarkRes, friedRes, bsaVal, bsaRes]);

  return (
    <div className="space-y-5">
      <SubTabBar tabs={tabs} active={subTab} onChange={setSubTab} darkMode={darkMode} />
      <CalcHeader title="Posology — Pediatric Dose Calculators" subtitle="1st/2nd Year B.Pharm · Real-time unit switching & clinical comparison" onExample={loadExample} onReset={reset} darkMode={darkMode} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-4">
          <UnitInput label="Adult Dose" value={adultDose} onChange={setAdultDose} unit={doseUnit} units={['mg', 'mcg', 'g', 'mL']} onUnitChange={setDoseUnit} darkMode={darkMode} min="0" />
          {(subTab === 'young' || subTab === 'dilling' || subTab === 'compare') && (
            <UnitInput label="Child Age (Years)" value={ageYrs} onChange={setAgeYrs} unit="yrs" hint={subTab === 'young' ? '1–12 yrs' : '4–20 yrs'} darkMode={darkMode} min="0" />
          )}
          {(subTab === 'fried' || subTab === 'compare') && (
            <UnitInput label="Infant Age (Months)" value={ageMonths} onChange={setAgeMonths} unit="months" hint="< 24 months" darkMode={darkMode} min="0" />
          )}
          {(subTab === 'clark' || subTab === 'bsa' || subTab === 'compare') && (
            <UnitInput label="Child Weight" value={weight} onChange={setWeight} unit={weightUnit} units={['kg', 'lbs']} onUnitChange={setWeightUnit} darkMode={darkMode} min="0" />
          )}
          {(subTab === 'bsa' || subTab === 'compare') && (
            <UnitInput label="Child Height" value={height} onChange={setHeight} unit={heightUnit} units={['cm', 'in']} onUnitChange={setHeightUnit} darkMode={darkMode} min="0" />
          )}
        </div>

        <div className="lg:col-span-7">
          <SolutionCard
            calcId={subTab}
            {...solProps}
            darkMode={darkMode}
            isPro={isPro}
            onRequestPro={onRequestPro}
            onSaveHistory={onSaveHistory}
            inputSummary={`Adult Dose: ${adultDose || '—'} ${doseUnit}`}
          />
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// MODULE 2: PHARMACEUTICS (1st/2nd Yr — FREE)
// ============================================================================

function PharmaceuticsModule({ darkMode, subTab, setSubTab, isPro, onRequestPro, onSaveHistory }) {
  const [higher, setHigher] = useState('90');
  const [lower, setLower] = useState('20');
  const [desired, setDesired] = useState('50');
  const [totalQty, setTotalQty] = useState('700');
  const [qtyUnit, setQtyUnit] = useState('mL');

  const [rows, setRows] = useState([
    { id: 1, pct: '95', qty: '200' },
    { id: 2, pct: '50', qty: '300' },
    { id: 3, pct: '0', qty: '500' },
  ]);

  const [isoMethod, setIsoMethod] = useState('fpd');
  const [drugPct, setDrugPct] = useState('1');
  const [drugDtf, setDrugDtf] = useState('0.12');
  const [adjDtf, setAdjDtf] = useState('0.576');
  const [drugMassG, setDrugMassG] = useState('1');
  const [eVal, setEVal] = useState('0.20');
  const [isoVol, setIsoVol] = useState('100');

  const [proofMode, setProofMode] = useState('toProof');
  const [alcPct, setAlcPct] = useState('70');
  const [proofDeg, setProofDeg] = useState('25');
  const [proofType, setProofType] = useState('OP');

  const tabs = [
    { id: 'alligation-alt', label: 'Alligation Alternate' },
    { id: 'alligation-med', label: 'Alligation Medial' },
    { id: 'isotonicity', label: 'Isotonicity' },
    { id: 'proof-spirit', label: 'Proof Spirit' },
  ];

  const loadExample = () => {
    setHigher('90'); setLower('20'); setDesired('50'); setTotalQty('700');
    setRows([{ id: 1, pct: '95', qty: '200' }, { id: 2, pct: '50', qty: '300' }, { id: 3, pct: '0', qty: '500' }]);
    setDrugPct('1'); setDrugDtf('0.12'); setAdjDtf('0.576'); setDrugMassG('1'); setEVal('0.20'); setIsoVol('100');
    setAlcPct('70'); setProofDeg('25');
  };
  const reset = () => { setHigher(''); setLower(''); setDesired(''); setTotalQty(''); setAlcPct(''); setDrugPct(''); };

  // Alligation Alternate
  const H = parseFloat(higher), L = parseFloat(lower), Des = parseFloat(desired), TQ = parseFloat(totalQty);
  const altErr = !isNaN(H) && !isNaN(L) && !isNaN(Des) && !(H > Des && Des > L) ? 'Desired % must be strictly between Lower % and Higher %.' : null;
  const partsH = !altErr && H > Des && Des > L ? Des - L : null;
  const partsL = !altErr && H > Des && Des > L ? H - Des : null;
  const totalParts = partsH !== null && partsL !== null ? partsH + partsL : null;
  const volH = totalParts && TQ > 0 ? (partsH / totalParts) * TQ : null;
  const volL = totalParts && TQ > 0 ? (partsL / totalParts) * TQ : null;

  // Alligation Medial
  const medSumQty = rows.reduce((s, r) => s + (parseFloat(r.qty) || 0), 0);
  const medSumProd = rows.reduce((s, r) => s + (parseFloat(r.pct) || 0) * (parseFloat(r.qty) || 0), 0);
  const medAns = medSumQty > 0 ? medSumProd / medSumQty : null;

  // Isotonicity
  const dPct = parseFloat(drugPct), dDtf = parseFloat(drugDtf), aDtf = parseFloat(adjDtf);
  const fpdW = dPct >= 0 && dDtf >= 0 && aDtf > 0 ? (0.52 - dPct * dDtf) / aDtf : null;
  const dMass = parseFloat(drugMassG), eV = parseFloat(eVal), iVol = parseFloat(isoVol);
  const evalNaCl = dMass >= 0 && eV >= 0 && iVol > 0 ? 0.009 * iVol - dMass * eV : null;

  // Proof Spirit
  const aP = parseFloat(alcPct), pD = parseFloat(proofDeg);
  const proofVal = aP >= 0 ? aP * 1.753 : null;
  const proofDiff = proofVal !== null ? proofVal - 100 : null;
  const backAlc = pD >= 0 ? (proofType === 'OP' ? 100 + pD : 100 - pD) / 1.753 : null;

  return (
    <div className="space-y-5">
      <SubTabBar tabs={tabs} active={subTab} onChange={setSubTab} darkMode={darkMode} />
      <CalcHeader title="Pharmaceutics Calculators" subtitle="1st/2nd Year B.Pharm · Alligation, Isotonicity & Proof Spirit" onExample={loadExample} onReset={reset} darkMode={darkMode} />

      {subTab === 'alligation-alt' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-4">
            <UnitInput label="Higher Strength (%)" value={higher} onChange={setHigher} unit="%" darkMode={darkMode} />
            <UnitInput label="Lower Strength (%)" value={lower} onChange={setLower} unit="%" darkMode={darkMode} />
            <UnitInput label="Desired Strength (%)" value={desired} onChange={setDesired} unit="%" darkMode={darkMode} />
            <UnitInput label="Total Quantity Needed" value={totalQty} onChange={setTotalQty} unit={qtyUnit} units={['mL', 'g', 'L']} onUnitChange={setQtyUnit} darkMode={darkMode} />
          </div>
          <div className="lg:col-span-7">
            <SolutionCard
              calcId="alligation-alt"
              reportTitle="Alligation Alternate"
              error={altErr}
              formula="Parts Higher = Desired - Lower  |  Parts Lower = Higher - Desired"
              steps={partsH !== null ? [
                `Parts of ${H}% = ${Des} - ${L} = ${fmt(partsH, 2)} parts`,
                `Parts of ${L}% = ${H} - ${Des} = ${fmt(partsL, 2)} parts (Total = ${fmt(totalParts, 2)} parts)`,
                volH !== null ? `Volume of ${H}% = (${fmt(partsH, 2)}/${fmt(totalParts, 2)}) × ${TQ} = ${fmt(volH, 2)} ${qtyUnit}` : '',
                volL !== null ? `Volume of ${L}% = (${fmt(partsL, 2)}/${fmt(totalParts, 2)}) × ${TQ} = ${fmt(volL, 2)} ${qtyUnit}` : '',
              ].filter(Boolean) : []}
              answer={volH !== null ? `${fmt(volH, 2)} & ${fmt(volL, 2)}` : partsH !== null ? `${fmt(partsH, 2)} : ${fmt(partsL, 2)}` : null}
              unit={volH !== null ? `${qtyUnit} (H & L)` : 'Ratio (H : L)'}
              pythonCode={`H, L, D, total = ${H || 90}, ${L || 20}, ${Des || 50}, ${TQ || 700}\nparts_H, parts_L = D - L, H - D\nvol_H = (parts_H / (parts_H + parts_L)) * total\nvol_L = (parts_L / (parts_H + parts_L)) * total\nprint(f"Mix {vol_H:.2f} of {H}% + {vol_L:.2f} of {L}%")`}
              extra={partsH !== null && (
                <div className={`rounded-xl p-3 border ${darkMode ? 'bg-slate-800/70 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                  <p className="text-[11px] font-bold uppercase text-teal-500 mb-2">Visual Alligation Cross-Diagram</p>
                  <svg viewBox="0 0 320 120" className="w-full max-w-sm mx-auto h-28">
                    <line x1="75" y1="26" x2="235" y2="94" stroke="#14b8a6" strokeWidth="2" strokeDasharray="4 3" />
                    <line x1="75" y1="94" x2="235" y2="26" stroke="#10b981" strokeWidth="2" strokeDasharray="4 3" />
                    <rect x="10" y="10" width="65" height="32" rx="8" fill={darkMode ? '#1e293b' : '#ffffff'} stroke="#14b8a6" />
                    <text x="42" y="30" textAnchor="middle" fontSize="12" fontWeight="700" fill={darkMode ? '#f8fafc' : '#0f172a'}>{H}%</text>
                    <rect x="10" y="78" width="65" height="32" rx="8" fill={darkMode ? '#1e293b' : '#ffffff'} stroke="#10b981" />
                    <text x="42" y="98" textAnchor="middle" fontSize="12" fontWeight="700" fill={darkMode ? '#f8fafc' : '#0f172a'}>{L}%</text>
                    <circle cx="155" cy="60" r="22" fill="#0d9488" />
                    <text x="155" y="64" textAnchor="middle" fontSize="12" fontWeight="800" fill="#ffffff">{Des}%</text>
                    <rect x="235" y="10" width="75" height="32" rx="8" fill={darkMode ? '#134e4a' : '#ccfbf1'} />
                    <text x="272" y="30" textAnchor="middle" fontSize="11" fontWeight="700" fill={darkMode ? '#5eead4' : '#115e59'}>{fmt(partsH, 1)} pts</text>
                    <rect x="235" y="78" width="75" height="32" rx="8" fill={darkMode ? '#064e3b' : '#d1fae5'} />
                    <text x="272" y="98" textAnchor="middle" fontSize="11" fontWeight="700" fill={darkMode ? '#6ee7b7' : '#065f46'}>{fmt(partsL, 1)} pts</text>
                  </svg>
                </div>
              )}
              darkMode={darkMode}
              isPro={isPro}
              onRequestPro={onRequestPro}
              onSaveHistory={onSaveHistory}
            />
          </div>
        </div>
      )}

      {subTab === 'alligation-med' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-3">
            {rows.map((r, i) => (
              <div key={r.id} className="grid grid-cols-12 gap-2 items-end">
                <div className="col-span-5">
                  <UnitInput label={`Item ${i + 1} (%)`} value={r.pct} onChange={(v) => setRows((p) => p.map((x) => (x.id === r.id ? { ...x, pct: v } : x)))} unit="%" darkMode={darkMode} />
                </div>
                <div className="col-span-5">
                  <UnitInput label="Qty (mL/g)" value={r.qty} onChange={(v) => setRows((p) => p.map((x) => (x.id === r.id ? { ...x, qty: v } : x)))} unit="mL" darkMode={darkMode} />
                </div>
                <div className="col-span-2 pb-1">
                  {rows.length > 2 && (
                    <button type="button" onClick={() => setRows((p) => p.filter((x) => x.id !== r.id))} className="p-2.5 rounded-xl bg-rose-500/15 text-rose-500 cursor-pointer">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
            <button type="button" onClick={() => setRows((p) => [...p, { id: Date.now(), pct: '10', qty: '100' }])} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-teal-600 text-white cursor-pointer">
              <Plus className="w-3.5 h-3.5" /> Add Ingredient
            </button>
          </div>
          <div className="lg:col-span-7">
            <SolutionCard
              calcId="alligation-med"
              reportTitle="Alligation Medial"
              formula="Final % = Σ(% Strength × Quantity) / Σ(Quantity)"
              steps={medAns !== null ? [`Σ(% × Qty) = ${fmt(medSumProd, 2)}`, `Total Quantity = ${fmt(medSumQty, 2)}`, `Final % = ${fmt(medSumProd, 2)} / ${fmt(medSumQty, 2)} = ${fmt(medAns, 2)}%`] : []}
              answer={medAns !== null ? fmt(medAns, 2) : null}
              unit="%"
              pythonCode={`items = [(95, 200), (50, 300), (0, 500)]\nfinal_pct = sum(p * q for p, q in items) / sum(q for _, q in items)\nprint(f"Final Strength: {final_pct:.2f}%")`}
              darkMode={darkMode}
              isPro={isPro}
              onRequestPro={onRequestPro}
          
