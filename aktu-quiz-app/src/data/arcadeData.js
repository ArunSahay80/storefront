// Curated AKTU B.Tech 1st Year content for the Brain Break Arcade mini-games.

export const ARCADE_GAMES = [
  {
    id: 'logic-gate',
    title: 'Logic Gate & Binary Flip',
    code: 'AEC101A',
    subject: 'Electronics Engg.',
    description: 'Toggle binary switches (0/1) through AND, OR, XOR, and NAND gates to hit the target LED in 15s per level.',
    baseXp: 35,
    timeLabel: '15s / level',
    accent: 'indigo'
  },
  {
    id: 'bug-hunter',
    title: 'C / Python Bug Hunter',
    code: 'ACS105',
    subject: 'Programming Lang.',
    description: 'Spot the single deliberate bug inside 5-line C and Python snippets before the 20s fuse runs out. Build 2x/3x combos!',
    baseXp: 40,
    timeLabel: '20s fuse',
    accent: 'violet'
  },
  {
    id: 'formula-match',
    title: 'Formula & Unit Speed-Match',
    code: 'ALL 6',
    subject: 'All AKTU Subjects',
    description: 'Match laws, equations, and reactions across two columns against a 30s clock (−2s penalty on wrong pairs).',
    baseXp: 45,
    timeLabel: '30s blitz',
    accent: 'cyan'
  },
  {
    id: 'rapid-fire',
    title: '60-Second Rapid Fire',
    code: 'BLITZ',
    subject: 'True / False Blitz',
    description: 'Rapid AKTU syllabus statements with huge TRUE/FALSE buttons and Left/Right arrow keys. Answer as many as possible!',
    baseXp: 30,
    timeLabel: '60s sprint',
    accent: 'emerald'
  }
];

export function getGameOfTheDayId(date = new Date()) {
  const daySeed = date.getFullYear() * 372 + (date.getMonth() + 1) * 31 + date.getDate();
  return ARCADE_GAMES[daySeed % ARCADE_GAMES.length].id;
}

// ---------- 1. LOGIC GATE & BINARY FLIP LEVELS ----------
export function evalGate(type, a, b) {
  switch (type) {
    case 'AND': return a & b;
    case 'OR': return a | b;
    case 'XOR': return a ^ b;
    case 'NAND': return (a & b) ? 0 : 1;
    case 'NOR': return (a | b) ? 0 : 1;
    default: return 0;
  }
}

// Each level guarantees the initial inputs do NOT match target so player must flip at least one switch.
export const LOGIC_GATE_LEVELS = [
  {
    level: 1,
    hint: 'Both A and B must feed 1 into the final AND gate.',
    target: 1,
    inputs: ['A', 'B', 'C'],
    initial: [0, 1, 0],
    gate1: { type: 'AND', label: 'G1', inIndices: [0, 1] },
    gate2: { type: 'OR', label: 'G2', inIndices: [1, 2] },
    finalGate: { type: 'AND', label: 'OUT' }
  },
  {
    level: 2,
    hint: 'XOR outputs 1 only when its two inputs differ.',
    target: 1,
    inputs: ['A', 'B', 'C'],
    initial: [1, 1, 0],
    gate1: { type: 'XOR', label: 'G1', inIndices: [0, 1] },
    gate2: { type: 'OR', label: 'G2', inIndices: [0, 2] },
    finalGate: { type: 'AND', label: 'OUT' }
  },
  {
    level: 3,
    hint: 'NAND outputs 0 ONLY when both inputs are 1.',
    target: 0,
    inputs: ['A', 'B', 'C'],
    initial: [0, 0, 1],
    gate1: { type: 'OR', label: 'G1', inIndices: [0, 1] },
    gate2: { type: 'AND', label: 'G2', inIndices: [1, 2] },
    finalGate: { type: 'NAND', label: 'OUT' }
  },
  {
    level: 4,
    hint: 'Use all 4 switches to drive the final XOR gate to 1.',
    target: 1,
    inputs: ['A', 'B', 'C', 'D'],
    initial: [1, 1, 1, 1],
    gate1: { type: 'AND', label: 'G1', inIndices: [0, 1] },
    gate2: { type: 'OR', label: 'G2', inIndices: [2, 3] },
    finalGate: { type: 'XOR', label: 'OUT' }
  },
  {
    level: 5,
    hint: 'Remember: NAND inverts AND. Make both intermediate signals 1 to get 0.',
    target: 0,
    inputs: ['A', 'B', 'C', 'D'],
    initial: [0, 0, 0, 1],
    gate1: { type: 'XOR', label: 'G1', inIndices: [0, 1] },
    gate2: { type: 'NAND', label: 'G2', inIndices: [2, 3] },
    finalGate: { type: 'NAND', label: 'OUT' }
  },
  {
    level: 6,
    hint: 'NOR outputs 1 only when BOTH G1 and G2 output 0.',
    target: 1,
    inputs: ['A', 'B', 'C', 'D'],
    initial: [1, 0, 1, 0],
    gate1: { type: 'XOR', label: 'G1', inIndices: [0, 1] },
    gate2: { type: 'AND', label: 'G2', inIndices: [2, 3] },
    finalGate: { type: 'NOR', label: 'OUT' }
  },
  {
    level: 7,
    hint: 'Keep G1 = 1 and G2 = 0 (or vice versa) to trigger final XOR = 1.',
    target: 1,
    inputs: ['A', 'B', 'C', 'D'],
    initial: [0, 0, 0, 0],
    gate1: { type: 'NAND', label: 'G1', inIndices: [0, 1] },
    gate2: { type: 'NAND', label: 'G2', inIndices: [2, 3] },
    finalGate: { type: 'XOR', label: 'OUT' }
  }
];

