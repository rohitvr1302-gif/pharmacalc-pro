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
              onSaveHistory={onSaveHistory}
            />
          </div>
        </div>
      )}

      {subTab === 'isotonicity' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div className="flex gap-2">
              <button type="button" onClick={() => setIsoMethod('fpd')} className={`flex-1 py-2 rounded-xl text-xs font-bold cursor-pointer ${isoMethod === 'fpd' ? 'bg-teal-600 text-white' : darkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>Freezing Point (ΔTf)</button>
              <button type="button" onClick={() => setIsoMethod('eval')} className={`flex-1 py-2 rounded-xl text-xs font-bold cursor-pointer ${isoMethod === 'eval' ? 'bg-teal-600 text-white' : darkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>NaCl E-Value</button>
            </div>
            {isoMethod === 'fpd' ? (
              <>
                <UnitInput label="Drug Concentration (% w/v)" value={drugPct} onChange={setDrugPct} unit="% w/v" darkMode={darkMode} />
                <UnitInput label="ΔTf of 1% Drug (a)" value={drugDtf} onChange={setDrugDtf} unit="°C" darkMode={darkMode} />
                <UnitInput label="ΔTf of 1% Adjusting Agent (b)" value={adjDtf} onChange={setAdjDtf} unit="°C" hint="NaCl = 0.576" darkMode={darkMode} />
              </>
            ) : (
              <>
                <UnitInput label="Drug Weight" value={drugMassG} onChange={setDrugMassG} unit="g" darkMode={darkMode} />
                <UnitInput label="NaCl Equivalent (E-Value)" value={eVal} onChange={setEVal} unit="E" darkMode={darkMode} />
                <UnitInput label="Total Solution Volume" value={isoVol} onChange={setIsoVol} unit="mL" darkMode={darkMode} />
              </>
            )}
          </div>
          <div className="lg:col-span-7">
            <SolutionCard
              calcId="isotonicity"
              reportTitle={isoMethod === 'fpd' ? 'Isotonicity (Freezing Point Depression)' : 'Isotonicity (NaCl E-Value)'}
              formula={isoMethod === 'fpd' ? 'W (% w/v) = (0.52 - a × %) / b' : 'NaCl Required (g) = (0.009 × Volume_mL) - (Drug_g × E)'}
              steps={isoMethod === 'fpd'
                ? (fpdW !== null ? [`W = (0.52 - ${dPct} × ${dDtf}) / ${aDtf}`, `W = ${fmt(fpdW, 3)} % w/v ${fpdW < 0 ? '(Already Hypertonic!)' : ''}`] : [])
                : (evalNaCl !== null ? [`Total NaCl for ${iVol} mL = 0.009 × ${iVol} = ${fmt(0.009 * iVol, 3)} g`, `Drug NaCl Eq = ${dMass} × ${eV} = ${fmt(dMass * eV, 3)} g`, `NaCl to Add = ${fmt(evalNaCl, 3)} g`] : [])}
              answer={isoMethod === 'fpd' ? (fpdW !== null ? fmt(fpdW, 3) : null) : (evalNaCl !== null ? fmt(evalNaCl, 3) : null)}
              unit={isoMethod === 'fpd' ? '% w/v NaCl' : 'g NaCl'}
              pythonCode={isoMethod === 'fpd'
                ? `W = (0.52 - ${dPct || 1} * ${dDtf || 0.12}) / ${aDtf || 0.576}\nprint(f"Adjusting Agent Needed: {W:.3f}% w/v")`
                : `nacl_needed = (0.009 * ${iVol || 100}) - (${dMass || 1} * ${eV || 0.2})\nprint(f"NaCl to Add: {nacl_needed:.3f} g")`}
              darkMode={darkMode}
              isPro={isPro}
              onRequestPro={onRequestPro}
              onSaveHistory={onSaveHistory}
            />
          </div>
        </div>
      )}

      {subTab === 'proof-spirit' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div className="flex gap-2">
              <button type="button" onClick={() => setProofMode('toProof')} className={`flex-1 py-2 rounded-xl text-xs font-bold cursor-pointer ${proofMode === 'toProof' ? 'bg-teal-600 text-white' : darkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>% v/v → Proof</button>
              <button type="button" onClick={() => setProofMode('toPct')} className={`flex-1 py-2 rounded-xl text-xs font-bold cursor-pointer ${proofMode === 'toPct' ? 'bg-teal-600 text-white' : darkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>O.P./U.P. → % v/v</button>
            </div>
            {proofMode === 'toProof' ? (
              <UnitInput label="Alcohol Strength (% v/v)" value={alcPct} onChange={setAlcPct} unit="% v/v" darkMode={darkMode} />
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <UnitInput label="Proof Degrees" value={proofDeg} onChange={setProofDeg} unit="°" darkMode={darkMode} />
                <div className="space-y-1.5">
                  <label className={`text-xs font-semibold uppercase ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>Type</label>
                  <select value={proofType} onChange={(e) => setProofType(e.target.value)} className={`w-full px-3 py-2.5 rounded-xl text-sm border outline-none ${darkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-white border-slate-300'}`}>
                    <option value="OP">Over Proof (O.P.)</option>
                    <option value="UP">Under Proof (U.P.)</option>
                  </select>
                </div>
              </div>
            )}
          </div>
          <div className="lg:col-span-7">
            <SolutionCard
              calcId="proof-spirit"
              reportTitle="Proof Spirit (IP)"
              formula={proofMode === 'toProof' ? 'Proof Strength = % v/v × 1.753  |  O.P. = Proof - 100' : '% v/v = (100 ± Proof Degrees) / 1.753'}
              steps={proofMode === 'toProof'
                ? (proofVal !== null ? [`Proof = ${aP} × 1.753 = ${fmt(proofVal, 2)}° Proof`, proofDiff >= 0 ? `${fmt(proofDiff, 2)}° O.P. (Over Proof)` : `${fmt(Math.abs(proofDiff), 2)}° U.P. (Under Proof)`] : [])
                : (backAlc !== null ? [`Total Proof = 100 ${proofType === 'OP' ? '+' : '-'} ${pD} = ${proofType === 'OP' ? 100 + pD : 100 - pD}°`, `% v/v = ${fmt(backAlc, 2)}% v/v`] : [])}
              answer={proofMode === 'toProof' ? (proofDiff !== null ? `${fmt(Math.abs(proofDiff), 2)}° ${proofDiff >= 0 ? 'O.P.' : 'U.P.'}` : null) : (backAlc !== null ? fmt(backAlc, 2) : null)}
              unit={proofMode === 'toProof' ? `(${fmt(proofVal, 1)}° Proof)` : '% v/v'}
              pythonCode={`alc_pct = ${aP || 70}\nproof = alc_pct * 1.753\nprint(f"{abs(proof-100):.2f}° {'O.P.' if proof >= 100 else 'U.P.'}")`}
              darkMode={darkMode}
              isPro={isPro}
              onRequestPro={onRequestPro}
              onSaveHistory={onSaveHistory}
            />
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// MODULE 3: PHARMACEUTICAL ANALYSIS (1st/2nd Yr)
// ============================================================================

function AnalysisModule({ darkMode, subTab, setSubTab, isPro, onRequestPro, onSaveHistory }) {
  const [concType, setConcType] = useState('M');
  const [mass, setMass] = useState('4');
  const [massUnit, setMassUnit] = useState('g');
  const [mw, setMw] = useState('40');
  const [nFactor, setNFactor] = useState('1');
  const [vol, setVol] = useState('1000');
  const [volUnit, setVolUnit] = useState('mL');

  const [pctType, setPctType] = useState('wv');
  const [soluteVal, setSoluteVal] = useState('5');
  const [soluteUnit, setSoluteUnit] = useState('g');
  const [totalVal, setTotalVal] = useState('100');
  const [totalUnit, setTotalUnit] = useState('mL');

  const [solveFor, setSolveFor] = useState('V1');
  const [c1, setC1] = useState('10');
  const [v1, setV1] = useState('25');
  const [c2, setC2] = useState('0.5');
  const [v2, setV2] = useState('500');

  const [bufType, setBufType] = useState('acid');
  const [pka, setPka] = useState('4.76');
  const [saltConc, setSaltConc] = useState('0.2');
  const [acidConc, setAcidConc] = useState('0.1');

  const tabs = [
    { id: 'molarity', label: 'Molarity / N / m' },
    { id: 'percent', label: '% w/v, w/w, v/v' },
    { id: 'dilution', label: 'Dilution (C1V1=C2V2)' },
    { id: 'buffer', label: 'Buffer pH' },
  ];

  const loadExample = () => {
    setMass('4'); setMassUnit('g'); setMw('40'); setNFactor('1'); setVol('1000'); setVolUnit('mL');
    setSoluteVal('5'); setTotalVal('100'); setC1('10'); setC2('0.5'); setV2('500'); setPka('4.76'); setSaltConc('0.2'); setAcidConc('0.1');
  };
  const reset = () => { setMass(''); setMw(''); setVol(''); setSoluteVal(''); setTotalVal(''); setC1(''); setC2(''); setV2(''); setPka(''); };

  // Molarity / Normality / Molality
  const mG = parseFloat(mass) > 0 ? toGrams(parseFloat(mass), massUnit) : NaN;
  const mwV = parseFloat(mw), nV = parseFloat(nFactor), vL = parseFloat(vol) > 0 ? toLiters(parseFloat(vol), volUnit) : NaN;
  const concAns = mG > 0 && mwV > 0 && vL > 0 ? (concType === 'N' ? (mG / (mwV / (nV || 1))) / vL : (mG / mwV) / vL) : null;

  // Percentage
  const sV = parseFloat(soluteVal), tV = parseFloat(totalVal);
  const sNorm = pctType === 'vv' ? toMilliLiters(sV, soluteUnit) : toGrams(sV, soluteUnit);
  const tNorm = pctType === 'ww' ? toGrams(tV, totalUnit) : toMilliLiters(tV, totalUnit);
  const pctAns = sNorm >= 0 && tNorm > 0 ? (sNorm / tNorm) * 100 : null;

  // Dilution
  const C1 = parseFloat(c1), V1 = parseFloat(v1), C2 = parseFloat(c2), V2 = parseFloat(v2);
  let dilAns = null, dilUnit = 'mL';
  if (solveFor === 'V1' && C1 > 0 && C2 > 0 && V2 > 0) { dilAns = (C2 * V2) / C1; dilUnit = 'mL'; }
  else if (solveFor === 'V2' && C1 > 0 && V1 > 0 && C2 > 0) { dilAns = (C1 * V1) / C2; dilUnit = 'mL'; }
  else if (solveFor === 'C1' && V1 > 0 && C2 > 0 && V2 > 0) { dilAns = (C2 * V2) / V1; dilUnit = 'M/N'; }
  else if (solveFor === 'C2' && C1 > 0 && V1 > 0 && V2 > 0) { dilAns = (C1 * V1) / V2; dilUnit = 'M/N'; }

  // Buffer pH
  const pkV = parseFloat(pka), scV = parseFloat(saltConc), acV = parseFloat(acidConc);
  const ratioLog = scV > 0 && acV > 0 ? Math.log10(scV / acV) : null;
  const bufPh = !isNaN(pkV) && ratioLog !== null ? (bufType === 'acid' ? pkV + ratioLog : 14 - (pkV + ratioLog)) : null;

  return (
    <div className="space-y-5">
      <SubTabBar tabs={tabs} active={subTab} onChange={setSubTab} darkMode={darkMode} />
      <CalcHeader title="Pharmaceutical Analysis Calculators" subtitle="1st/2nd Year B.Pharm · Molarity, Normality, % Strength, Dilution & Buffers" onExample={loadExample} onReset={reset} darkMode={darkMode} />

      {subTab === 'molarity' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div className="grid grid-cols-3 gap-2">
              {[{ id: 'M', l: 'Molarity (M)' }, { id: 'N', l: 'Normality (N)' }, { id: 'm', l: 'Molality (m)' }].map((t) => (
                <button key={t.id} type="button" onClick={() => setConcType(t.id)} className={`py-2 rounded-xl text-xs font-bold cursor-pointer ${concType === t.id ? 'bg-teal-600 text-white' : darkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>{t.l}</button>
              ))}
            </div>
            <UnitInput label="Solute Mass" value={mass} onChange={setMass} unit={massUnit} units={['g', 'mg', 'kg']} onUnitChange={setMassUnit} darkMode={darkMode} />
            <UnitInput label="Molecular Weight (MW)" value={mw} onChange={setMw} unit="g/mol" darkMode={darkMode} />
            {concType === 'N' && <UnitInput label="n-Factor (Valency)" value={nFactor} onChange={setNFactor} unit="eq/mol" hint="H2SO4 = 2" darkMode={darkMode} />}
            <UnitInput label={concType === 'm' ? 'Solvent Mass' : 'Solution Volume'} value={vol} onChange={setVol} unit={volUnit} units={concType === 'm' ? ['g', 'kg'] : ['mL', 'L']} onUnitChange={setVolUnit} darkMode={darkMode} />
          </div>
          <div className="lg:col-span-7">
            <SolutionCard
              calcId="molarity"
              reportTitle={concType === 'M' ? 'Molarity (M)' : concType === 'N' ? 'Normality (N)' : 'Molality (m)'}
              formula={concType === 'N' ? 'N = [Mass(g) / (MW / n)] / Volume(L)' : concType === 'm' ? 'm = [Mass(g) / MW] / Solvent(kg)' : 'M = [Mass(g) / MW] / Volume(L)'}
              steps={concAns !== null ? [`Moles = ${fmt(mG, 4)} / ${mwV} = ${fmt(mG / mwV, 4)} mol`, `Result = ${fmt(concAns, 4)} ${concType}`] : []}
              answer={concAns !== null ? fmt(concAns, 4) : null}
              unit={concType}
              pythonCode={`mass_g, mw, vol_L, n = ${fmt(mG || 4, 3)}, ${mwV || 40}, ${fmt(vL || 1, 3)}, ${nV || 1}\nconc = (mass_g / (mw / n)) / vol_L\nprint(f"Concentration: {conc:.4f} ${concType}")`}
              darkMode={darkMode}
              isPro={isPro}
              onRequestPro={onRequestPro}
              onSaveHistory={onSaveHistory}
            />
          </div>
        </div>
      )}

      {subTab === 'percent' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div className="grid grid-cols-3 gap-2">
              {[{ id: 'wv', l: '% w/v' }, { id: 'ww', l: '% w/w' }, { id: 'vv', l: '% v/v' }].map((t) => (
                <button key={t.id} type="button" onClick={() => { setPctType(t.id); setSoluteUnit(t.id === 'vv' ? 'mL' : 'g'); setTotalUnit(t.id === 'ww' ? 'g' : 'mL'); }} className={`py-2 rounded-xl text-xs font-bold cursor-pointer ${pctType === t.id ? 'bg-teal-600 text-white' : darkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>{t.l}</button>
              ))}
            </div>
            <UnitInput label="Solute Amount" value={soluteVal} onChange={setSoluteVal} unit={soluteUnit} units={pctType === 'vv' ? ['mL', 'L'] : ['g', 'mg', 'kg']} onUnitChange={setSoluteUnit} darkMode={darkMode} />
            <UnitInput label="Total Solution / Mixture" value={totalVal} onChange={setTotalVal} unit={totalUnit} units={pctType === 'ww' ? ['g', 'kg'] : ['mL', 'L']} onUnitChange={setTotalUnit} darkMode={darkMode} />
          </div>
          <div className="lg:col-span-7">
            <SolutionCard
              calcId="percent"
              reportTitle={`Percentage Strength (% ${pctType.replace('', '')})`}
              formula={`% ${pctType === 'wv' ? 'w/v' : pctType === 'ww' ? 'w/w' : 'v/v'} = (Solute / Total) × 100`}
              steps={pctAns !== null ? [`= (${fmt(sNorm, 3)} / ${fmt(tNorm, 3)}) × 100 = ${fmt(pctAns, 3)}%`] : []}
              answer={pctAns !== null ? fmt(pctAns, 3) : null}
              unit={`% ${pctType === 'wv' ? 'w/v' : pctType === 'ww' ? 'w/w' : 'v/v'}`}
              pythonCode={`pct = (${fmt(sNorm || 5, 2)} / ${fmt(tNorm || 100, 2)}) * 100\nprint(f"Strength: {pct:.3f}%")`}
              darkMode={darkMode}
              isPro={isPro}
              onRequestPro={onRequestPro}
              onSaveHistory={onSaveHistory}
            />
          </div>
        </div>
      )}

      {subTab === 'dilution' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div className="grid grid-cols-4 gap-1.5">
              {['V1', 'V2', 'C1', 'C2'].map((k) => (
                <button key={k} type="button" onClick={() => setSolveFor(k)} className={`py-2 rounded-xl text-xs font-bold cursor-pointer ${solveFor === k ? 'bg-teal-600 text-white' : darkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>Solve {k}</button>
              ))}
            </div>
            {solveFor !== 'C1' && <UnitInput label="Stock Conc (C1)" value={c1} onChange={setC1} unit="M/N/%" darkMode={darkMode} />}
            {solveFor !== 'V1' && <UnitInput label="Stock Volume (V1)" value={v1} onChange={setV1} unit="mL" darkMode={darkMode} />}
            {solveFor !== 'C2' && <UnitInput label="Final Conc (C2)" value={c2} onChange={setC2} unit="M/N/%" darkMode={darkMode} />}
            {solveFor !== 'V2' && <UnitInput label="Final Volume (V2)" value={v2} onChange={setV2} unit="mL" darkMode={darkMode} />}
          </div>
          <div className="lg:col-span-7">
            <SolutionCard
              calcId="dilution"
              reportTitle={`Stock Dilution — Solve for ${solveFor}`}
              formula="C1 × V1 = C2 × V2"
              steps={dilAns !== null ? [`${solveFor} = ${fmt(dilAns, 3)} ${dilUnit}`, solveFor === 'V1' && V2 > dilAns ? `Diluent to add = V2 - V1 = ${fmt(V2 - dilAns, 2)} mL` : ''].filter(Boolean) : []}
              answer={dilAns !== null ? fmt(dilAns, 3) : null}
              unit={dilUnit}
              pythonCode={`C1, C2, V2 = ${C1 || 10}, ${C2 || 0.5}, ${V2 || 500}\nV1 = (C2 * V2) / C1\nprint(f"Take {V1:.2f} mL stock + {V2 - V1:.2f} mL diluent")`}
              darkMode={darkMode}
              isPro={isPro}
              onRequestPro={onRequestPro}
              onSaveHistory={onSaveHistory}
            />
          </div>
        </div>
      )}

      {subTab === 'buffer' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div className="flex gap-2">
              <button type="button" onClick={() => setBufType('acid')} className={`flex-1 py-2 rounded-xl text-xs font-bold cursor-pointer ${bufType === 'acid' ? 'bg-teal-600 text-white' : darkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>Acidic Buffer (pKa)</button>
              <button type="button" onClick={() => setBufType('base')} className={`flex-1 py-2 rounded-xl text-xs font-bold cursor-pointer ${bufType === 'base' ? 'bg-teal-600 text-white' : darkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>Basic Buffer (pKb)</button>
            </div>
            <UnitInput label={bufType === 'acid' ? 'pKa Value' : 'pKb Value'} value={pka} onChange={setPka} unit="pK" darkMode={darkMode} />
            <UnitInput label="[Salt] Concentration" value={saltConc} onChange={setSaltConc} unit="M" darkMode={darkMode} />
            <UnitInput label={bufType === 'acid' ? '[Acid] Concentration' : '[Base] Concentration'} value={acidConc} onChange={setAcidConc} unit="M" darkMode={darkMode} />
          </div>
          <div className="lg:col-span-7">
            <SolutionCard
              calcId="buffer"
              reportTitle="Henderson-Hasselbalch Buffer pH"
              formula={bufType === 'acid' ? 'pH = pKa + log10([Salt] / [Acid])' : 'pOH = pKb + log10([Salt] / [Base])  |  pH = 14 - pOH'}
              steps={bufPh !== null ? [`log10(${scV} / ${acV}) = ${fmt(ratioLog, 4)}`, bufType === 'acid' ? `pH = ${pkV} + ${fmt(ratioLog, 4)} = ${fmt(bufPh, 3)}` : `pOH = ${fmt(pkV + ratioLog, 3)} → pH = 14 - pOH = ${fmt(bufPh, 3)}`] : []}
              answer={bufPh !== null ? fmt(bufPh, 3) : null}
              unit="pH"
              pythonCode={`import math\npka, salt, acid = ${pkV || 4.76}, ${scV || 0.2}, ${acV || 0.1}\nph = pka + math.log10(salt / acid)\nprint(f"Buffer pH: {ph:.3f}")`}
              darkMode={darkMode}
              isPro={isPro}
              onRequestPro={onRequestPro}
              onSaveHistory={onSaveHistory}
            />
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// MODULE 4: BIOPHARMACEUTICS & CLINICAL (3rd/4th Yr — PRO)
// ============================================================================

function ClinicalModule({ darkMode, subTab, setSubTab, isPro, onRequestPro, onSaveHistory }) {
  // PK Suite
  const [ke, setKe] = useState('0.173');
  const [doseMg, setDoseMg] = useState('500');
  const [c0, setC0] = useState('25');

  // PK Graph
  const [gC0, setGC0] = useState('50');
  const [gKe, setGKe] = useState('0.231');
  const [gScale, setGScale] = useState('linear');

  // Loading & Maintenance
  const [css, setCss] = useState('15');
  const [vdL, setVdL] = useState('35');
  const [clLh, setClLh] = useState('4.2');
  const [tau, setTau] = useState('8');
  const [bioF, setBioF] = useState('0.8');

  // IV Drip
  const [ivVol, setIvVol] = useState('500');
  const [ivHrs, setIvHrs] = useState('4');
  const [dropFactor, setDropFactor] = useState('20');

  // CrCl
  const [ptAge, setPtAge] = useState('62');
  const [ptWt, setPtWt] = useState('70');
  const [ptWtUnit, setPtWtUnit] = useState('kg');
  const [scr, setScr] = useState('1.4');
  const [sex, setSex] = useState('male');

  const tabs = [
    { id: 'pk-suite', label: 'PK (t½, Ke, Vd, CL)', pro: true },
    { id: 'pk-graph', label: 'PK Curve (SVG)', pro: true },
    { id: 'dosing', label: 'Loading & Maint.', pro: true },
    { id: 'iv-drip', label: 'IV Drip Rate', pro: true },
    { id: 'crcl', label: 'CrCl (Cockcroft)', pro: true },
  ];

  if (!isPro) {
    return (
      <div className="space-y-5">
        <SubTabBar tabs={tabs} active={subTab} onChange={setSubTab} darkMode={darkMode} />
        <div className={`rounded-3xl border p-8 text-center space-y-4 ${darkMode ? 'bg-slate-900 border-amber-500/30' : 'bg-white border-amber-300 shadow-sm'}`}>
          <div className="w-12 h-12 mx-auto rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-white flex items-center justify-center">
            <Lock className="w-6 h-6" />
          </div>
          <ProBadge locked />
          <h2 className="text-xl font-extrabold">Clinical & Biopharmaceutics Suite (PRO)</h2>
          <p className={`text-xs sm:text-sm max-w-md mx-auto ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
            Unlock Half-Life, Vd, Clearance, Pure SVG Linear/Semi-Log PK Curves, Loading/Maintenance Dose, IV Drip Rate, and Cockcroft-Gault CrCl.
          </p>
          <button type="button" onClick={() => onRequestPro('Clinical & Biopharmaceutics Suite')} className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer shadow-md">
            <Crown className="w-4 h-4" /> Unlock with Demo Pro Toggle or ₹79/Sem
          </button>
        </div>
      </div>
    );
  }

  // PK Suite math
  const keV = parseFloat(ke), dMg = parseFloat(doseMg), c0V = parseFloat(c0);
  const tHalf = keV > 0 ? 0.693 / keV : null;
  const vdCalc = dMg > 0 && c0V > 0 ? dMg / c0V : null;
  const clCalc = vdCalc && keV > 0 ? vdCalc * keV : null;

  // PK Graph points (Pure SVG)
  const gc0 = Math.max(1, parseFloat(gC0) || 50);
  const gke = Math.max(0.02, parseFloat(gKe) || 0.231);
  const gThalf = 0.693 / gke;
  const maxT = Math.min(48, Math.max(12, Math.ceil(gThalf * 5)));
  const svgW = 440, svgH = 210, padL = 46, padR = 16, padT = 18, padB = 32;
  const plotW = svgW - padL - padR, plotH = svgH - padT - padB;
  const minLog = Math.log10(Math.max(0.1, gc0 * Math.exp(-gke * maxT)));
  const maxLog = Math.log10(gc0);

  const pts = [];
  for (let i = 0; i <= 30; i++) {
    const t = (i / 30) * maxT;
    const cp = gc0 * Math.exp(-gke * t);
    const x = padL + (t / maxT) * plotW;
    const y = gScale === 'linear'
      ? padT + plotH - (cp / gc0) * plotH
      : padT + plotH - ((Math.log10(Math.max(0.1, cp)) - minLog) / Math.max(0.1, maxLog - minLog)) * plotH;
    pts.push(`${fmt(x, 1)},${fmt(y, 1)}`);
  }

  // Dosing math
  const cssV = parseFloat(css), vdV = parseFloat(vdL), clV = parseFloat(clLh), tauV = parseFloat(tau), fV = parseFloat(bioF);
  const dl = cssV > 0 && vdV > 0 && fV > 0 && fV <= 1 ? (cssV * vdV) / fV : null;
  const dm = cssV > 0 && clV > 0 && tauV > 0 && fV > 0 && fV <= 1 ? (cssV * clV * tauV) / fV : null;

  // IV Drip math
  const ivV = parseFloat(ivVol), ivH = parseFloat(ivHrs), dfV = parseFloat(dropFactor);
  const mlHr = ivV > 0 && ivH > 0 ? ivV / ivH : null;
  const gttMin = ivV > 0 && ivH > 0 && dfV > 0 ? (ivV * dfV) / (ivH * 60) : null;

  // CrCl math
  const ageV = parseFloat(ptAge), wtKgV = parseFloat(ptWt) > 0 ? toKg(parseFloat(ptWt), ptWtUnit) : NaN, scrV = parseFloat(scr);
  const crclVal = ageV > 0 && ageV < 130 && wtKgV > 0 && scrV > 0 ? (((140 - ageV) * wtKgV) / (72 * scrV)) * (sex === 'female' ? 0.85 : 1) : null;
  const ckdStage = crclVal === null ? '' : crclVal >= 90 ? 'Normal (Stage 1)' : crclVal >= 60 ? 'Mild Decrease (Stage 2)' : crclVal >= 30 ? 'Moderate CKD (Stage 3)' : crclVal >= 15 ? 'Severe CKD (Stage 4)' : 'Kidney Failure (Stage 5)';

  return (
    <div className="space-y-5">
      <SubTabBar tabs={tabs} active={subTab} onChange={setSubTab} darkMode={darkMode} />
      <CalcHeader title="Biopharmaceutics & Clinical Suite" subtitle="3rd/4th Year B.Pharm · Pharmacokinetics, Dosing & Renal Clearance" badge={<ProBadge />} darkMode={darkMode} />

      {subTab === 'pk-suite' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-4">
            <UnitInput label="Elimination Rate Constant (Ke)" value={ke} onChange={setKe} unit="hr⁻¹" darkMode={darkMode} />
            <UnitInput label="IV Bolus Dose" value={doseMg} onChange={setDoseMg} unit="mg" darkMode={darkMode} />
            <UnitInput label="Initial Plasma Conc (C0)" value={c0} onChange={setC0} unit="mg/L" darkMode={darkMode} />
          </div>
          <div className="lg:col-span-7">
            <SolutionCard
              calcId="pk-suite"
              reportTitle="PK Parameters (t½, Vd, CL)"
              formula="t½ = 0.693 / Ke  |  Vd = Dose / C0  |  CL = Vd × Ke"
              steps={tHalf !== null ? [`Half-life (t½) = 0.693 / ${keV} = ${fmt(tHalf, 2)} hr`, vdCalc ? `Vd = ${dMg} / ${c0V} = ${fmt(vdCalc, 2)} L` : '', clCalc ? `Clearance (CL) = ${fmt(vdCalc, 2)} × ${keV} = ${fmt(clCalc, 2)} L/hr` : ''].filter(Boolean) : []}
              answer={tHalf !== null ? fmt(tHalf, 2) : null}
              unit={`hr (Vd: ${fmt(vdCalc, 1)} L | CL: ${fmt(clCalc, 2)} L/hr)`}
              pythonCode={`ke, dose, c0 = ${keV || 0.173}, ${dMg || 500}, ${c0V || 25}\nt_half = 0.693 / ke\nvd = dose / c0\ncl = vd * ke\nprint(f"t1/2={t_half:.2f}h, Vd={vd:.2f}L, CL={cl:.2f}L/h")`}
              darkMode={darkMode}
              isPro={isPro}
              onRequestPro={onRequestPro}
              onSaveHistory={onSaveHistory}
            />
          </div>
        </div>
      )}

      {subTab === 'pk-graph' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div className="flex gap-2">
              <button type="button" onClick={() => setGScale('linear')} className={`flex-1 py-2 rounded-xl text-xs font-bold cursor-pointer ${gScale === 'linear' ? 'bg-teal-600 text-white' : darkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>Linear Scale</button>
              <button type="button" onClick={() => setGScale('semilog')} className={`flex-1 py-2 rounded-xl text-xs font-bold cursor-pointer ${gScale === 'semilog' ? 'bg-teal-600 text-white' : darkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>Semi-Log Scale</button>
            </div>
            <UnitInput label="Initial Conc (C0)" value={gC0} onChange={setGC0} unit="mg/L" darkMode={darkMode} />
            <UnitInput label="Elimination Rate (Ke)" value={gKe} onChange={setGKe} unit="hr⁻¹" darkMode={darkMode} />
          </div>
          <div className="lg:col-span-7">
            <SolutionCard
              calcId="pk-graph"
              reportTitle={`PK Concentration-Time Curve (${gScale})`}
              formula="Cp(t) = C0 · e^(-Ke · t)  |  AUC(0→∞) = C0 / Ke"
              steps={[`t½ = 0.693 / ${gke} = ${fmt(gThalf, 2)} hr`, `AUC(0→∞) = ${gc0} / ${gke} = ${fmt(gc0 / gke, 2)} mg·hr/L`, `Cp at 1 t½ = ${fmt(gc0 / 2, 2)} mg/L | at 2 t½ = ${fmt(gc0 / 4, 2)} mg/L`]}
              answer={fmt(gThalf, 2)}
              unit={`hr (AUC: ${fmt(gc0 / gke, 1)} mg·hr/L)`}
              pythonCode={`import math\nc0, ke = ${gc0}, ${gke}\nfor t in [0, 2, 4, 8, 12]:\n    print(f"t={t}h -> Cp={c0*math.exp(-ke*t):.2f} mg/L")`}
              extra={
                <div className={`rounded-xl p-3 border ${darkMode ? 'bg-slate-800/80 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                  <p className="text-[11px] font-bold uppercase text-teal-500 mb-2">Interactive Pure SVG PK Curve ({gScale === 'linear' ? 'Linear' : 'Semi-Log'})</p>
                  <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-auto">
                    <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke={darkMode ? '#475569' : '#94a3b8'} strokeWidth="1.5" />
                    <line x1={padL} y1={padT + plotH} x2={padL + plotW} y2={padT + plotH} stroke={darkMode ? '#475569' : '#94a3b8'} strokeWidth="1.5" />
                    {[1, 2, 3].map((k) => {
                      const tx = padL + ((k * gThalf) / maxT) * plotW;
                      return tx < padL + plotW ? (
                        <g key={k}>
                          <line x1={tx} y1={padT} x2={tx} y2={padT + plotH} stroke="#f59e0b" strokeDasharray="3 3" strokeWidth="1" />
                          <text x={tx} y={padT + plotH + 14} textAnchor="middle" fontSize="9" fill="#f59e0b">{k}t½</text>
                        </g>
                      ) : null;
                    })}
                    <polyline fill="none" stroke="#14b8a6" strokeWidth="2.5" points={pts.join(' ')} />
                    <text x={padL - 6} y={padT + 8} textAnchor="end" fontSize="9" fill={darkMode ? '#cbd5e1' : '#475569'}>{fmt(gc0, 0)}</text>
                    <text x={padL + plotW / 2} y={svgH - 4} textAnchor="middle" fontSize="10" fill={darkMode ? '#94a3b8' : '#64748b'}>Time (hours)</text>
                  </svg>
                </div>
              }
              darkMode={darkMode}
              isPro={isPro}
              onRequestPro={onRequestPro}
              onSaveHistory={onSaveHistory}
            />
          </div>
        </div>
      )}

      {subTab === 'dosing' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-3">
            <UnitInput label="Target Css" value={css} onChange={setCss} unit="mg/L" darkMode={darkMode} />
            <UnitInput label="Volume of Distribution (Vd)" value={vdL} onChange={setVdL} unit="L" darkMode={darkMode} />
            <UnitInput label="Clearance (CL)" value={clLh} onChange={setClLh} unit="L/hr" darkMode={darkMode} />
            <UnitInput label="Dosing Interval (τ)" value={tau} onChange={setTau} unit="hr" darkMode={darkMode} />
            <UnitInput label="Bioavailability (F)" value={bioF} onChange={setBioF} unit="0–1" hint="IV = 1.0" darkMode={darkMode} />
          </div>
          <div className="lg:col-span-7">
            <SolutionCard
              calcId="dosing"
              reportTitle="Loading & Maintenance Dose"
              formula="DL = (Css × Vd) / F  |  DM = (Css × CL × τ) / F"
              steps={dl !== null && dm !== null ? [`DL = (${cssV} × ${vdV}) / ${fV} = ${fmt(dl, 1)} mg`, `DM = (${cssV} × ${clV} × ${tauV}) / ${fV} = ${fmt(dm, 1)} mg every ${tauV} hr`] : []}
              answer={dl !== null ? `${fmt(dl, 1)} / ${fmt(dm, 1)}` : null}
              unit="mg (DL / DM)"
              pythonCode={`css, vd, cl, tau, F = ${cssV || 15}, ${vdV || 35}, ${clV || 4.2}, ${tauV || 8}, ${fV || 0.8}\ndl, dm = (css * vd) / F, (css * cl * tau) / F\nprint(f"Loading: {dl:.1f} mg | Maintenance: {dm:.1f} mg")`}
              darkMode={darkMode}
              isPro={isPro}
              onRequestPro={onRequestPro}
              onSaveHistory={onSaveHistory}
            />
          </div>
        </div>
      )}

      {subTab === 'iv-drip' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-4">
            <UnitInput label="Infusion Volume" value={ivVol} onChange={setIvVol} unit="mL" darkMode={darkMode} />
            <UnitInput label="Infusion Time" value={ivHrs} onChange={setIvHrs} unit="hours" darkMode={darkMode} />
            <UnitInput label="Drop Factor" value={dropFactor} onChange={setDropFactor} unit="gtt/mL" darkMode={darkMode} />
            <div className="flex flex-wrap gap-1.5">
              {[{ l: 'Macro 10', v: '10' }, { l: 'Macro 15', v: '15' }, { l: 'Macro 20', v: '20' }, { l: 'Micro 60', v: '60' }].map((p) => (
                <button key={p.v} type="button" onClick={() => setDropFactor(p.v)} className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${dropFactor === p.v ? 'bg-teal-600 text-white' : darkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>{p.l}</button>
              ))}
            </div>
          </div>
          <div className="lg:col-span-7">
            <SolutionCard
              calcId="iv-drip"
              reportTitle="IV Drip Rate"
              formula="drops/min = (Volume_mL × Drop Factor) / (Time_hr × 60)"
              steps={gttMin !== null ? [`Pump Rate = ${ivV} / ${ivH} = ${fmt(mlHr, 1)} mL/hr`, `Drip Rate = (${ivV} × ${dfV}) / (${ivH} × 60) = ${fmt(gttMin, 1)} → ${Math.round(gttMin)} drops/min`] : []}
              answer={gttMin !== null ? Math.round(gttMin).toString() : null}
              unit={`drops/min (${fmt(mlHr, 1)} mL/hr)`}
              pythonCode={`vol, hrs, df = ${ivV || 500}, ${ivH || 4}, ${dfV || 20}\nprint(f"Rate: {vol/hrs:.1f} mL/hr | {round((vol*df)/(hrs*60))} drops/min")`}
              darkMode={darkMode}
              isPro={isPro}
              onRequestPro={onRequestPro}
              onSaveHistory={onSaveHistory}
            />
          </div>
        </div>
      )}

      {subTab === 'crcl' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div className="flex gap-2">
              <button type="button" onClick={() => setSex('male')} className={`flex-1 py-2 rounded-xl text-xs font-bold cursor-pointer ${sex === 'male' ? 'bg-teal-600 text-white' : darkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>Male (×1.0)</button>
              <button type="button" onClick={() => setSex('female')} className={`flex-1 py-2 rounded-xl text-xs font-bold cursor-pointer ${sex === 'female' ? 'bg-teal-600 text-white' : darkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>Female (×0.85)</button>
            </div>
            <UnitInput label="Patient Age" value={ptAge} onChange={setPtAge} unit="yrs" darkMode={darkMode} />
            <UnitInput label="Body Weight" value={ptWt} onChange={setPtWt} unit={ptWtUnit} units={['kg', 'lbs']} onUnitChange={setPtWtUnit} darkMode={darkMode} />
            <UnitInput label="Serum Creatinine (SCr)" value={scr} onChange={setScr} unit="mg/dL" darkMode={darkMode} />
          </div>
          <div className="lg:col-span-7">
            <SolutionCard
              calcId="crcl"
              reportTitle="Creatinine Clearance (Cockcroft-Gault)"
              formula="CrCl = [(140 - Age) × Weight_kg] / (72 × SCr)  [× 0.85 if Female]"
              steps={crclVal !== null ? [`CrCl = [(140 - ${ageV}) × ${fmt(wtKgV, 1)}] / (72 × ${scrV})${sex === 'female' ? ' × 0.85' : ''}`, `CrCl = ${fmt(crclVal, 1)} mL/min · ${ckdStage}`] : []}
              answer={crclVal !== null ? fmt(crclVal, 1) : null}
              unit={`mL/min (${ckdStage})`}
              pythonCode={`age, wt_kg, scr, female = ${ageV || 62}, ${fmt(wtKgV || 70, 1)}, ${scrV || 1.4}, ${sex === 'female' ? 'True' : 'False'}\ncrcl = (((140 - age) * wt_kg) / (72 * scr)) * (0.85 if female else 1.0)\nprint(f"CrCl: {crcl:.1f} mL/min")`}
              darkMode={darkMode}
              isPro={isPro}
              onRequestPro={onRequestPro}
              onSaveHistory={onSaveHistory}
            />
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// TAB 2: LAB ASSISTANT (BURETTE TITRATION + 26 IP REAGENT RECIPE MAKER)
// ============================================================================

const TITRATION_PRESETS = [
  { id: 'aspirin', name: 'Assay of Aspirin IP', titrant: '0.5N NaOH (Back Titration)', actualN: '0.5', nominalN: '0.5', sampleWt: '1.5', wtUnit: 'g', eqFactor: '0.04504', eqUnit: 'g', ipMin: 99.5, ipMax: 100.5, t1: ['0.0', '33.2'], t2: ['0.0', '33.3'], t3: ['0.0', '33.3'] },
  { id: 'nacl', name: 'Assay of Sodium Chloride IP', titrant: '0.1N AgNO3', actualN: '0.1', nominalN: '0.1', sampleWt: '0.15', wtUnit: 'g', eqFactor: '0.005844', eqUnit: 'g', ipMin: 99.0, ipMax: 100.5, t1: ['0.0', '25.5'], t2: ['0.0', '25.6'], t3: ['0.0', '25.6'] },
  { id: 'boric', name: 'Assay of Boric Acid IP', titrant: '1N NaOH', actualN: '1.0', nominalN: '1.0', sampleWt: '2.0', wtUnit: 'g', eqFactor: '0.06183', eqUnit: 'g', ipMin: 99.5, ipMax: 100.5, t1: ['0.0', '32.2'], t2: ['0.0', '32.3'], t3: ['0.0', '32.3'] },
  { id: 'feso4', name: 'Assay of Ferrous Sulphate IP', titrant: '0.1N KMnO4', actualN: '0.1', nominalN: '0.1', sampleWt: '0.5', wtUnit: 'g', eqFactor: '0.0278', eqUnit: 'g', ipMin: 98.0, ipMax: 103.0, t1: ['0.0', '17.9'], t2: ['0.0', '18.0'], t3: ['0.0', '18.0'] },
  { id: 'paracetamol', name: 'Assay of Paracetamol IP', titrant: '0.1N Ceric Ammonium Sulphate', actualN: '0.1', nominalN: '0.1', sampleWt: '0.3', wtUnit: 'g', eqFactor: '0.00756', eqUnit: 'g', ipMin: 99.0, ipMax: 101.0, t1: ['0.0', '39.5'], t2: ['0.0', '39.6'], t3: ['0.0', '39.6'] },
];

const IP_REAGENTS_DB = [
  { id: 'naoh-01', free: true, cat: 'Volumetric', name: '0.1N Sodium Hydroxide (NaOH)', mw: 'MW 40.00', ingredients: [{ item: 'NaOH Pellets (AR)', perL: 4.0, unit: 'g' }], storage: 'Airtight HDPE bottle with soda-lime tube.', steps: 'Dissolve NaOH pellets in CO2-free distilled water, cool, q.s. to volume, standardize against KHP.' },
  { id: 'hcl-01', free: true, cat: 'Volumetric', name: '0.1N Hydrochloric Acid (HCl)', mw: 'Conc. ~11.8N', ingredients: [{ item: 'Conc. HCl (37% w/w)', perL: 8.5, unit: 'mL' }], storage: 'Tightly closed glass bottle.', steps: 'Add conc. HCl slowly to half-filled flask of water, cool, q.s., standardize against anhydrous Na2CO3.' },
  { id: 'kmno4-01', cat: 'Volumetric', name: '0.1N Potassium Permanganate (KMnO4)', mw: 'Eq.Wt 31.61', ingredients: [{ item: 'KMnO4 Crystals', perL: 3.2, unit: 'g' }], storage: 'Amber glass bottle away from light.', steps: 'Dissolve in water, heat 1 hr on water bath, filter through glass wool, q.s., standardize with 0.1N oxalic acid.' },
  { id: 'edta-005', cat: 'Volumetric', name: '0.05M Disodium EDTA', mw: 'MW 372.24', ingredients: [{ item: 'Disodium EDTA Dihydrate', perL: 18.61, unit: 'g' }], storage: 'Polyethylene bottle.', steps: 'Dissolve in warm distilled water, cool, q.s., standardize against CaCO3 using Eriochrome Black T.' },
  { id: 'agno3-01', cat: 'Volumetric', name: '0.1N Silver Nitrate (AgNO3)', mw: 'MW 169.87', ingredients: [{ item: 'Silver Nitrate (AR)', perL: 16.99, unit: 'g' }], storage: 'Amber bottle away from sunlight.', steps: 'Dissolve in chloride-free water, q.s., standardize against pure NaCl (Mohr method).' },
  { id: 'h2so4-01', cat: 'Volumetric', name: '0.1N Sulphuric Acid (H2SO4)', mw: 'Eq.Wt 49.04', ingredients: [{ item: 'Conc. H2SO4 (98%)', perL: 2.8, unit: 'mL' }], storage: 'Glass bottle.', steps: 'Add conc. H2SO4 drop-wise to cold water (never water to acid), cool, q.s., standardize with Na2CO3.' },
  { id: 'oxalic-01', cat: 'Volumetric', name: '0.1N Oxalic Acid (Primary Std)', mw: 'Eq.Wt 63.03', ingredients: [{ item: 'Oxalic Acid Dihydrate (AR)', perL: 6.303, unit: 'g' }], storage: 'Tightly closed glass bottle.', steps: 'Weigh AR oxalic acid accurately, dissolve in distilled water, q.s. to volume.' },
  { id: 'thio-01', cat: 'Volumetric', name: '0.1N Sodium Thiosulphate (Na2S2O3)', mw: 'MW 248.18', ingredients: [{ item: 'Na2S2O3·5H2O', perL: 24.82, unit: 'g' }, { item: 'Anhydrous Na2CO3', perL: 0.2, unit: 'g' }], storage: 'Amber bottle.', steps: 'Dissolve in freshly boiled & cooled distilled water, q.s., standardize against K2Cr2O7.' },
  { id: 'iodine-01', cat: 'Volumetric', name: '0.1N Iodine Solution (I2)', mw: 'Eq.Wt 126.9', ingredients: [{ item: 'Iodine (resublimed)', perL: 12.69, unit: 'g' }, { item: 'Potassium Iodide (KI)', perL: 36.0, unit: 'g' }], storage: 'Amber glass-stoppered bottle.', steps: 'Dissolve KI in minimal water, add I2 until dissolved, q.s., standardize against Na2S2O3.' },
  { id: 'k2cr2o7-01', cat: 'Volumetric', name: '0.1N Potassium Dichromate (K2Cr2O7)', mw: 'Eq.Wt 49.03', ingredients: [{ item: 'K2Cr2O7 (dried 120°C)', perL: 4.903, unit: 'g' }], storage: 'Glass-stoppered bottle.', steps: 'Dry at 120°C for 2 hrs, cool in desiccator, weigh accurately, dissolve in water, q.s.' },
  { id: 'hclo4-01', cat: 'Volumetric', name: '0.1N Perchloric Acid (Non-Aqueous)', mw: 'MW 100.46', ingredients: [{ item: '70% Perchloric Acid', perL: 8.5, unit: 'mL' }, { item: 'Acetic Anhydride', perL: 30.0, unit: 'mL' }, { item: 'Glacial Acetic Acid', perL: 960.0, unit: 'mL' }], storage: 'Dry glass bottle; stand 24 hrs.', steps: 'Mix HClO4 with glacial acetic acid, add acetic anhydride slowly with cooling, q.s., standardize with KHP.' },
  { id: 'nh4scn-01', cat: 'Volumetric', name: '0.1N Ammonium Thiocyanate (NH4SCN)', mw: 'MW 76.12', ingredients: [{ item: 'Ammonium Thiocyanate', perL: 7.612, unit: 'g' }], storage: 'Glass bottle.', steps: 'Dissolve in distilled water, q.s., standardize against 0.1N AgNO3 using ferric alum (Volhard).' },
  { id: 'fehling-a', cat: 'Qualitative', name: "Fehling's Solution A", mw: 'Reducing Sugar', ingredients: [{ item: 'CuSO4·5H2O', perL: 69.28, unit: 'g' }, { item: 'Conc. H2SO4', perL: 1.0, unit: 'mL' }], storage: 'Glass bottle; mix 1:1 with B before use.', steps: 'Dissolve CuSO4 in water, add conc. H2SO4, q.s. to volume.' },
  { id: 'fehling-b', cat: 'Qualitative', name: "Fehling's Solution B", mw: 'Reducing Sugar', ingredients: [{ item: 'Rochelle Salt', perL: 346.0, unit: 'g' }, { item: 'NaOH Pellets', perL: 100.0, unit: 'g' }], storage: 'Polyethylene bottle.', steps: 'Dissolve Rochelle salt and NaOH in distilled water, cool, q.s.' },
  { id: 'benedict', cat: 'Qualitative', name: "Benedict's Reagent", mw: 'Reducing Sugar', ingredients: [{ item: 'Sodium Citrate', perL: 173.0, unit: 'g' }, { item: 'Anhydrous Na2CO3', perL: 100.0, unit: 'g' }, { item: 'CuSO4·5H2O', perL: 17.3, unit: 'g' }], storage: 'Stable indefinitely.', steps: 'Dissolve citrate & carbonate in 800 mL warm water, add CuSO4 solution with stirring, q.s.' },
  { id: 'mayer', cat: 'Qualitative', name: "Mayer's Reagent (Alkaloids)", mw: 'K2HgI4', ingredients: [{ item: 'Mercuric Chloride (HgCl2)', perL: 13.58, unit: 'g' }, { item: 'Potassium Iodide (KI)', perL: 50.0, unit: 'g' }], storage: 'Toxic — amber bottle.', steps: 'Dissolve HgCl2 and KI separately in water, combine, and q.s. to volume.' },
  { id: 'dragendorff', cat: 'Qualitative', name: "Dragendorff's Reagent", mw: 'Alkaloids', ingredients: [{ item: 'Bismuth Subnitrate', perL: 8.0, unit: 'g' }, { item: 'Conc. HNO3', perL: 20.0, unit: 'mL' }, { item: 'KI', perL: 27.2, unit: 'g' }], storage: 'Amber bottle.', steps: 'Dissolve bismuth subnitrate in HNO3, mix with KI solution, decant orange liquid, q.s.' },
  { id: 'wagner', cat: 'Qualitative', name: "Wagner's Reagent", mw: 'Alkaloids', ingredients: [{ item: 'Iodine', perL: 12.7, unit: 'g' }, { item: 'KI', perL: 20.0, unit: 'g' }], storage: 'Amber bottle.', steps: 'Dissolve KI in water, add iodine until dissolved, q.s.' },
  { id: 'hager', cat: 'Qualitative', name: "Hager's Reagent", mw: 'Picric Acid', ingredients: [{ item: 'Picric Acid', perL: 10.0, unit: 'g' }], storage: 'Keep moist/in solution.', steps: 'Dissolve picric acid in warm water to make saturated (~1% w/v) solution, filter.' },
  { id: 'molisch', cat: 'Qualitative', name: "Molisch's Reagent", mw: 'Carbohydrates', ingredients: [{ item: 'α-Naphthol', perL: 50.0, unit: 'g' }, { item: '95% Ethanol', perL: 1000.0, unit: 'mL' }], storage: 'Amber bottle.', steps: 'Dissolve α-naphthol in 95% ethanol and q.s.' },
  { id: 'biuret', cat: 'Qualitative', name: 'Biuret Reagent (Proteins)', mw: 'Peptide Bonds', ingredients: [{ item: 'CuSO4·5H2O', perL: 1.5, unit: 'g' }, { item: 'Rochelle Salt', perL: 6.0, unit: 'g' }, { item: '10% NaOH', perL: 300.0, unit: 'mL' }], storage: 'Polyethylene bottle.', steps: 'Dissolve CuSO4 and Rochelle salt in 500 mL water, add 10% NaOH, q.s.' },
  { id: 'ninhydrin', cat: 'Qualitative', name: 'Ninhydrin Reagent 0.2%', mw: 'Amino Acids', ingredients: [{ item: 'Ninhydrin', perL: 2.0, unit: 'g' }, { item: 'Acetone / Ethanol', perL: 1000.0, unit: 'mL' }], storage: 'Refrigerated amber bottle.', steps: 'Dissolve ninhydrin in acetone or 95% ethanol, q.s.' },
  { id: 'phenolphthalein', cat: 'Indicators & Buffers', name: 'Phenolphthalein Indicator (1%)', mw: 'pH 8.3–10.0', ingredients: [{ item: 'Phenolphthalein', perL: 10.0, unit: 'g' }, { item: '95% Ethanol', perL: 600.0, unit: 'mL' }], storage: 'Dropper bottle.', steps: 'Dissolve in 95% ethanol and dilute to volume with water.' },
  { id: 'methyl-orange', cat: 'Indicators & Buffers', name: 'Methyl Orange Indicator (0.1%)', mw: 'pH 3.1–4.4', ingredients: [{ item: 'Methyl Orange', perL: 1.0, unit: 'g' }], storage: 'Dropper bottle.', steps: 'Dissolve in warm distilled water, cool, filter, q.s.' },
  { id: 'starch', cat: 'Indicators & Buffers', name: 'Starch Indicator (1% w/v)', mw: 'Iodometry', ingredients: [{ item: 'Soluble Starch', perL: 10.0, unit: 'g' }, { item: 'Salicylic Acid', perL: 1.0, unit: 'g' }], storage: 'Prepare fresh weekly.', steps: 'Make cold paste, pour into boiling water, boil 2 min, cool, add salicylic acid.' },
  { id: 'pbs-74', cat: 'Indicators & Buffers', name: 'Phosphate Buffer pH 7.4 (IP)', mw: 'Dissolution', ingredients: [{ item: 'KH2PO4', perL: 6.805, unit: 'g' }, { item: 'NaOH Pellets', perL: 1.564, unit: 'g' }], storage: 'Store at 2–8°C.', steps: 'Dissolve in 800 mL water, adjust pH to 7.40 ± 0.05 with pH meter, q.s.' },
];

function LabAssistantTab({ darkMode, isPro, onRequestPro }) {
  const [sub, setSub] = useState('burette');
  const [expName, setExpName] = useState('Assay of Aspirin IP');
  const [titrantName, setTitrantName] = useState('0.5N NaOH (Back Titration)');
  const [trials, setTrials] = useState([{ id: 1, init: '0.0', final: '33.2' }, { id: 2, init: '0.0', final: '33.3' }, { id: 3, init: '0.0', final: '33.3' }]);
  const [actualN, setActualN] = useState('0.5');
  const [nominalN, setNominalN] = useState('0.5');
  const [sampleWt, setSampleWt] = useState('1.5');
  const [wtUnit, setWtUnit] = useState('g');
  const [eqFactor, setEqFactor] = useState('0.04504');
  const [eqUnit, setEqUnit] = useState('g');
  const [ipRange, setIpRange] = useState([99.5, 100.5]);
  const [copiedRecord, setCopiedRecord] = useState(false);

  const [reagentSearch, setReagentSearch] = useState('');
  const [reagentCat, setReagentCat] = useState('All');
  const [selectedReagentId, setSelectedReagentId] = useState('naoh-01');
  const [flaskVol, setFlaskVol] = useState(250);

  const loadPreset = (p) => {
    setExpName(p.name); setTitrantName(p.titrant); setActualN(p.actualN); setNominalN(p.nominalN);
    setSampleWt(p.sampleWt); setWtUnit(p.wtUnit); setEqFactor(p.eqFactor); setEqUnit(p.eqUnit);
    setIpRange([p.ipMin, p.ipMax]);
    setTrials([{ id: 1, init: p.t1[0], final: p.t1[1] }, { id: 2, init: p.t2[0], final: p.t2[1] }, { id: 3, init: p.t3[0], final: p.t3[1] }]);
  };

  const vols = trials.map((t) => {
    const i = parseFloat(t.init), f = parseFloat(t.final);
    return !isNaN(i) && !isNaN(f) && f >= i ? Number((f - i).toFixed(2)) : null;
  });

  const validVols = vols.map((v, idx) => ({ v, idx })).filter((x) => x.v !== null && x.v > 0);
  let concordant = null, concordantNote = '', concordantIndices = [];

  if (validVols.length >= 2) {
    let pair = null;
    for (let a = 0; a < validVols.length && !pair; a++) {
      for (let b = a + 1; b < validVols.length; b++) {
        if (Math.abs(validVols[a].v - validVols[b].v) <= 0.1001) { pair = validVols[a]; break; }
      }
    }
    if (pair) {
      const m = validVols.filter((x) => Math.abs(x.v - pair.v) <= 0.1001);
      concordantIndices = m.map((x) => x.idx);
      concordant = m.reduce((s, x) => s + x.v, 0) / m.length;
      concordantNote = `Concordant across Trial(s) ${m.map((x) => x.idx + 1).join(' & ')} (Δ ≤ 0.1 mL)`;
    } else {
      concordantIndices = validVols.map((x) => x.idx);
      concordant = validVols.reduce((s, x) => s + x.v, 0) / validVols.length;
      concordantNote = 'Mean of valid trials used';
    }
  } else if (validVols.length === 1) {
    concordant = validVols[0].v;
    concordantIndices = [validVols[0].idx];
    concordantNote = 'Single valid trial';
  }

  const nAct = parseFloat(actualN), nNom = parseFloat(nominalN), sWt = parseFloat(sampleWt), eqF = parseFloat(eqFactor);
  const sWtGrams = wtUnit === 'mg' ? sWt / 1000 : sWt;
  const eqGrams = eqUnit === 'mg' ? eqF / 1000 : eqF;
  const assayValid = concordant !== null && nAct > 0 && nNom > 0 && sWtGrams > 0 && eqGrams > 0;
  const purityPct = assayValid ? ((concordant * nAct * eqGrams) / (nNom * sWtGrams)) * 100 : null;

  const copyRecord = () => {
    const txt = `EXPERIMENT: ${expName}\nTITRANT: ${titrantName}\nTrial 1: ${vols[0]} mL | Trial 2: ${vols[1]} mL | Trial 3: ${vols[2]} mL\nCONCORDANT READING: ${fmt(concordant, 2)} mL\nRESULT: % Purity = ${fmt(purityPct, 2)}% w/w`;
    safeCopy(txt, () => { setCopiedRecord(true); setTimeout(() => setCopiedRecord(false), 1800); });
  };

  const filteredReagents = IP_REAGENTS_DB.filter((r) => (reagentCat === 'All' || r.cat === reagentCat) && r.name.toLowerCase().includes(reagentSearch.toLowerCase()));
  const activeReagent = IP_REAGENTS_DB.find((r) => r.id === selectedReagentId) || IP_REAGENTS_DB[0];
  const reagentLocked = !isPro && !activeReagent.free;

  return (
    <div className="space-y-5">
      <div className="no-print flex flex-wrap gap-2">
        <button type="button" onClick={() => setSub('burette')} className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${sub === 'burette' ? 'bg-teal-600 text-white' : darkMode ? 'bg-slate-800 text-slate-300' : 'bg-white border border-slate-200 text-slate-600'}`}>
          <FileText className="w-3.5 h-3.5" /> Burette & Titration Auto-Generator
        </button>
        <button type="button" onClick={() => setSub('reagent')} className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${sub === 'reagent' ? 'bg-teal-600 text-white' : darkMode ? 'bg-slate-800 text-slate-300' : 'bg-white border border-slate-200 text-slate-600'}`}>
          <FlaskConical className="w-3.5 h-3.5" /> IP Lab Reagent Maker ({IP_REAGENTS_DB.length}) <ProBadge small locked={!isPro} />
        </button>
      </div>

      {sub === 'burette' ? (
        <div className="space-y-5">
          <div className="no-print flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold uppercase opacity-60 mr-1">IP Presets:</span>
            {TITRATION_PRESETS.map((p) => (
              <button key={p.id} type="button" onClick={() => loadPreset(p)} className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${expName === p.name ? 'bg-emerald-600 text-white border-emerald-600' : darkMode ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-white border-slate-200 text-slate-700'}`}>
                {p.name.replace('Assay of ', '').replace(' IP', '')}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-6 space-y-4 no-print">
              <div className={`rounded-2xl border p-4 space-y-2.5 ${darkMode ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'}`}>
                <p className="text-xs font-bold uppercase text-teal-500">Burette Readings (3 Trials)</p>
                {trials.map((t, idx) => (
                  <div key={t.id} className={`grid grid-cols-12 gap-2 items-center p-1.5 rounded-xl ${concordantIndices.includes(idx) ? (darkMode ? 'bg-emerald-950/40' : 'bg-emerald-50') : ''}`}>
                    <div className="col-span-2 text-xs font-bold">#{t.id}</div>
                    <div className="col-span-3">
                      <input type="number" step="0.1" value={t.init} onChange={(e) => setTrials((p) => p.map((x) => (x.id === t.id ? { ...x, init: e.target.value } : x)))} className={`w-full px-2 py-1.5 rounded-lg text-xs font-mono border outline-none ${darkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-white border-slate-300'}`} />
                    </div>
                    <div className="col-span-3">
                      <input type="number" step="0.1" value={t.final} onChange={(e) => setTrials((p) => p.map((x) => (x.id === t.id ? { ...x, final: e.target.value } : x)))} className={`w-full px-2 py-1.5 rounded-lg text-xs font-mono border outline-none ${darkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-white border-slate-300'}`} />
                    </div>
                    <div className="col-span-4 text-right text-xs font-mono font-bold text-teal-500">{vols[idx] !== null ? `${fmt(vols[idx], 2)} mL` : '—'}</div>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <UnitInput label="Actual Normality" value={actualN} onChange={setActualN} unit="N" darkMode={darkMode} />
                <UnitInput label="Nominal Normality" value={nominalN} onChange={setNominalN} unit="N" darkMode={darkMode} />
                <UnitInput label="Sample Weight" value={sampleWt} onChange={setSampleWt} unit={wtUnit} units={['g', 'mg']} onUnitChange={setWtUnit} darkMode={darkMode} />
                <UnitInput label="Equivalent Factor" value={eqFactor} onChange={setEqFactor} unit={eqUnit} units={['g', 'mg']} onUnitChange={setEqUnit} darkMode={darkMode} />
              </div>
            </div>

            <div className={`lg:col-span-6 rounded-2xl border overflow-hidden ${darkMode ? 'bg-slate-900 border-teal-800/60' : 'bg-white border-teal-200'}`}>
              <div className={`px-4 py-3 flex flex-wrap items-center justify-between gap-2 border-b ${darkMode ? 'bg-teal-950/60 border-teal-800/50 text-teal-300' : 'bg-teal-50 border-teal-100 text-teal-800'}`}>
                <span className="text-xs font-bold uppercase">Observation Table + Result</span>
                <div className="no-print flex gap-1.5">
                  <button type="button" onClick={copyRecord} className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${copiedRecord ? 'bg-emerald-600 text-white' : darkMode ? 'bg-slate-800 border-slate-700 text-teal-300' : 'bg-white border-teal-200 text-teal-700'}`}>
                    {copiedRecord ? 'Copied!' : 'Copy Record'}
                  </button>
                  <button type="button" onClick={() => (isPro ? safePrint() : onRequestPro('Export Lab Sheet PDF'))} className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-teal-600 text-white inline-flex items-center gap-1 cursor-pointer">
                    <Printer className="w-3.5 h-3.5" /> Export Lab Sheet PDF {!isPro && <ProBadge small locked />}
                  </button>
                </div>
              </div>
              <div className="p-4 space-y-3 text-xs">
                <p><strong>Aim:</strong> {expName} · <strong>Titrant:</strong> {titrantName}</p>
                <table className={`w-full text-left border rounded-xl overflow-hidden ${darkMode ? 'border-slate-700' : 'border-slate-200'}`}>
                  <thead>
                    <tr className={darkMode ? 'bg-slate-800' : 'bg-slate-100'}>
                      <th className="p-2">Trial</th><th className="p-2">Initial</th><th className="p-2">Final</th><th className="p-2">Vol (mL)</th>
                    </tr>
                  </thead>
                  <tbody className="font-mono">
                    {trials.map((t, idx) => (
                      <tr key={t.id} className={concordantIndices.includes(idx) ? (darkMode ? 'bg-emerald-950/40 font-bold text-emerald-300' : 'bg-emerald-50 font-bold text-emerald-900') : ''}>
                        <td className="p-2">#{t.id}</td><td className="p-2">{t.init}</td><td className="p-2">{t.final}</td><td className="p-2">{vols[idx] ?? '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className={`p-3 rounded-xl flex justify-between items-center ${darkMode ? 'bg-slate-800' : 'bg-slate-50'}`}>
                  <div><p className="font-bold text-teal-500">Concordant Reading</p><p className="text-[11px] opacity-70">{concordantNote}</p></div>
                  <span className="text-lg font-extrabold font-mono">{concordant !== null ? `${fmt(concordant, 2)} mL` : '—'}</span>
                </div>
                <div className={`p-4 rounded-xl flex flex-wrap justify-between items-center gap-2 ${darkMode ? 'bg-teal-950/60 border border-teal-700/60' : 'bg-teal-50 border border-teal-200'}`}>
                  <div><p className="text-[11px] font-bold uppercase text-teal-500">Final % Purity</p><p className="text-2xl font-extrabold">{assayValid ? `${fmt(purityPct, 2)}% w/w` : '—'}</p></div>
                  {assayValid && (
                    <span className={`px-3 py-1 rounded-full text-[11px] font-bold ${purityPct >= ipRange[0] && purityPct <= ipRange[1] ? 'bg-emerald-500/20 text-emerald-500' : 'bg-amber-500/20 text-amber-500'}`}>
                      {purityPct >= ipRange[0] && purityPct <= ipRange[1] ? `Complies IP (${ipRange[0]}–${ipRange[1]}%)` : `Outside IP (${ipRange[0]}–${ipRange[1]}%)`}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input value={reagentSearch} onChange={(e) => setReagentSearch(e.target.value)} placeholder="Search 26 IP reagents..." className={`w-full pl-9 pr-3 py-2 rounded-xl text-xs border outline-none ${darkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'}`} />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {['All', 'Volumetric', 'Qualitative', 'Indicators & Buffers'].map((c) => (
                <button key={c} type="button" onClick={() => setReagentCat(c)} className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${reagentCat === c ? 'bg-emerald-600 text-white' : darkMode ? 'bg-slate-800 text-slate-300' : 'bg-white border border-slate-200 text-slate-600'}`}>{c}</button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-5 space-y-1.5 max-h-[420px] overflow-y-auto pr-1">
              {filteredReagents.map((r) => {
                const selected = r.id === activeReagent.id;
                const locked = !isPro && !r.free;
                return (
                  <button key={r.id} type="button" onClick={() => setSelectedReagentId(r.id)} className={`w-full p-3 rounded-xl border text-left flex items-center justify-between gap-2 cursor-pointer ${selected ? 'bg-teal-600 text-white border-teal-600' : darkMode ? 'bg-slate-900 border-slate-800 text-slate-200' : 'bg-white border-slate-200 text-slate-800'}`}>
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate">{r.name}</p>
                      <p className={`text-[10px] ${selected ? 'text-teal-100' : 'opacity-65'}`}>{r.cat} · {r.mw}</p>
                    </div>
                    {locked ? <ProBadge small locked /> : r.free && !isPro ? <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400">FREE</span> : null}
                  </button>
                );
              })}
            </div>
            <div className="lg:col-span-7">
              {reagentLocked ? (
                <div className={`rounded-3xl border p-8 text-center space-y-4 ${darkMode ? 'bg-slate-900 border-amber-500/30' : 'bg-white border-amber-300'}`}>
                  <Lock className="w-8 h-8 mx-auto text-amber-500" />
                  <h3 className="text-lg font-extrabold">{activeReagent.name}</h3>
                  <p className="text-xs opacity-75">Unlock all 26 Indian Pharmacopoeia volumetric, phytochemical & buffer recipes with auto-scaled flask volumes.</p>
                  <button type="button" onClick={() => onRequestPro('IP Lab Reagent Recipe Maker')} className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
                    <Crown className="w-4 h-4" /> Unlock All IP Recipes — ₹79/Sem
                  </button>
                </div>
              ) : (
                <div className={`rounded-2xl border p-5 space-y-4 ${darkMode ? 'bg-slate-900 border-teal-800/60' : 'bg-white border-teal-200'}`}>
                  <div>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-teal-500/15 text-teal-500">{activeReagent.cat}</span>
                    <h3 className="text-lg font-extrabold mt-1">{activeReagent.name}</h3>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {[100, 250, 500, 1000].map((v) => (
                      <button key={v} type="button" onClick={() => setFlaskVol(v)} className={`py-2 rounded-xl text-xs font-bold border cursor-pointer ${flaskVol === v ? 'bg-teal-600 text-white border-teal-600' : darkMode ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700'}`}>{v} mL</button>
                    ))}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {activeReagent.ingredients.map((ing) => (
                      <div key={ing.item} className={`p-3.5 rounded-xl border ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-teal-50 border-teal-200'}`}>
                        <p className="text-xs font-semibold opacity-80">{ing.item}</p>
                        <p className="text-xl font-extrabold text-teal-500 mt-0.5">{fmt((ing.perL * flaskVol) / 1000, 3)} {ing.unit}</p>
                      </div>
                    ))}
                  </div>
                  <div className={`p-3.5 rounded-xl text-xs space-y-2 ${darkMode ? 'bg-slate-800/60 text-slate-200' : 'bg-slate-50 text-slate-700 border border-slate-200'}`}>
                    <p><strong>Preparation:</strong> {activeReagent.steps}</p>
                    <p className="text-amber-500"><strong>Storage:</strong> {activeReagent.storage}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// TAB 3: RX & REFERENCE (LATIN RX DECODER + FORMULA BANK)
// ============================================================================

const LATIN_RX_LIST = [
  { abbr: 'o.d.', latin: 'Omni die', meaning: 'Once a day', freq: 1, cat: 'Frequency', tip: 'Take at the same time daily.' },
  { abbr: 'b.i.d.', latin: 'Bis in die', meaning: 'Twice a day', freq: 2, cat: 'Frequency', tip: 'Space doses ~12 hours apart.' },
  { abbr: 't.i.d.', latin: 'Ter in die', meaning: 'Three times a day', freq: 3, cat: 'Frequency', tip: 'Space doses ~8 hours apart.' },
  { abbr: 'q.i.d.', latin: 'Quater in die', meaning: 'Four times a day', freq: 4, cat: 'Frequency', tip: 'Space doses ~6 hours apart.' },
  { abbr: 'q4h', latin: 'Quaque 4 hora', meaning: 'Every 4 hours', freq: 6, cat: 'Frequency', tip: '6 doses per 24 hours.' },
  { abbr: 'q6h', latin: 'Quaque 6 hora', meaning: 'Every 6 hours', freq: 4, cat: 'Frequency', tip: '4 doses per 24 hours.' },
  { abbr: 'q8h', latin: 'Quaque 8 hora', meaning: 'Every 8 hours', freq: 3, cat: 'Frequency', tip: '3 doses per 24 hours.' },
  { abbr: 'q12h', latin: 'Quaque 12 hora', meaning: 'Every 12 hours', freq: 2, cat: 'Frequency', tip: '2 doses per 24 hours.' },
  { abbr: 'q.o.d.', latin: 'Quaque altera die', meaning: 'Every other day', freq: 0.5, cat: 'Frequency', tip: 'Alternate days.' },
  { abbr: 'h.s.', latin: 'Hora somni', meaning: 'At bedtime', freq: 1, cat: 'Timing', tip: 'Take 30 min before sleep.' },
  { abbr: 'a.c.', latin: 'Ante cibos', meaning: 'Before meals', freq: null, cat: 'Timing', tip: '30–60 min before food.' },
  { abbr: 'p.c.', latin: 'Post cibos', meaning: 'After meals', freq: null, cat: 'Timing', tip: 'After food to avoid GI upset.' },
  { abbr: 'o.m.', latin: 'Omni mane', meaning: 'Every morning', freq: 1, cat: 'Timing', tip: 'Morning administration.' },
  { abbr: 'o.n.', latin: 'Omni nocte', meaning: 'Every night', freq: 1, cat: 'Timing', tip: 'Nightly administration.' },
  { abbr: 'p.r.n.', latin: 'Pro re nata', meaning: 'As needed', freq: 0, special: 'As needed (observe max daily limit)', cat: 'Timing', tip: 'Only when symptoms occur.' },
  { abbr: 's.o.s.', latin: 'Si opus sit', meaning: 'If necessary (single dose)', freq: 0, special: 'Single conditional dose', cat: 'Timing', tip: 'One-time conditional dose.' },
  { abbr: 'stat', latin: 'Statim', meaning: 'Immediately', freq: 0, special: 'Immediate single dose', cat: 'Timing', tip: 'Administer without delay.' },
  { abbr: 'p.o.', latin: 'Per os', meaning: 'By mouth', freq: null, cat: 'Route', tip: 'Oral route.' },
  { abbr: 'i.v.', latin: 'Intra venam', meaning: 'Intravenous', freq: null, cat: 'Route', tip: 'Into a vein.' },
  { abbr: 'i.m.', latin: 'Intra musculum', meaning: 'Intramuscular', freq: null, cat: 'Route', tip: 'Deep muscle injection.' },
  { abbr: 's.c.', latin: 'Sub cutem', meaning: 'Subcutaneous', freq: null, cat: 'Route', tip: 'Under the skin.' },
  { abbr: 's.l.', latin: 'Sub lingua', meaning: 'Sublingual', freq: null, cat: 'Route', tip: 'Dissolve under tongue.' },
  { abbr: 'tab.', latin: 'Tabella', meaning: 'Tablet', freq: null, cat: 'Form', tip: 'Solid oral dosage form.' },
  { abbr: 'cap.', latin: 'Capsula', meaning: 'Capsule', freq: null, cat: 'Form', tip: 'Swallow whole.' },
  { abbr: 'ung.', latin: 'Unguentum', meaning: 'Ointment', freq: null, cat: 'Form', tip: 'External topical use.' },
  { abbr: 'q.s.', latin: 'Quantum sufficit', meaning: 'Sufficient quantity', freq: null, cat: 'Misc', tip: 'Make up to final volume.' },
  { abbr: 'aa', latin: 'Ana', meaning: 'Of each', freq: null, cat: 'Misc', tip: 'Equal quantities.' },
  { abbr: 'gtt', latin: 'Guttae', meaning: 'Drops', freq: null, cat: 'Misc', tip: '1 mL ≈ 20 drops.' },
];

const FORMULA_BANK = [
  { year: '1st/2nd Yr', cat: 'Posology', calcModule: 'posology', calcTab: 'young', name: "Young's Rule", eq: 'Child Dose = [Age (yrs) / (Age + 12)] × Adult Dose', vars: 'Age 1–12 yrs' },
  { year: '1st/2nd Yr', cat: 'Posology', calcModule: 'posology', calcTab: 'clark', name: "Clark's Rule", eq: 'Child Dose = [Weight (lbs) / 150] × Adult Dose', vars: '1 kg = 2.2046 lbs' },
  { year: '1st/2nd Yr', cat: 'Posology', calcModule: 'posology', calcTab: 'bsa', name: 'BSA (Mosteller)', eq: 'BSA (m²) = √[(Height_cm × Weight_kg) / 3600]', vars: 'Dose = (BSA / 1.73) × Adult Dose' },
  { year: '1st/2nd Yr', cat: 'Pharmaceutics', calcModule: 'pharmaceutics', calcTab: 'isotonicity', name: 'Isotonicity (ΔTf)', eq: 'W (% w/v) = (0.52 - a) / b', vars: 'NaCl b = 0.576°C' },
  { year: '1st/2nd Yr', cat: 'Pharmaceutics', calcModule: 'pharmaceutics', calcTab: 'proof-spirit', name: 'Proof Spirit (IP)', eq: 'Proof Strength = % v/v × 1.753', vars: '100° Proof = 57.1% v/v' },
  { year: '1st/2nd Yr', cat: 'Analysis', calcModule: 'analysis', calcTab: 'buffer', name: 'Henderson-Hasselbalch', eq: 'pH = pKa + log10([Salt] / [Acid])', vars: 'Basic: pH = 14 - pOH' },
  { year: '1st/2nd Yr', cat: 'Analysis', calcModule: 'analysis', calcTab: 'dilution', name: 'Stock Dilution', eq: 'C1 × V1 = C2 × V2', vars: 'Diluent = V2 - V1' },
  { year: '3rd/4th Yr', cat: 'Biopharmaceutics', calcModule: 'clinical', calcTab: 'pk-suite', name: 'Half-life (1st Order)', eq: 't½ = 0.693 / Ke = (0.693 × Vd) / CL', vars: 'Ke in hr⁻¹' },
  { year: '3rd/4th Yr', cat: 'Biopharmaceutics', calcModule: 'clinical', calcTab: 'dosing', name: 'Loading & Maintenance', eq: 'DL = (Css × Vd) / F  |  DM = (Css × CL × τ) / F', vars: 'F = bioavailability' },
  { year: '3rd/4th Yr', cat: 'Clinical', calcModule: 'clinical', calcTab: 'crcl', name: 'Cockcroft-Gault CrCl', eq: 'CrCl = [(140 - Age) × Wt(kg)] / (72 × SCr) [×0.85 F]', vars: 'SCr in mg/dL' },
  { year: '3rd/4th Yr', cat: 'Clinical', calcModule: 'clinical', calcTab: 'iv-drip', name: 'IV Drip Rate', eq: 'drops/min = (Volume_mL × Drop Factor) / Time_min', vars: 'Microdrip = 60 gtt/mL' },
];

function RxReferenceTab({ darkMode, onNavigateCalc }) {
  const [sub, setSub] = useState('latin');
  const [sigInput, setSigInput] = useState('t.i.d. p.c.');
  const [singleDose, setSingleDose] = useState('500');
  const [doseUnit, setDoseUnit] = useState('mg');
  const [days, setDays] = useState('5');
  const [q, setQ] = useState('');

  const tokens = sigInput.toLowerCase().split(/[\s,;+]+/).filter(Boolean);
  const matched = tokens.map((tok) => LATIN_RX_LIST.find((r) => r.abbr.toLowerCase().replace(/\./g, '') === tok.replace(/\./g, ''))).filter(Boolean);
  const freqItem = matched.find((m) => m.freq !== null && m.freq !== undefined);
  const dailyDose = freqItem && freqItem.freq > 0 && parseFloat(singleDose) > 0 ? parseFloat(singleDose) * freqItem.freq : null;
  const courseTotal = dailyDose && parseFloat(days) > 0 ? dailyDose * parseFloat(days) : null;

  const filteredRx = LATIN_RX_LIST.filter((r) => r.abbr.toLowerCase().includes(q.toLowerCase()) || r.latin.toLowerCase().includes(q.toLowerCase()) || r.meaning.toLowerCase().includes(q.toLowerCase()));
  const filteredFormulas = FORMULA_BANK.filter((f) => f.name.toLowerCase().includes(q.toLowerCase()) || f.eq.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="space-y-5">
      <div className="flex gap-2">
        <button type="button" onClick={() => setSub('latin')} className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${sub === 'latin' ? 'bg-teal-600 text-white' : darkMode ? 'bg-slate-800 text-slate-300' : 'bg-white border border-slate-200 text-slate-600'}`}>Latin Rx Decoder ({LATIN_RX_LIST.length})</button>
        <button type="button" onClick={() => setSub('formulas')} className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${sub === 'formulas' ? 'bg-teal-600 text-white' : darkMode ? 'bg-slate-800 text-slate-300' : 'bg-white border border-slate-200 text-slate-600'}`}>Formula Bank ({FORMULA_BANK.length})</button>
      </div>

      {sub === 'latin' ? (
        <div className="space-y-5">
          <div className={`rounded-2xl border p-4 sm:p-5 space-y-4 ${darkMode ? 'bg-slate-900 border-teal-800/60' : 'bg-white border-teal-200'}`}>
            <h2 className="text-base font-extrabold text-teal-500">Interactive Sig Decoder & Daily Dose Calculator</h2>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-5 space-y-1.5">
                <label className="text-xs font-semibold uppercase opacity-70">Latin Sig</label>
                <input value={sigInput} onChange={(e) => setSigInput(e.target.value)} placeholder="e.g., t.i.d. p.c." className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-mono border outline-none ${darkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-white border-slate-300'}`} />
              </div>
              <div className="md:col-span-4"><UnitInput label="Single Dose" value={singleDose} onChange={setSingleDose} unit={doseUnit} units={['mg', 'mcg', 'g', 'mL', 'tab']} onUnitChange={setDoseUnit} darkMode={darkMode} /></div>
              <div className="md:col-span-3"><UnitInput label="Duration" value={days} onChange={setDays} unit="days" darkMode={darkMode} /></div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {['o.d.', 'b.i.d.', 't.i.d.', 'q.i.d.', 'h.s.', 'p.r.n.', 'stat', 'a.c.', 'p.c.', 'q8h'].map((c) => (
                <button key={c} type="button" onClick={() => setSigInput((p) => (p.trim() ? `${p.trim()} ${c}` : c))} className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold border cursor-pointer ${darkMode ? 'bg-slate-800 border-slate-700 text-teal-300' : 'bg-slate-50 border-slate-200 text-teal-700'}`}>+ {c}</button>
              ))}
              <button type="button" onClick={() => setSigInput('')} className="px-2 py-1 text-[11px] font-bold text-rose-500 cursor-pointer">Clear</button>
            </div>
            <div className={`rounded-xl p-4 grid grid-cols-1 md:grid-cols-3 gap-4 ${darkMode ? 'bg-slate-800' : 'bg-teal-50 border border-teal-100'}`}>
              <div><p className="text-[10px] font-bold uppercase text-teal-500">Meaning</p><p className="text-sm font-bold mt-1">{matched.length ? matched.map((m) => m.meaning).join(' · ') : '—'}</p></div>
              <div>
                <p className="text-[10px] font-bold uppercase text-teal-500">Total Daily Dose</p>
                <p className="text-xl font-extrabold mt-0.5">{dailyDose !== null ? `${fmt(dailyDose, 2)} ${doseUnit}/day` : freqItem?.special || '—'}</p>
                {courseTotal !== null && <p className="text-[11px] text-emerald-500 font-semibold">Course ({days}d): {fmt(courseTotal, 2)} {doseUnit}</p>}
              </div>
              <div><p className="text-[10px] font-bold uppercase text-teal-500">Counseling</p><p className="text-xs mt-1 opacity-80">{matched.length ? matched.map((m) => m.tip).join(' ') : '—'}</p></div>
            </div>
          </div>

          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search Latin dictionary..." className={`w-full max-w-md px-3.5 py-2 rounded-xl text-xs border outline-none ${darkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'}`} />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredRx.map((r) => (
              <div key={r.abbr} className={`p-3.5 rounded-2xl border flex flex-col justify-between gap-2 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                <div>
                  <div className="flex justify-between"><span className="text-base font-extrabold text-teal-500 font-mono">{r.abbr}</span><span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-500/15 text-teal-500">{r.cat}</span></div>
                  <p className="text-[11px] italic opacity-70">{r.latin}</p>
                  <p className="text-xs font-bold mt-1">{r.meaning}</p>
                </div>
                <button type="button" onClick={() => setSigInput(r.abbr)} className={`w-full py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${darkMode ? 'bg-slate-800 hover:bg-teal-600 text-teal-300 hover:text-white' : 'bg-slate-100 hover:bg-teal-600 text-teal-700 hover:text-white'}`}>Decode →</button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search B.Pharm formulas..." className={`w-full max-w-md px-3.5 py-2 rounded-xl text-xs border outline-none ${darkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'}`} />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredFormulas.map((f) => (
              <div key={f.name} className={`p-4 rounded-2xl border space-y-2 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                <div className="flex justify-between gap-2"><span className="text-sm font-bold">{f.name}</span><span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-500">{f.year}</span></div>
                <p className={`text-xs font-mono p-2.5 rounded-xl ${darkMode ? 'bg-slate-800 text-teal-300' : 'bg-slate-50 text-slate-800'}`}>{f.eq}</p>
                <div className="flex justify-between items-center">
                  <span className="text-[11px] opacity-70">{f.vars}</span>
                  <button type="button" onClick={() => onNavigateCalc(f.calcModule, f.calcTab)} className="text-[11px] font-bold text-teal-500 hover:underline cursor-pointer">Open Calculator →</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// TAB 4: GPAT 1-MINUTE NUMERICAL DRILL & SAVED HISTORY
// ============================================================================

const GPAT_DRILL_BANK = [
  { topic: 'Posology', q: "Using Young's rule, what is the dose for a 4-year-old child if adult dose is 400 mg?", opts: ['50 mg', '100 mg', '150 mg', '200 mg'], ans: 1, trick: '4 / (4+12) = 4/16 = 1/4 → 400 / 4 = 100 mg!' },
  { topic: 'Posology', q: "A 30 lb child needs a drug with adult dose 500 mg. Calculate Clark's dose.", opts: ['50 mg', '100 mg', '125 mg', '150 mg'], ans: 1, trick: '30 / 150 = 1/5 (20%). 20% of 500 mg = 100 mg!' },
  { topic: 'Posology', q: "Using Dilling's rule, dose for a 10-year-old if adult dose is 250 mg?", opts: ['100 mg', '125 mg', '150 mg', '175 mg'], ans: 1, trick: '10 / 20 = 50% → half of 250 = 125 mg.' },
  { topic: 'Alligation', q: 'In what ratio should 90% and 20% alcohol be mixed to get 50% alcohol?', opts: ['3 : 4', '4 : 3', '2 : 5', '5 : 2'], ans: 0, trick: '(50-20) : (90-50) = 30 : 40 = 3 : 4.' },
  { topic: 'Alligation', q: 'How much 20% ointment + 5% ointment makes 150 g of 10% ointment?', opts: ['30 g', '50 g', '75 g', '100 g'], ans: 1, trick: 'Parts 20% = 5, Parts 5% = 10 (1:2). 1/3 of 150 g = 50 g!' },
  { topic: 'PK', q: 'If Ke = 0.0693 hr⁻¹, what is the biological half-life (t½)?', opts: ['5 hr', '10 hr', '15 hr', '20 hr'], ans: 1, trick: '0.693 / 0.0693 = 10 hr!' },
  { topic: 'PK', q: 'A drug has C0 = 20 mg/L after 400 mg IV bolus. Find Vd.', opts: ['10 L', '20 L', '40 L', '80 L'], ans: 1, trick: 'Vd = Dose / C0 = 400 / 20 = 20 L.' },
  { topic: 'PK', q: 'If t½ = 4 hr, what % of IV bolus drug remains after 12 hours?', opts: ['50%', '25%', '12.5%', '6.25%'], ans: 2, trick: '3 half-lives: 100 → 50 → 25 → 12.5%.' },
  { topic: 'PK', q: 'Calculate Loading Dose (DL) for Css = 10 mg/L, Vd = 30 L, oral F = 0.5.', opts: ['150 mg', '300 mg', '600 mg', '900 mg'], ans: 2, trick: 'DL = (10 × 30) / 0.5 = 600 mg.' },
  { topic: 'HLB & Isotonicity', q: 'HLB of a 50:50 blend of Tween 80 (HLB 15) and Span 80 (HLB 4.3)?', opts: ['8.65', '9.65', '10.65', '11.20'], ans: 1, trick: '50:50 blend = average: (15 + 4.3) / 2 = 9.65.' },
  { topic: 'HLB & Isotonicity', q: '1% drug has ΔTf = 0.23°C. How much NaCl (% w/v, ΔTf=0.58) makes it isotonic?', opts: ['0.25%', '0.50%', '0.75%', '0.90%'], ans: 1, trick: '(0.52 - 0.23) / 0.58 = 0.29 / 0.58 = 0.50%.' },
  { topic: 'HLB & Isotonicity', q: '1 g drug (E = 0.20) in 100 mL water. NaCl needed for isotonicity?', opts: ['0.20 g', '0.50 g', '0.70 g', '0.90 g'], ans: 2, trick: '0.90 - (1 × 0.20) = 0.70 g.' },
  { topic: 'Analysis', q: 'mL of 10M HCl stock needed to prepare 500 mL of 1M HCl?', opts: ['25 mL', '50 mL', '100 mL', '5 mL'], ans: 1, trick: '10× dilution → 500 / 10 = 50 mL.' },
  { topic: 'Analysis', q: 'pH of acetate buffer (pKa = 4.76) when [Salt] = 10 × [Acid]?', opts: ['3.76', '4.76', '5.76', '6.76'], ans: 2, trick: 'log10(10) = 1 → 4.76 + 1 = 5.76.' },
  { topic: 'Analysis', q: 'What is the Normality of 0.5M H2SO4?', opts: ['0.25 N', '0.5 N', '1.0 N', '2.0 N'], ans: 2, trick: 'H2SO4 has n = 2 → 0.5 × 2 = 1.0 N.' },
  { topic: 'Analysis', q: 'Express 57.1% v/v ethanol in IP Proof Spirit.', opts: ['57.1° Proof', '100° Proof', '114.2° Proof', '50° O.P.'], ans: 1, trick: '57.1% v/v = 100° Proof Spirit (IP).' },
];

function GpatHistoryTab({ darkMode, isPro, onRequestPro, history, onToggleFavorite, onDeleteHistory, onClearHistory }) {
  const [sub, setSub] = useState('gpat');
  const [qIdx, setQIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState(null);
  const [timeLeft, setTimeLeft] = useState(60);
  const [running, setRunning] = useState(false);
  const [score, setScore] = useState(0);
  const [attempted, setAttempted] = useState(0);
  const [streak, setStreak] = useState(0);
  const [histFilter, setHistFilter] = useState('all');
  const [histQuery, setHistQuery] = useState('');

  const todayKey = `pharmacalc_gpat_${new Date().toISOString().slice(0, 10)}`;
  const [dailyUsed, setDailyUsed] = useState(() => parseInt(safeStorageGet(todayKey, '0'), 10) || 0);
  const freeLocked = !isPro && dailyUsed >= 5;
  const currentQ = GPAT_DRILL_BANK[qIdx % GPAT_DRILL_BANK.length];

  useEffect(() => {
    if (!running || freeLocked) return;
    const id = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) { setRunning(false); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, freeLocked]);

  const handleAnswer = (idx) => {
    if (selectedOpt !== null || freeLocked) return;
    if (!running && timeLeft > 0) setRunning(true);
    setSelectedOpt(idx);
    setAttempted((a) => a + 1);
    if (idx === currentQ.ans) { setScore((s) => s + 1); setStreak((st) => st + 1); }
    else setStreak(0);
    if (!isPro) {
      const next = dailyUsed + 1;
      setDailyUsed(next);
      safeStorageSet(todayKey, String(next));
    }
  };

  const filteredHist = history.filter((h) => (histFilter === 'all' || h.favorite) && (h.calcName.toLowerCase().includes(histQuery.toLowerCase()) || h.result.toLowerCase().includes(histQuery.toLowerCase())));

  return (
    <div className="space-y-5">
      <div className="flex gap-2">
        <button type="button" onClick={() => setSub('gpat')} className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${sub === 'gpat' ? 'bg-teal-600 text-white' : darkMode ? 'bg-slate-800 text-slate-300' : 'bg-white border border-slate-200 text-slate-600'}`}>GPAT 1-Min Drill</button>
        <button type="button" onClick={() => setSub('history')} className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${sub === 'history' ? 'bg-teal-600 text-white' : darkMode ? 'bg-slate-800 text-slate-300' : 'bg-white border border-slate-200 text-slate-600'}`}>History & Favorites ({history.length})</button>
      </div>

      {sub === 'gpat' ? (
        <div className="space-y-4">
          <div className={`p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-3 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
            <div className="flex items-center gap-4 text-xs font-bold">
              <span className="inline-flex items-center gap-1 text-teal-500 font-mono text-base"><Clock className="w-4 h-4" /> {timeLeft}s</span>
              <span>Score: <strong className="text-emerald-500">{score}/{attempted}</strong></span>
              <span>Streak: <strong className="text-amber-500">{streak}</strong></span>
              {!isPro && <span className="text-amber-500">Free: {Math.max(0, 5 - dailyUsed)}/5 left</span>}
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setRunning((r) => !r)} disabled={freeLocked || timeLeft === 0} className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1 cursor-pointer ${darkMode ? 'bg-slate-800 text-slate-200' : 'bg-slate-100 text-slate-700'}`}>
                {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />} {running ? 'Pause' : 'Start'}
              </button>
              <button type="button" onClick={() => { setTimeLeft(60); setScore(0); setAttempted(0); setStreak(0); setSelectedOpt(null); setRunning(true); }} disabled={freeLocked} className="px-3 py-1.5 rounded-xl text-xs font-bold bg-teal-600 text-white cursor-pointer">Restart 60s</button>
            </div>
          </div>

          {freeLocked ? (
            <div className={`rounded-3xl border p-8 text-center space-y-4 ${darkMode ? 'bg-slate-900 border-amber-500/30' : 'bg-white border-amber-300'}`}>
              <Crown className="w-10 h-10 mx-auto text-amber-500" />
              <h3 className="text-lg font-extrabold">Daily Free Limit Reached (5/5)</h3>
              <button type="button" onClick={() => onRequestPro('Unlimited GPAT 1-Min Drills')} className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold cursor-pointer">Unlock Unlimited Drills — ₹79/Sem</button>
            </div>
          ) : (
            <div className={`rounded-2xl border p-5 space-y-4 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
              <span className="text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-teal-500/15 text-teal-500">{currentQ.topic}</span>
              <p className="text-base font-bold">{currentQ.q}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {currentQ.opts.map((opt, idx) => {
                  let cls = darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200';
                  if (selectedOpt !== null) {
                    if (currentQ.ans === idx) cls = 'bg-emerald-500/20 border-emerald-500 text-emerald-500 font-bold';
                    else if (selectedOpt === idx) cls = 'bg-rose-500/20 border-rose-500 text-rose-500 font-bold';
                  }
                  return (
                    <button key={idx} type="button" disabled={selectedOpt !== null} onClick={() => handleAnswer(idx)} className={`p-3 rounded-xl border text-left text-xs sm:text-sm cursor-pointer ${cls}`}>
                      <strong className="mr-2">{String.fromCharCode(65 + idx)}.</strong> {opt}
                    </button>
                  );
                })}
              </div>
              {selectedOpt !== null && (
                <div className="space-y-3">
                  <div className={`p-3.5 rounded-xl border text-xs ${darkMode ? 'bg-amber-950/30 border-amber-700/50 text-amber-200' : 'bg-amber-50 border-amber-200 text-amber-950'}`}>
                    <p className="font-bold text-amber-500 mb-1">Shortcut Trick</p>
                    <p>{currentQ.trick}</p>
                  </div>
                  <button type="button" onClick={() => { setSelectedOpt(null); setQIdx((i) => i + 1); }} className="px-5 py-2 rounded-xl bg-teal-600 text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1">Next Question <ArrowRight className="w-3.5 h-3.5" /></button>
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap justify-between gap-2">
            <div className="flex gap-2">
              <button type="button" onClick={() => setHistFilter('all')} className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${histFilter === 'all' ? 'bg-emerald-600 text-white' : darkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>All ({history.length})</button>
              <button type="button" onClick={() => setHistFilter('fav')} className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${histFilter === 'fav' ? 'bg-amber-500 text-white' : darkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>Favorites</button>
            </div>
            <div className="flex gap-2">
              <input value={histQuery} onChange={(e) => setHistQuery(e.target.value)} placeholder="Search history..." className={`px-3 py-1.5 rounded-xl text-xs border outline-none ${darkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'}`} />
              {history.length > 0 && <button type="button" onClick={onClearHistory} className="text-xs font-bold text-rose-500 cursor-pointer">Clear</button>}
            </div>
          </div>
          {filteredHist.length === 0 ? (
            <div className={`rounded-2xl border border-dashed p-8 text-center text-xs opacity-70 ${darkMode ? 'border-slate-700' : 'border-slate-300'}`}>No saved calculations yet. Click "Save" on any calculator result card.</div>
          ) : (
            <div className="space-y-2">
              {filteredHist.map((h) => (
                <div key={h.id} className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-teal-500">{h.calcName}</p>
                    <p className="text-xs opacity-75 truncate">{h.inputs}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-sm font-extrabold">{h.result}</span>
                    <button type="button" onClick={() => onToggleFavorite(h.id)} className="p-1.5 cursor-pointer"><Star className={`w-4 h-4 ${h.favorite ? 'fill-amber-400 text-amber-400' : 'text-slate-400'}`} /></button>
                    <button type="button" onClick={() => safeCopy(`${h.calcName}: ${h.result}`)} className="p-1.5 text-teal-500 cursor-pointer"><Copy className="w-4 h-4" /></button>
                    <button type="button" onClick={() => onDeleteHistory(h.id)} className="p-1.5 text-rose-500 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// PRO MODAL, PWA MODAL & ADSENSE BANNER
// ============================================================================

function ProUpgradeModal({ open, onClose, isPro, setIsPro, triggerReason, darkMode }) {
  const [plan, setPlan] = useState('year');
  const [rzpNote, setRzpNote] = useState(false);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm no-print">
      <div className={`w-full max-w-lg rounded-3xl border shadow-2xl overflow-hidden max-h-[92vh] flex flex-col ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-900'}`}>
        <div className="p-5 bg-gradient-to-r from-teal-600 to-emerald-600 text-white flex items-start justify-between">
          <div>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/20 text-[10px] font-bold mb-1"><Crown className="w-3 h-3 text-amber-300" /> UPI / Razorpay Ready</span>
            <h2 className="text-xl font-extrabold">PharmaCalc Pro</h2>
            <p className="text-xs text-teal-100">{triggerReason ? `Unlock "${triggerReason}"` : '₹79/Semester or ₹199/Year'}</p>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-xl bg-white/15 cursor-pointer"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-5 space-y-4 overflow-y-auto">
          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={() => setPlan('semester')} className={`p-3.5 rounded-2xl border-2 text-left cursor-pointer ${plan === 'semester' ? 'border-teal-500 bg-teal-500/10' : darkMode ? 'border-slate-700' : 'border-slate-200'}`}>
              <span className="text-[11px] font-bold text-teal-500 uppercase">Semester</span>
              <p className="text-2xl font-extrabold">₹79<span className="text-xs font-normal opacity-70">/sem</span></p>
            </button>
            <button type="button" onClick={() => setPlan('year')} className={`p-3.5 rounded-2xl border-2 text-left relative cursor-pointer ${plan === 'year' ? 'border-amber-500 bg-amber-500/10' : darkMode ? 'border-slate-700' : 'border-slate-200'}`}>
              <span className="absolute -top-2.5 right-2 px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-amber-500 text-white">SAVE 37%</span>
              <span className="text-[11px] font-bold text-amber-500 uppercase">Annual Pro</span>
              <p className="text-2xl font-extrabold">₹199<span className="text-xs font-normal opacity-70">/yr</span></p>
            </button>
          </div>
          <button type="button" onClick={() => setRzpNote(true)} className="w-full py-3 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 text-white font-bold text-sm cursor-pointer">
            Pay {plan === 'year' ? '₹199' : '₹79'} via Razorpay (UPI / Cards)
          </button>
          {rzpNote && <p className="text-xs p-2.5 rounded-xl bg-teal-500/15 text-teal-500">Razorpay Checkout ready for production. Use the Demo Pro toggle below to test all Pro features right now!</p>}
          <div className={`p-3.5 rounded-2xl border flex items-center justify-between ${darkMode ? 'bg-amber-950/25 border-amber-700/50' : 'bg-amber-50 border-amber-200'}`}>
            <div>
              <p className="text-xs font-bold">Unlock Demo Pro (Testing Toggle)</p>
              <p className="text-[11px] opacity-75">Unlocks all Pro features & hides ads immediately.</p>
            </div>
            <button type="button" onClick={() => setIsPro(!isPro)} className={`w-12 h-6 rounded-full transition cursor-pointer ${isPro ? 'bg-emerald-500' : 'bg-slate-400'}`}>
              <span className={`block w-5 h-5 rounded-full bg-white shadow transform transition ${isPro ? 'translate-x-6' : 'translate-x-0.5'}`} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function PwaInstallModal({ open, onClose, isOnline, darkMode }) {
  const [copied, setCopied] = useState(null);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm no-print">
      <div className={`w-full max-w-lg rounded-3xl border shadow-2xl overflow-hidden max-h-[90vh] flex flex-col ${darkMode ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-900'}`}>
        <div className={`p-5 border-b flex items-center justify-between ${darkMode ? 'border-slate-800' : 'border-slate-200'}`}>
          <div className="flex items-center gap-2"><Smartphone className="w-5 h-5 text-teal-500" /><h2 className="text-base font-extrabold">Install PharmaCalc Pro (PWA)</h2></div>
          <button type="button" onClick={onClose} className="p-1.5 cursor-pointer"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-5 space-y-3 overflow-y-auto text-xs">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-semibold bg-emerald-500/15 text-emerald-500">
            {isOnline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />} {isOnline ? 'Online · Offline Ready' : 'Offline Mode'}
          </span>
          <p className="opacity-80"><strong>Android Chrome:</strong> Menu (⋮) → Install app. <strong>iPhone Safari:</strong> Share → Add to Home Screen.</p>
          <div className="flex justify-between"><span className="font-bold">manifest.json</span><button type="button" onClick={() => safeCopy(JSON.stringify(MANIFEST_OBJECT, null, 2), () => { setCopied('m'); setTimeout(() => setCopied(null), 1500); })} className="text-teal-500 font-bold cursor-pointer">{copied === 'm' ? 'Copied!' : 'Copy'}</button></div>
          <pre className="p-2.5 rounded-xl bg-slate-950 text-teal-300 font-mono text-[10px] overflow-x-auto max-h-24">{JSON.stringify(MANIFEST_OBJECT, null, 2)}</pre>
          <div className="flex justify-between"><span className="font-bold">sw.js</span><button type="button" onClick={() => safeCopy(SW_CODE_STRING, () => { setCopied('s'); setTimeout(() => setCopied(null), 1500); })} className="text-teal-500 font-bold cursor-pointer">{copied === 's' ? 'Copied!' : 'Copy'}</button></div>
          <pre className="p-2.5 rounded-xl bg-slate-950 text-emerald-300 font-mono text-[10px] overflow-x-auto max-h-24">{SW_CODE_STRING}</pre>
        </div>
      </div>
    </div>
  );
}

function AdBanner({ isPro, onRemoveAds, darkMode }) {
  if (isPro) return null;
  return (
    <div className={`no-print border-t px-3 py-2 flex items-center justify-between gap-3 ${darkMode ? 'bg-slate-900 border-slate-800 text-slate-300' : 'bg-slate-100 border-slate-200 text-slate-600'}`}>
      <div className="flex items-center gap-2 min-w-0">
        <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-slate-400/20 shrink-0">Ad</span>
        <p className="text-[11px] truncate">Google AdSense Slot — B.Pharm Lab Gear & GPAT Prep</p>
      </div>
      <button type="button" onClick={onRemoveAds} className="text-[11px] font-bold text-teal-500 hover:underline shrink-0 cursor-pointer">Remove Ads →</button>
    </div>
  );
}

// ============================================================================
// MAIN APPLICATION SHELL
// ============================================================================

function PharmaCalcProInner() {
  const [darkMode, setDarkMode] = useState(false);
  const [mainTab, setMainTab] = useState('calculators');
  const [calcModule, setCalcModule] = useState('posology');
  const [moduleTabs, setModuleTabs] = useState({ posology: 'young', pharmaceutics: 'alligation-alt', analysis: 'molarity', clinical: 'pk-suite' });
  const [search, setSearch] = useState('');
  const [yearFilter, setYearFilter] = useState('All');

  const [isPro, setIsPro] = useState(() => safeStorageGet('pharmacalc_pro_demo', 'false') === 'true');
  const [proModalOpen, setProModalOpen] = useState(false);
  const [proTriggerReason, setProTriggerReason] = useState('');
  const [pwaModalOpen, setPwaModalOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);

  const [history, setHistory] = useState(() => {
    try { return JSON.parse(safeStorageGet('pharmacalc_history', '[]')); } catch (e) { return []; }
  });

  useEffect(() => { safeStorageSet('pharmacalc_pro_demo', String(isPro)); }, [isPro]);
  useEffect(() => { safeStorageSet('pharmacalc_history', JSON.stringify(history)); }, [history]);

  useEffect(() => {
    try {
      const blob = new Blob([JSON.stringify(MANIFEST_OBJECT)], { type: 'application/json' });
      let link = document.querySelector('link[rel="manifest"]');
      if (!link) { link = document.createElement('link'); link.rel = 'manifest'; document.head.appendChild(link); }
      link.href = URL.createObjectURL(blob);
    } catch (e) {}

    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => { window.removeEventListener('online', onOnline); window.removeEventListener('offline', onOffline); };
  }, []);

  const requestPro = (reason = '') => { setProTriggerReason(reason); setProModalOpen(true); };
  const saveHistory = (entry) => setHistory((prev) => [entry, ...prev].slice(0, 40));
  const toggleFavorite = (id) => setHistory((prev) => prev.map((h) => (h.id === id ? { ...h, favorite: !h.favorite } : h)));
  const deleteHistory = (id) => setHistory((prev) => prev.filter((h) => h.id !== id));
  const clearHistory = () => setHistory([]);

  const navigateToCalc = (mod, tab) => {
    if (mod === 'clinical' && !isPro) { requestPro('Clinical & Biopharmaceutics'); return; }
    setMainTab('calculators');
    setCalcModule(mod);
    if (tab) setModuleTabs((p) => ({ ...p, [mod]: tab }));
  };

  const searchResults = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return [];
    return CALCULATOR_CATALOG.filter((c) => c.title.toLowerCase().includes(q) || c.desc.toLowerCase().includes(q) || c.keywords.includes(q));
  }, [search]);

  const navTabs = [
    { id: 'calculators', label: 'Calculators', short: 'Calcs', icon: Calculator },
    { id: 'lab', label: 'Lab Assistant', short: 'Lab', icon: FlaskConical },
    { id: 'reference', label: 'Rx & Reference', short: 'Rx & Ref', icon: BookOpen },
    { id: 'gpat', label: 'GPAT & History', short: 'GPAT', icon: Trophy },
  ];

  const calcModules = [
    { id: 'posology', label: 'Posology', year: '1st/2nd', icon: Pill, pro: false },
    { id: 'pharmaceutics', label: 'Pharmaceutics', year: '1st/2nd', icon: Beaker, pro: false },
    { id: 'analysis', label: 'Analysis', year: '1st/2nd', icon: FlaskConical, pro: false },
    { id: 'clinical', label: 'Clinical & PK', year: '3rd/4th', icon: Activity, pro: true },
  ].filter((m) => yearFilter === 'All' || m.year === yearFilter);

  return (
    <div className={`min-h-screen flex flex-col lg:flex-row transition-colors ${darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      <style>{`@media print { .no-print { display: none !important; } }`}</style>

      {/* Desktop Left Sidebar */}
      <aside className={`no-print hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 border-r z-30 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
        <div className={`p-5 flex items-center gap-3 border-b ${darkMode ? 'border-slate-800' : 'border-slate-200'}`}>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-emerald-600 flex items-center justify-center text-white shadow-md">
            <FlaskConical className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-extrabold text-base leading-none">PharmaCalc Pro</h1>
            <p className="text-[11px] font-medium mt-0.5 text-teal-500">{isPro ? 'Pro Edition Active' : 'B.Pharm 1st–4th Yr'}</p>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1.5">
          {navTabs.map((t) => {
            const Icon = t.icon;
            const active = mainTab === t.id;
            return (
              <button key={t.id} type="button" onClick={() => setMainTab(t.id)} className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${active ? 'bg-teal-600 text-white shadow-sm' : darkMode ? 'text-slate-300 hover:bg-slate-800' : 'text-slate-600 hover:bg-slate-100'}`}>
                <Icon className="w-4 h-4" />
                {t.label}
              </button>
            );
          })}
        </nav>

        <div className={`p-3.5 space-y-2 border-t ${darkMode ? 'border-slate-800' : 'border-slate-200'}`}>
          <button type="button" onClick={() => requestPro('')} className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold cursor-pointer ${isPro ? 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/30' : 'bg-gradient-to-r from-amber-500 to-orange-500 text-white'}`}>
            <Crown className="w-4 h-4" /> {isPro ? 'Demo Pro Active' : 'Upgrade to Pro — ₹79'}
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setPwaModalOpen(true)} className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${darkMode ? 'bg-slate-800 border-slate-700 text-teal-300' : 'bg-slate-50 border-slate-200 text-teal-700'}`}>
              <Download className="w-3.5 h-3.5" /> Install
            </button>
            <button type="button" onClick={() => setDarkMode(!darkMode)} className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${darkMode ? 'bg-slate-800 border-slate-700 text-amber-300' : 'bg-slate-50 border-slate-200 text-slate-700'}`}>
              {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />} {darkMode ? 'Light' : 'Dark'}
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className={`no-print lg:hidden sticky top-0 z-30 px-3.5 py-2.5 border-b flex items-center justify-between gap-2 backdrop-blur-md ${darkMode ? 'bg-slate-900/90 border-slate-800' : 'bg-white/90 border-slate-200'}`}>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-500 to-emerald-600 flex items-center justify-center text-white"><FlaskConical className="w-4 h-4" /></div>
          <span className="font-extrabold text-sm">PharmaCalc</span>
          <span className={`w-2 h-2 rounded-full ${isOnline ? 'bg-emerald-500' : 'bg-amber-500'}`} />
        </div>
        <div className="flex items-center gap-1.5">
          <button type="button" onClick={() => requestPro('')} className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ${isPro ? 'bg-emerald-500/15 text-emerald-500' : 'bg-gradient-to-r from-amber-500 to-orange-500 text-white'}`}>
            <Crown className="w-3 h-3" /> {isPro ? 'PRO' : 'Go Pro'}
          </button>
          <button type="button" onClick={() => setPwaModalOpen(true)} className={`p-2 rounded-xl border cursor-pointer ${darkMode ? 'bg-slate-800 border-slate-700 text-teal-300' : 'bg-slate-100 border-slate-200 text-teal-700'}`}><Download className="w-4 h-4" /></button>
          <button type="button" onClick={() => setDarkMode(!darkMode)} className={`p-2 rounded-xl border cursor-pointer ${darkMode ? 'bg-slate-800 border-slate-700 text-amber-300' : 'bg-slate-100 border-slate-200 text-slate-700'}`}>{darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}</button>
        </div>
      </header>

      {/* Main Workspace */}
      <main className={`flex-1 lg:pl-64 flex flex-col min-h-screen ${isPro ? 'pb-16 lg:pb-0' : 'pb-28 lg:pb-0'}`}>
        <div className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-5">
          {mainTab === 'calculators' && (
            <>
              <div className="no-print flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Quick search any calculator..." className={`w-full pl-10 pr-4 py-2.5 rounded-2xl text-xs sm:text-sm border outline-none ${darkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'}`} />
                  {search.trim() && (
                    <div className={`absolute left-0 right-0 mt-1.5 rounded-2xl border shadow-xl z-30 max-h-64 overflow-y-auto ${darkMode ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'}`}>
                      {searchResults.length === 0 ? (
                        <p className="p-3 text-xs opacity-70 text-center">No calculators found.</p>
                      ) : (
                        searchResults.map((item) => (
                          <button key={item.id} type="button" onClick={() => { navigateToCalc(item.module, item.tab); setSearch(''); }} className={`w-full px-4 py-2.5 text-left flex items-center justify-between border-b last:border-b-0 cursor-pointer ${darkMode ? 'border-slate-800 hover:bg-slate-800' : 'border-slate-100 hover:bg-teal-50'}`}>
                            <div>
                              <p className="text-xs font-bold flex items-center gap-1.5">{item.title} {item.pro && !isPro && <ProBadge small locked />}</p>
                              <p className="text-[11px] opacity-65">{item.desc}</p>
                            </div>
                            <span className="text-[10px] font-bold text-teal-500">{item.year}</span>
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  {['All', '1st/2nd', '3rd/4th'].map((yr) => (
                    <button key={yr} type="button" onClick={() => { setYearFilter(yr); if (yr === '3rd/4th') setCalcModule('clinical'); else if (yr === '1st/2nd' && calcModule === 'clinical') setCalcModule('posology'); }} className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${yearFilter === yr ? 'bg-teal-600 text-white' : darkMode ? 'bg-slate-800 text-slate-300' : 'bg-white border border-slate-200 text-slate-600'}`}>
                      {yr === 'All' ? 'All Years' : `${yr} Yr`}
                    </button>
                  ))}
                </div>
              </div>

              <div className="no-print flex flex-wrap gap-2">
                {calcModules.map((m) => {
                  const Icon = m.icon;
                  const active = calcModule === m.id;
                  return (
                    <button key={m.id} type="button" onClick={() => setCalcModule(m.id)} className={`inline-flex items-center gap-2 px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold border transition cursor-pointer ${active ? 'bg-teal-600 text-white border-teal-600 shadow-sm' : darkMode ? 'bg-slate-900 border-slate-800 text-slate-300' : 'bg-white border-slate-200 text-slate-700'}`}>
                      <Icon className="w-4 h-4" />
                      {m.label}
                      {m.pro && <ProBadge small locked={!isPro} />}
                    </button>
                  );
                })}
              </div>

              {calcModule === 'posology' && <PosologyModule darkMode={darkMode} subTab={moduleTabs.posology} setSubTab={(t) => setModuleTabs((p) => ({ ...p, posology: t }))} isPro={isPro} onRequestPro={requestPro} onSaveHistory={saveHistory} />}
              {calcModule === 'pharmaceutics' && <PharmaceuticsModule darkMode={darkMode} subTab={moduleTabs.pharmaceutics} setSubTab={(t) => setModuleTabs((p) => ({ ...p, pharmaceutics: t }))} isPro={isPro} onRequestPro={requestPro} onSaveHistory={saveHistory} />}
              {calcModule === 'analysis' && <AnalysisModule darkMode={darkMode} subTab={moduleTabs.analysis} setSubTab={(t) => setModuleTabs((p) => ({ ...p, analysis: t }))} isPro={isPro} onRequestPro={requestPro} onSaveHistory={saveHistory} />}
              {calcModule === 'clinical' && <ClinicalModule darkMode={darkMode} subTab={moduleTabs.clinical} setSubTab={(t) => setModuleTabs((p) => ({ ...p, clinical: t }))} isPro={isPro} onRequestPro={requestPro} onSaveHistory={saveHistory} />}
            </>
          )}

          {mainTab === 'lab' && <LabAssistantTab darkMode={darkMode} isPro={isPro} onRequestPro={requestPro} />}
          {mainTab === 'reference' && <RxReferenceTab darkMode={darkMode} onNavigateCalc={navigateToCalc} />}
          {mainTab === 'gpat' && <GpatHistoryTab darkMode={darkMode} isPro={isPro} onRequestPro={requestPro} history={history} onToggleFavorite={toggleFavorite} onDeleteHistory={deleteHistory} onClearHistory={clearHistory} />}
        </div>

        <div className="hidden lg:block mt-auto">
          <AdBanner isPro={isPro} onRemoveAds={() => requestPro('Ad-Free Experience')} darkMode={darkMode} />
        </div>
        <footer className={`border-t px-4 py-3 text-center text-xs ${darkMode ? 'border-slate-800 text-slate-400 bg-slate-900/40' : 'border-slate-200 text-slate-500 bg-white/60'}`}>
          For educational and laboratory reference only.
        </footer>
      </main>

      {/* Mobile Bottom 4-Tab Nav */}
      <div className="no-print lg:hidden fixed bottom-0 inset-x-0 z-30">
        <AdBanner isPro={isPro} onRemoveAds={() => requestPro('Ad-Free Experience')} darkMode={darkMode} />
        <nav className={`border-t px-2 py-1.5 grid grid-cols-4 gap-1 backdrop-blur-md ${darkMode ? 'bg-slate-900/95 border-slate-800' : 'bg-white/95 border-slate-200'}`}>
          {navTabs.map((t) => {
            const Icon = t.icon;
            const active = mainTab === t.id;
            return (
              <button key={t.id} type="button" onClick={() => setMainTab(t.id)} className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition cursor-pointer ${active ? 'text-teal-500 bg-teal-500/10 font-bold' : darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                <Icon className="w-5 h-5" />
                <span className="text-[10px] mt-0.5 leading-none">{t.short}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <ProUpgradeModal open={proModalOpen} onClose={() => setProModalOpen(false)} isPro={isPro} setIsPro={setIsPro} triggerReason={proTriggerReason} darkMode={darkMode} />
      <PwaInstallModal open={pwaModalOpen} onClose={() => setPwaModalOpen(false)} isOnline={isOnline} darkMode={darkMode} />
    </div>
  );
}

export default function PharmaCalcPro() {
  return (
    <ErrorBoundary>
      <PharmaCalcProInner />
    </ErrorBoundary>
  );
}
