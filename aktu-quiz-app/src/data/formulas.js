export const FORMULA_SHEETS = [
  {
    id: 'calculus',
    shortLabel: 'Calculus',
    code: 'AAS103D',
    title: 'Calculus & Linear Algebra',
    sections: [
      {
        heading: 'Standard Derivatives',
        items: [
          { label: 'Power Rule', expr: 'd/dx (xⁿ) = n·xⁿ⁻¹' },
          { label: 'Exponential', expr: 'd/dx (eᵃˣ) = a·eᵃˣ  |  d/dx (aˣ) = aˣ ln(a)' },
          { label: 'Logarithmic', expr: 'd/dx (ln x) = 1/x' },
          { label: 'Trig', expr: 'd/dx(sin x) = cos x  |  d/dx(cos x) = −sin x' },
          { label: 'Tangent / Sec', expr: 'd/dx(tan x) = sec²x  |  d/dx(sec x) = sec x tan x' },
          { label: 'Product Rule', expr: '(uv)′ = u′v + uv′' },
          { label: 'Quotient Rule', expr: '(u/v)′ = (u′v − uv′) / v²' }
        ]
      },
      {
        heading: 'Integrals & Special Functions',
        items: [
          { label: 'Power Integral', expr: '∫ xⁿ dx = xⁿ⁺¹ / (n + 1) + C  (n ≠ −1)' },
          { label: 'Integration by Parts', expr: '∫ u dv = uv − ∫ v du' },
          { label: 'Gamma Function', expr: 'Γ(n) = ∫₀^∞ e⁻ˣ xⁿ⁻¹ dx = (n − 1)!' },
          { label: 'Gamma Half', expr: 'Γ(1/2) = √π  |  Γ(n + 1) = n·Γ(n)' },
          { label: 'Beta–Gamma Relation', expr: 'B(m, n) = [Γ(m)·Γ(n)] / Γ(m + n)' }
        ]
      },
      {
        heading: 'Series & Multivariable',
        items: [
          { label: 'Maclaurin (eˣ)', expr: 'eˣ = 1 + x + x²/2! + x³/3! + …' },
          { label: 'Euler’s Theorem', expr: 'x(∂u/∂x) + y(∂u/∂y) = n·u  (deg n)' },
          { label: 'Polar Jacobian', expr: 'J = ∂(x, y) / ∂(r, θ) = r' },
          { label: 'Extrema Test', expr: 'r=fₓₓ, s=fₓᵧ, t=fᵧᵧ | rt−s² < 0 → Saddle' },
          { label: 'Rolle’s Theorem', expr: 'f(a)=f(b) ⇒ ∃ c∈(a,b): f′(c)=0' }
        ]
      },
      {
        heading: 'Matrices & Eigenvalues',
        items: [
          { label: '2×2 Determinant', expr: 'det([[a,b],[c,d]]) = ad − bc' },
          { label: 'Eigenvalues Sum', expr: '∑λᵢ = Trace(A) = ∑aᵢᵢ' },
          { label: 'Eigenvalues Product', expr: '∏λᵢ = det(A)' },
          { label: 'Rouché–Capelli', expr: 'Consistent ⇔ rank(A) = rank([A|B])' },
          { label: 'Orthogonal Matrix', expr: 'A·Aᵀ = I  ⇒  A⁻¹ = Aᵀ' },
          { label: 'Cayley–Hamilton', expr: 'A satisfies |A − λI| = 0' }
        ]
      }
    ]
  },
  {
    id: 'electronics',
    shortLabel: 'Electronics',
    code: 'AEC101A',
    title: 'BJT, Op-Amp & Digital Logic',
    sections: [
      {
        heading: 'BJT Equations & Regions',
        items: [
          { label: 'Current Relation', expr: 'I_E = I_B + I_C' },
          { label: 'Current Gains', expr: 'I_C = β·I_B  |  I_C = α·I_E  |  β = α/(1−α)' },
          { label: 'Active Region', expr: 'E-B Forward, C-B Reverse (Amplifier)' },
          { label: 'Saturation (ON)', expr: 'Both Forward  |  V_CE(sat) ≈ 0.2 V' },
          { label: 'Cutoff (OFF)', expr: 'Both Reverse  |  I_C ≈ 0' }
        ]
      },
      {
        heading: 'Op-Amp (741 IC) Gain',
        items: [
          { label: 'Inverting Amp', expr: 'A_v = V_out / V_in = −(R_f / R_1)' },
          { label: 'Non-Inverting Amp', expr: 'A_v = 1 + (R_f / R_1)' },
          { label: 'Voltage Follower', expr: 'V_out = V_in  (A_v = 1)' },
          { label: 'Virtual Short', expr: 'V_+ = V_−  and  I_+ = I_− = 0 (ideal)' },
          { label: 'CMRR', expr: 'CMRR (dB) = 20·log₁₀(|A_d / A_cm|)' }
        ]
      },
      {
        heading: 'Digital Logic & Embedded',
        items: [
          { label: 'K-Map Cells', expr: 'n variables = 2ⁿ cells | 2ᵏ group drops k literals' },
          { label: 'De Morgan’s', expr: '(A·B)′ = A′ + B′  |  (A + B)′ = A′·B′' },
          { label: 'MUX Rule', expr: '2ⁿ data inputs → 1 output (n select lines)' },
          { label: 'JK Toggle', expr: 'J=1, K=1 ⇒ Q(n+1) = Q̄(n)' },
          { label: 'I2C / SPI / UART', expr: 'I2C: 2 wires (SDA/SCL) | UART: async TX/RX' }
        ]
      }
    ]
  },
  {
    id: 'mechanical',
    shortLabel: 'Mechanical',
    code: 'AME101A',
    title: 'Mechanics, Thermo & Mechatronics',
    sections: [
      {
        heading: 'Mechanics of Materials & Beams',
        items: [
          { label: 'Normal Stress', expr: 'σ = F / A   (1 N/mm² = 1 MPa)' },
          { label: 'Strain', expr: 'ε = ΔL / L' },
          { label: 'Hooke’s Law', expr: 'E = σ / ε  (within elastic limit)' },
          { label: 'SSB + UDL Max BM', expr: 'M_max = wL² / 8  (at x = L/2)' },
          { label: 'Cantilever Point Load', expr: 'M_max = P·L  (at fixed end)' }
        ]
      },
      {
        heading: 'Thermodynamics & Heat Transfer',
        items: [
          { label: '1st Law', expr: 'ΔU = Q − W' },
          { label: 'Carnot Efficiency', expr: 'η = 1 − (T_L / T_H)   (T in Kelvin)' },
          { label: 'COP (Refrig.)', expr: 'COP_R = T_L / (T_H − T_L)' },
          { label: 'Fourier’s Conduction', expr: 'Q = −k·A·(dT/dx)' },
          { label: 'Newton’s Cooling', expr: 'Q = h·A·(T_s − T_∞)' },
          { label: 'Stefan–Boltzmann', expr: 'Q = ε·σ·A·T⁴  (σ = 5.67×10⁻⁸ W/m²K⁴)' }
        ]
      },
      {
        heading: 'Manufacturing & CNC',
        items: [
          { label: 'Soldering vs Brazing', expr: 'Soldering < 450°C  |  Brazing > 450°C' },
          { label: 'CNC Codes', expr: 'G-codes: Motion/Geometry | M-codes: Aux.' },
          { label: 'Control Loop', expr: 'Closed-loop uses sensor feedback' }
        ]
      }
    ]
  },
  {
    id: 'chemistry',
    shortLabel: 'Chemistry',
    code: 'AAS102D',
    title: 'Applied Chemistry & Materials',
    sections: [
      {
        heading: 'Acids, Electrochemistry & Batteries',
        items: [
          { label: 'pH Formula', expr: 'pH = −log₁₀[H⁺]  |  pH + pOH = 14' },
          { label: 'Battery Energy', expr: 'E (Wh) = Capacity (Ah) × V_nominal' },
          { label: 'mAh → Ah', expr: '1 Ah = 1000 mAh' },
          { label: 'Li-ion Discharge', expr: 'Li⁺: Anode (Graphite) → Cathode (LiCoO₂)' },
          { label: 'Nernst Equation', expr: 'E = E° − (0.0591 / n)·log₁₀(Q) at 298 K' }
        ]
      },
      {
        heading: 'Semiconductors, Nano & E-Waste',
        items: [
          { label: 'Doping', expr: 'Group 15 (P,As) → n-type | Group 13 (B,Al) → p-type' },
          { label: 'Corrosion Control', expr: 'Sacrificial anode (Zn/Mg) protects steel' },
          { label: 'Carbon Allotropes', expr: 'Graphene (2D sp²), CNT (1D), Fullerene (0D)' },
          { label: 'RoHS Restricted', expr: 'Pb, Hg, Cd, Cr⁶⁺, PBB, PBDE' },
          { label: 'Quantum Dots', expr: 'Smaller radius → Larger ΔE → Blue shift' }
        ]
      }
    ]
  },
  {
    id: 'programming',
    shortLabel: 'C / Python',
    code: 'ACS105',
    title: 'Programming Languages',
    sections: [
      {
        heading: 'C Pointers & Memory',
        items: [
          { label: 'Address / Deref', expr: 'ptr = &x  ⇒  *ptr == x' },
          { label: 'Array Pointer Math', expr: 'addr(arr[i]) = Base + i × sizeof(type)' },
          { label: 'Typical Sizes', expr: 'char: 1B | int: 4B | float: 4B | double: 8B' },
          { label: 'Heap Alloc', expr: 'malloc(): uninit  |  calloc(): zero-init' },
          { label: 'do-while Loop', expr: 'Executes body at least once' }
        ]
      },
      {
        heading: 'Python Quick Rules',
        items: [
          { label: 'Slicing', expr: 'seq[start:stop:step]  (stop excluded)' },
          { label: 'Range Length', expr: 'len(range(a, b, s)) = ⌈(b − a)/s⌉' },
          { label: 'Mutable Types', expr: 'list, dict, set' },
          { label: 'Immutable / Hashable', expr: 'int, float, str, tuple, frozenset' },
          { label: 'Safe Dict Lookup', expr: 'd.get(key, default) prevents KeyError' }
        ]
      }
    ]
  },
  {
    id: 'communication',
    shortLabel: 'Comm.',
    code: 'AAS105',
    title: 'Professional Communication',
    sections: [
      {
        heading: 'The 7 Cs of Communication',
        items: [
          { label: '1–4', expr: 'Clear • Concise • Concrete • Correct' },
          { label: '5–7', expr: 'Coherent • Complete • Courteous' }
        ]
      },
      {
        heading: 'Business Writing & Metrics',
        items: [
          { label: 'Full-Block Format', expr: 'All elements left-aligned' },
          { label: 'Sir/Madam Close', expr: '“Dear Sir/Madam,” → “Yours faithfully,”' },
          { label: 'Named Close', expr: '“Dear Mr. Rao,” → “Yours sincerely,”' },
          { label: 'Speaking Rate', expr: 'WPM = Total Words / Time (min)' },
          { label: 'Key Barriers', expr: 'Semantic (jargon), Psychological, Physical, Org.' }
        ]
      }
    ]
  }
];