// ---------- 2. C / PYTHON BUG HUNTER SNIPPETS ----------
export const BUG_HUNTER_SNIPPETS = [
  {
    id: 'bh1',
    lang: 'C',
    title: 'Equality Check Trap',
    lines: [
      '#include <stdio.h>',
      'int main() {',
      '  int x = 10;',
      '  if (x = 5) printf("Five");',
      '  return 0; }'
    ],
    bugLine: 4,
    fix: 'Use `==` (comparison) instead of `=` (assignment) inside `if (x == 5)`.'
  },
  {
    id: 'bh2',
    lang: 'C',
    title: 'Missing Semicolon',
    lines: [
      'int sum(int a, int b) {',
      '  int total = a + b;',
      '  printf("%d", total)',
      '  return total;',
      '}'
    ],
    bugLine: 3,
    fix: 'Missing semicolon `;` at the end of the `printf` statement.'
  },
  {
    id: 'bh3',
    lang: 'C',
    title: 'Pointer Address Bug',
    lines: [
      'int n = 25;',
      'int *p;',
      'p = n;',
      'printf("%d", *p);',
      'return 0;'
    ],
    bugLine: 3,
    fix: 'A pointer stores an address — write `p = &n;` instead of `p = n;`.'
  },
  {
    id: 'bh4',
    lang: 'C',
    title: 'scanf Missing Ampersand',
    lines: [
      'int age;',
      'printf("Enter age: ");',
      'scanf("%d", age);',
      'printf("Age = %d", age);',
      'return 0;'
    ],
    bugLine: 3,
    fix: '`scanf` needs the memory address: `scanf("%d", &age);`.'
  },
  {
    id: 'bh5',
    lang: 'Python',
    title: 'Missing Colon',
    lines: [
      'nums = [1, 2, 3, 4]',
      'total = 0',
      'for n in nums',
      '    total += n',
      'print(total)'
    ],
    bugLine: 3,
    fix: 'Missing colon `:` at the end of `for n in nums:`.'
  },
  {
    id: 'bh6',
    lang: 'Python',
    title: 'Indentation Error',
    lines: [
      'def square(x):',
      '    result = x * x',
      'return result',
      'ans = square(6)',
      'print(ans)'
    ],
    bugLine: 3,
    fix: '`return result` must be indented inside the `square()` function body.'
  },
  {
    id: 'bh7',
    lang: 'Python',
    title: 'Tuple Mutability Bug',
    lines: [
      'coords = (10, 20)',
      'x = coords[0]',
      'coords[1] = 99',
      'print(x)',
      'print(coords)'
    ],
    bugLine: 3,
    fix: 'Tuples are immutable in Python; item assignment raises `TypeError`.'
  },
  {
    id: 'bh8',
    lang: 'C',
    title: 'Infinite Semicolon Loop',
    lines: [
      'int i = 0;',
      'while (i < 5); {',
      '  printf("%d ", i);',
      '  i++;',
      '}'
    ],
    bugLine: 2,
    fix: 'Stray semicolon `;` after `while (i < 5)` creates an infinite empty loop.'
  },
  {
    id: 'bh9',
    lang: 'Python',
    title: 'Assignment in Condition',
    lines: [
      'score = 85',
      'if score = 100:',
      '    print("Perfect!")',
      'else:',
      '    print("Keep going!")'
    ],
    bugLine: 2,
    fix: 'Use `==` for equality check: `if score == 100:`.'
  },
  {
    id: 'bh10',
    lang: 'C',
    title: 'Array Out of Bounds',
    lines: [
      'int arr[3] = {10, 20, 30};',
      'for (int i = 0; i <= 3; i++) {',
      '  printf("%d\\n", arr[i]);',
      '}',
      'return 0;'
    ],
    bugLine: 2,
    fix: 'Valid indices for `arr[3]` are `0..2`. Use `i < 3` instead of `i <= 3`.'
  },
  {
    id: 'bh11',
    lang: 'Python',
    title: 'List as Dict Key',
    lines: [
      'grades = {}',
      'key = [1, 2]',
      'grades[key] = "A+"',
      'print(grades)',
      'print("Done")'
    ],
    bugLine: 3,
    fix: 'Lists are unhashable/mutable and cannot be dictionary keys. Use a tuple `(1, 2)`.'
  },
  {
    id: 'bh12',
    lang: 'C',
    title: 'Dereference Instead of Return',
    lines: [
      'int *getPtr(int *x) {',
      '  int temp = *x + 1;',
      '  return *temp;',
      '}',
      '// called from main()'
    ],
    bugLine: 3,
    fix: '`temp` is an `int`, not a pointer — dereferencing `*temp` is a compile error.'
  }
];

