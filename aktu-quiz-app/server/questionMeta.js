// Optional AKTU metadata (badges and key formulas) keyed by 1-based seed index.
// Kept separate from seedData.js so question prompts and answers stay untouched.
export const QUESTION_META = {
  // ===== ELECTRONICS (AEC101A) =====
  1: {
    badges: ['AKTU PYQ', 'High Weightage'],
    keyFormula: 'Active: E-B Forward Biased, C-B Reverse Biased | I_C = β·I_B'
  },
  2: {
    badges: ['AKTU PYQ'],
    keyFormula: 'OFF = Cutoff (I_C ≈ 0) | ON = Saturation (V_CE(sat) ≈ 0.2 V)'
  },
  3: {
    badges: ['AKTU PYQ', 'High Weightage'],
    keyFormula: 'A_v = 1 + (R_f / R_1)'
  },
  4: {
    badges: ['High Weightage'],
    keyFormula: 'Voltage Follower: V_out = V_in, A_v = 1, R_in → ∞, R_out → 0'
  },
  5: {
    badges: ['AKTU PYQ', 'High Weightage'],
    keyFormula: 'n-variable K-Map = 2^n cells | Group of 2^k eliminates k literals'
  },
  6: {
    badges: ['AKTU PYQ'],
    keyFormula: 'Universal Gates: NAND & NOR (functionally complete)'
  },
  7: {
    badges: ['AKTU PYQ'],
    keyFormula: 'MUX: 2^n inputs → 1 output with n select lines'
  },
  8: {
    badges: ['AKTU PYQ', 'High Weightage'],
    keyFormula: 'JK FF (J=1, K=1): Q(n+1) = Q̄(n) (Toggle)'
  },
  9: {
    badges: ['High Weightage'],
    keyFormula: 'I2C = 2 wires: SDA (Data) + SCL (Clock)'
  },
  10: {
    badges: ['AKTU PYQ']
  },
  11: {
    badges: ['High Weightage'],
    keyFormula: 'ADC converts analog cell voltage → digital count (2^n levels)'
  },
  12: {
    badges: ['AKTU PYQ'],
    keyFormula: 'Ideal Op-Amp: A_OL = ∞, R_in = ∞, R_out = 0, CMRR = ∞'
  },
  14: {
    badges: ['AKTU PYQ']
  },
  16: {
    badges: ['High Weightage'],
    keyFormula: 'Ideal Op-Amp: I_in = 0, V_+ = V_- (virtual short with negative feedback)'
  },
  18: {
    badges: ['AKTU PYQ']
  },
  19: {
    badges: ['AKTU PYQ', 'High Weightage'],
    keyFormula: 'Inverting Op-Amp Gain: A_v = -(R_f / R_1)'
  },
  20: {
    badges: ['AKTU PYQ', 'High Weightage'],
    keyFormula: 'I_C = β · I_B  (1 mA = 1000 µA)'
  },

  // ===== MECHANICAL (AME101A) =====
  21: {
    badges: ['AKTU PYQ', 'High Weightage'],
    keyFormula: 'Hooke’s Law: E = σ / ε = (F / A) / (ΔL / L)'
  },
  22: {
    badges: ['AKTU PYQ', 'High Weightage'],
    keyFormula: 'SSB with UDL: M_max = wL² / 8  (at mid-span L/2)'
  },
  23: {
    badges: ['AKTU PYQ']
  },
  24: {
    badges: ['AKTU PYQ', 'High Weightage'],
    keyFormula: 'Fourier’s Law: Q = -k · A · (dT / dx)'
  },
  25: {
    badges: ['AKTU PYQ', 'High Weightage'],
    keyFormula: '2nd Law: ΔS ≥ 0 (isolated system) | η = 1 - (Q_L / Q_H)'
  },
  26: {
    badges: ['High Weightage']
  },
  27: {
    badges: ['AKTU PYQ']
  },
  29: {
    badges: ['High Weightage']
  },
  30: {
    badges: ['AKTU PYQ'],
    keyFormula: 'Soldering: T < 450°C | Brazing: T > 450°C'
  },
  31: {
    badges: ['AKTU PYQ', 'High Weightage'],
    keyFormula: 'G-codes = Geometry/Motion | M-codes = Machine auxiliary functions'
  },
  33: {
    badges: ['AKTU PYQ'],
    keyFormula: 'Stefan-Boltzmann Law: Q = ε · σ · A · T⁴'
  },
  35: {
    badges: ['High Weightage']
  },
  39: {
    badges: ['AKTU PYQ', 'High Weightage'],
    keyFormula: 'σ = F / A  (1 N/mm² = 1 MPa)'
  },
  40: {
    badges: ['AKTU PYQ', 'High Weightage'],
    keyFormula: 'Carnot Efficiency: η = (1 - T_L / T_H) × 100%  (T in Kelvin)'
  },

  // ===== COMMUNICATION (AAS105) =====
  41: {
    badges: ['AKTU PYQ']
  },
  43: {
    badges: ['AKTU PYQ', 'High Weightage']
  },
  44: {
    badges: ['AKTU PYQ']
  },
  45: {
    badges: ['AKTU PYQ', 'High Weightage']
  },
  46: {
    badges: ['AKTU PYQ', 'High Weightage'],
    keyFormula: '7 Cs: Clear, Concise, Concrete, Correct, Coherent, Complete, Courteous'
  },
  48: {
    badges: ['AKTU PYQ']
  },
  49: {
    badges: ['High Weightage']
  },
  52: {
    badges: ['AKTU PYQ']
  },
  56: {
    badges: ['High Weightage'],
    keyFormula: '7 Cs: Clarity, Conciseness, Concreteness, Correctness, Coherence, Completeness, Courtesy'
  },
  57: {
    badges: ['AKTU PYQ']
  },
  59: {
    badges: ['High Weightage'],
    keyFormula: 'The 7 Cs Framework of Effective Business Communication'
  },
  60: {
    badges: ['AKTU PYQ'],
    keyFormula: 'Speaking Rate (WPM) = Total Words / Time (minutes)'
  },

  // ===== CHEMISTRY (AAS102D) =====
  61: {
    badges: ['AKTU PYQ', 'High Weightage']
  },
  62: {
    badges: ['AKTU PYQ', 'High Weightage'],
    keyFormula: 'Pentavalent (P, As, Sb) → n-type | Trivalent (B, Al, Ga) → p-type'
  },
  63: {
    badges: ['AKTU PYQ', 'High Weightage'],
    keyFormula: 'Discharge: Li⁺ moves Anode (graphite) → Cathode (LiCoO₂)'
  },
  64: {
    badges: ['High Weightage']
  },
  65: {
    badges: ['AKTU PYQ']
  },
  66: {
    badges: ['AKTU PYQ', 'High Weightage'],
    keyFormula: 'Sacrificial Anode: More negative E° (Zn, Mg, Al) protects Fe/steel'
  },
  67: {
    badges: ['AKTU PYQ']
  },
  68: {
    badges: ['High Weightage'],
    keyFormula: 'Quantum Confinement: Smaller dot → Larger ΔE → Shorter λ (blue shift)'
  },
  70: {
    badges: ['AKTU PYQ', 'High Weightage'],
    keyFormula: 'RoHS restricts Pb, Hg, Cd, Cr⁶⁺, PBB, PBDE (and 4 phthalates)'
  },
  71: {
    badges: ['AKTU PYQ']
  },
  77: {
    badges: ['AKTU PYQ', 'High Weightage']
  },
  79: {
    badges: ['AKTU PYQ', 'High Weightage'],
    keyFormula: 'pH = -log₁₀[H⁺]'
  },
  80: {
    badges: ['AKTU PYQ', 'High Weightage'],
    keyFormula: 'Energy (Wh) = Capacity (Ah) × Voltage (V)  [1 Ah = 1000 mAh]'
  },

  // ===== CALCULUS & LINEAR ALGEBRA (AAS103D) =====
  81: {
    badges: ['AKTU PYQ', 'High Weightage'],
    keyFormula: 'Rolle’s: Continuous on [a,b], Differentiable on (a,b), f(a)=f(b) ⇒ f′(c)=0'
  },
  82: {
    badges: ['AKTU PYQ', 'High Weightage'],
    keyFormula: 'e^x = 1 + x + x²/2! + x³/3! + …'
  },
  83: {
    badges: ['AKTU PYQ', 'High Weightage'],
    keyFormula: 'Euler’s Theorem: x·(∂u/∂x) + y·(∂u/∂y) = n·u'
  },
  84: {
    badges: ['AKTU PYQ', 'High Weightage'],
    keyFormula: 'J = ∂(x,y)/∂(r,θ) = det([cosθ, -r sinθ; sinθ, r cosθ]) = r'
  },
  85: {
    badges: ['AKTU PYQ', 'High Weightage'],
    keyFormula: 'Γ(n) = (n - 1)!  for positive integers n'
  },
  86: {
    badges: ['AKTU PYQ', 'High Weightage'],
    keyFormula: 'B(m, n) = [Γ(m) · Γ(n)] / Γ(m + n)'
  },
  87: {
    badges: ['AKTU PYQ'],
    keyFormula: 'rank(I_n) = n'
  },
  88: {
    badges: ['AKTU PYQ', 'High Weightage'],
    keyFormula: 'Consistent iff rank(A) = rank([A|B]); Unique if = n'
  },
  89: {
    badges: ['AKTU PYQ', 'High Weightage'],
    keyFormula: '∑λ_i = Trace(A) = ∑a_ii'
  },
  90: {
    badges: ['AKTU PYQ', 'High Weightage'],
    keyFormula: 'Every square matrix satisfies its own characteristic equation |A - λI| = 0'
  },
  91: {
    badges: ['AKTU PYQ'],
    keyFormula: 'Orthogonal Matrix: A · Aᵀ = Aᵀ · A = I  ⇒  A⁻¹ = Aᵀ'
  },
  92: {
    badges: ['AKTU PYQ', 'High Weightage'],
    keyFormula: '∏λ_i = det(A)'
  },
  95: {
    badges: ['AKTU PYQ', 'High Weightage'],
    keyFormula: 'r=f_xx, s=f_xy, t=f_yy | rt-s² < 0 → Saddle point'
  },
  96: {
    badges: ['High Weightage'],
    keyFormula: 'd/dx(x^n)=nx^(n-1), d/dx(e^x)=e^x, d/dx(sin x)=cos x, d/dx(ln x)=1/x'
  },
  98: {
    badges: ['AKTU PYQ']
  },
  99: {
    badges: ['AKTU PYQ', 'High Weightage'],
    keyFormula: '∫ x^n dx = x^(n+1) / (n+1) + C'
  },
  100: {
    badges: ['AKTU PYQ', 'High Weightage'],
    keyFormula: 'det([[a, b], [c, d]]) = ad - bc'
  },

  // ===== PROGRAMMING LANGUAGES (ACS105) =====
  101: {
    badges: ['AKTU PYQ', 'High Weightage'],
    keyFormula: 'ptr = &x (address) | *ptr = x (dereferenced value)'
  },
  102: {
    badges: ['AKTU PYQ', 'High Weightage'],
    keyFormula: 'Address(arr[i]) = Base + i × sizeof(element)'
  },
  103: {
    badges: ['AKTU PYQ']
  },
  104: {
    badges: ['AKTU PYQ', 'High Weightage'],
    keyFormula: 'Call by reference in C passes &a, &b into pointer params int *x, int *y'
  },
  105: {
    badges: ['AKTU PYQ']
  },
  106: {
    badges: ['High Weightage']
  },
  107: {
    badges: ['AKTU PYQ'],
    keyFormula: 'd.get(key, default) avoids KeyError'
  },
  108: {
    badges: ['AKTU PYQ', 'High Weightage'],
    keyFormula: 'seq[start:stop] includes start, excludes stop'
  },
  109: {
    badges: ['AKTU PYQ', 'High Weightage']
  },
  110: {
    badges: ['AKTU PYQ', 'High Weightage'],
    keyFormula: '[expr for x in iterable if condition]'
  },
  112: {
    badges: ['AKTU PYQ']
  },
  114: {
    badges: ['High Weightage'],
    keyFormula: 'Dict keys must be hashable (immutable): int, str, tuple'
  },
  115: {
    badges: ['AKTU PYQ'],
    keyFormula: 'malloc() = garbage bytes | calloc() = zero-initialized'
  },
  117: {
    badges: ['AKTU PYQ', 'High Weightage'],
    keyFormula: 'Mutable: list, dict, set | Immutable: int, str, tuple'
  },
  118: {
    badges: ['AKTU PYQ']
  },
  119: {
    badges: ['AKTU PYQ'],
    keyFormula: 'Typical 32/64-bit LP64/LLP64: sizeof(int) = 4 bytes'
  },
  120: {
    badges: ['AKTU PYQ', 'High Weightage'],
    keyFormula: 'range(start, stop, step) count = ⌈(stop - start) / step⌉'
  }
};