// ---------- 3. FORMULA & UNIT SPEED-MATCH ROUNDS ----------
export const FORMULA_MATCH_ROUNDS = [
  {
    id: 'fm1',
    title: 'Core AKTU Laws & Equations',
    pairs: [
      { id: 'p1', left: 'KVL (Loop Law)', right: '∑V = 0 around closed loop' },
      { id: 'p2', left: 'Bernoulli’s Equation', right: 'P/ρg + v²/2g + z = const' },
      { id: 'p3', left: 'Nernst Equation', right: 'E = E° − (0.0591/n) log Q' },
      { id: 'p4', left: 'Op-Amp Non-Inv. Gain', right: 'Av = 1 + (Rf / R1)' },
      { id: 'p5', left: 'Carnot Efficiency', right: 'η = 1 − (TL / TH)' }
    ]
  },
  {
    id: 'fm2',
    title: 'Calculus & Linear Algebra',
    pairs: [
      { id: 'p1', left: 'Euler’s Theorem', right: 'x·uₓ + y·uᵧ = n·u' },
      { id: 'p2', left: 'Polar Jacobian', right: '∂(x, y) / ∂(r, θ) = r' },
      { id: 'p3', left: 'Gamma Function', right: 'Γ(n) = (n − 1)!' },
      { id: 'p4', left: 'Sum of Eigenvalues', right: '∑λᵢ = Trace(A)' },
      { id: 'p5', left: 'Product of Eigenvalues', right: '∏λᵢ = det(A)' }
    ]
  },
  {
    id: 'fm3',
    title: 'SI Units & Electronics',
    pairs: [
      { id: 'p1', left: 'BJT Active Current', right: 'I_C = β · I_B' },
      { id: 'p2', left: 'Stress (σ = F / A)', right: 'N/m² (Pascal / MPa)' },
      { id: 'p3', left: 'Battery Energy', right: 'Ah × V = Watt-hour (Wh)' },
      { id: 'p4', left: 'I2C Bus Wires', right: '2 lines (SDA + SCL)' },
      { id: 'p5', left: 'Fourier’s Law', right: 'Q = −k · A · (dT/dx)' }
    ]
  },
  {
    id: 'fm4',
    title: 'CS, Chemistry & Mechanics',
    pairs: [
      { id: 'p1', left: 'pH Definition', right: '−log₁₀[H⁺]' },
      { id: 'p2', left: 'SSB + UDL Max BM', right: 'wL² / 8' },
      { id: 'p3', left: 'Array Address (C)', right: 'Base + i × sizeof(T)' },
      { id: 'p4', left: 'Mutable Python Types', right: 'list, dict, set' },
      { id: 'p5', left: 'De Morgan’s Law', right: '(A · B)′ = A′ + B′' }
    ]
  }
];

// ---------- 4. 60-SECOND RAPID FIRE (TRUE / FALSE BLITZ) ----------
export const RAPID_FIRE_STATEMENTS = [
  { s: 'In an active-region NPN BJT, Emitter-Base is forward biased.', a: true, tag: 'AEC101A' },
  { s: 'An ideal op-amp has zero input impedance.', a: false, tag: 'AEC101A' },
  { s: 'NAND and NOR are both Universal Logic Gates.', a: true, tag: 'AEC101A' },
  { s: 'UART communication requires a shared external clock wire.', a: false, tag: 'AEC101A' },
  { s: 'A 4-variable K-Map contains exactly 16 cells.', a: true, tag: 'AEC101A' },
  { s: 'In a JK Flip-Flop, J=1 and K=1 toggles the output state.', a: true, tag: 'AEC101A' },
  { s: 'A voltage follower has a voltage gain of 10.', a: false, tag: 'AEC101A' },
  { s: 'Python tuples are immutable after creation.', a: true, tag: 'ACS105' },
  { s: 'In C, malloc() automatically initializes memory to zero.', a: false, tag: 'ACS105' },
  { s: 'A Python list can be used directly as a dictionary key.', a: false, tag: 'ACS105' },
  { s: 'A do-while loop in C always executes its body at least once.', a: true, tag: 'ACS105' },
  { s: 'In Python, range(0, 5) produces the numbers 0, 1, 2, 3, 4.', a: true, tag: 'ACS105' },
  { s: 'In C, &x returns the value stored inside pointer x.', a: false, tag: 'ACS105' },
  { s: 'Thermal radiation requires air or water to transfer heat.', a: false, tag: 'AME101A' },
  { s: 'Carnot efficiency must be computed with temperatures in Kelvin.', a: true, tag: 'AME101A' },
  { s: 'Soldering occurs at a higher temperature than brazing (>450°C).', a: false, tag: 'AME101A' },
  { s: 'G-codes in CNC programming primarily specify tool motion.', a: true, tag: 'AME101A' },
  { s: 'Hooke’s Law relates stress linearly to strain in the elastic region.', a: true, tag: 'AME101A' },
  { s: 'Chain drives are positive, non-slip mechanical drives.', a: true, tag: 'AME101A' },
  { s: 'Elementary row operations change the rank of a matrix.', a: false, tag: 'AAS103D' },
  { s: 'The sum of eigenvalues of a square matrix equals its trace.', a: true, tag: 'AAS103D' },
  { s: 'The product of eigenvalues of matrix A equals det(A).', a: true, tag: 'AAS103D' },
  { s: 'All eigenvalues of a real symmetric matrix are strictly real.', a: true, tag: 'AAS103D' },
  { s: 'The Jacobian of polar coordinates (r, θ) is r².', a: false, tag: 'AAS103D' },
  { s: 'Doping silicon with Phosphorus produces a p-type semiconductor.', a: false, tag: 'AAS102D' },
  { s: 'Graphene is a 2D single layer of sp²-hybridized carbon atoms.', a: true, tag: 'AAS102D' },
  { s: 'The EU RoHS directive restricts lead (Pb) and mercury (Hg) in PCBs.', a: true, tag: 'AAS102D' },
  { s: 'The pH of a 0.001 M strong acid (HCl) solution is 3.', a: true, tag: 'AAS102D' },
  { s: '“Yours faithfully” pairs with “Dear Sir/Madam,” in formal letters.', a: true, tag: 'AAS105' },
  { s: 'A formal memo requires a full recipient street address block.', a: false, tag: 'AAS105' },
  { s: 'Active voice is usually clearer than passive voice in tech docs.', a: true, tag: 'AAS105' }
];
