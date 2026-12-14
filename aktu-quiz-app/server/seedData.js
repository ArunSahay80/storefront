export const SUBJECTS = [
  {
    id: 'chemistry',
    code: 'AAS102D',
    name: 'Applied Chemistry',
    shortName: 'Applied Chemistry',
    description: 'Semiconductors, PCBs, Li-ion & Fuel Cells, Sensors, CNTs/Graphene, RoHS/WEEE & E-Waste.',
    color: 'cyan',
    icon: 'FlaskConical',
    units: ['Energy & PCB Materials', 'Smart Sensors & Nanotech', 'Corrosion & Coatings', 'E-Waste & Circular Economy']
  },
  {
    id: 'calculus',
    code: 'AAS103D',
    name: 'Calculus and Linear Algebra',
    shortName: 'Calculus & Linear Alg.',
    description: 'Differential & Integral Calculus, Partial Derivatives, Matrices, Rank, Eigenvalues & Linear Systems.',
    color: 'teal',
    icon: 'Sigma',
    units: ['Differential Calculus', 'Integral Calculus', 'Matrices & Rank', 'Eigenvalues & Linear Systems']
  },
  {
    id: 'electronics',
    code: 'AEC101A',
    name: 'Fundamentals of Electronics Engineering',
    shortName: 'Electronics Engg.',
    description: 'BJTs, 741 Op-Amps, Digital Logic & K-Maps, Microcontrollers, UART/SPI/I2C, IoT & EV BMS.',
    color: 'indigo',
    icon: 'Cpu',
    units: ['BJTs & Switching', 'Op-Amps (741 IC)', 'Digital Logic & K-Maps', 'Microcontrollers & IoT']
  },
  {
    id: 'mechanical',
    code: 'AME101A',
    name: 'Fundamentals of Mechanical Engineering',
    shortName: 'Mechanical Engg.',
    description: 'Stress-Strain, Beams, Thermodynamics & Heat Transfer, Bearings & Drives, Manufacturing, CNC & Robotics.',
    color: 'amber',
    icon: 'Cog',
    units: ['Mechanics & Materials', 'Thermodynamics & Heat', 'Machine Elements', 'Manufacturing & Mechatronics']
  },
  {
    id: 'communication',
    code: 'AAS105',
    name: 'Professional Communication and Technical Writing',
    shortName: 'Prof. Communication',
    description: 'Technical Grammar, Business Letters & Reports, 7 Cs, and Barriers to Communication.',
    color: 'emerald',
    icon: 'MessageSquareText',
    units: ['Grammar & Syntax', 'Business Correspondence', 'Technical Reports', 'Communication Barriers']
  },
  {
    id: 'programming',
    code: 'ACS105',
    name: 'Programming Languages',
    shortName: 'Programming Lang.',
    description: 'C Pointers, Loops & Functions; Python Lists, Dictionaries, Comprehensions & OOP Basics.',
    color: 'violet',
    icon: 'Code2',
    units: ['C Pointers & Functions', 'Control Loops', 'Python Collections', 'OOP Basics']
  }
];

export const QUESTIONS = [
  // ==================== 1. FUNDAMENTALS OF ELECTRONICS ENGINEERING (20) ====================
  {
    subjectId: 'electronics',
    difficulty: 'Easy',
    type: 'mcq',
    topic: 'BJTs',
    question: 'In an NPN Bipolar Junction Transistor operating in the active region, how are the two junctions biased?',
    options: [
      'Emitter-Base forward biased, Collector-Base reverse biased',
      'Emitter-Base reverse biased, Collector-Base forward biased',
      'Both junctions forward biased',
      'Both junctions reverse biased'
    ],
    correctAnswer: 'Emitter-Base forward biased, Collector-Base reverse biased',
    explanation: 'For linear amplification in the active region, the emitter-base junction must be forward biased to inject carriers and the collector-base junction reverse biased to collect them.'
  },
  {
    subjectId: 'electronics',
    difficulty: 'Easy',
    type: 'mcq',
    topic: 'BJTs',
    question: 'When a BJT is used as an electronic switch, which two operating regions does it toggle between?',
    options: [
      'Active and Saturation',
      'Cutoff and Saturation',
      'Cutoff and Active',
      'Breakdown and Active'
    ],
    correctAnswer: 'Cutoff and Saturation',
    explanation: 'In digital switching, cutoff acts as the OFF state (zero collector current) while saturation acts as the ON state (maximum current with minimal V_CE).'
  },
  {
    subjectId: 'electronics',
    difficulty: 'Medium',
    type: 'mcq',
    topic: 'Op-Amps',
    question: 'What is the closed-loop voltage gain of a non-inverting 741 op-amp amplifier with input resistor R1 = 10 kΩ and feedback resistor Rf = 40 kΩ?',
    options: ['4', '-4', '5', '-5'],
    correctAnswer: '5',
    explanation: 'A non-inverting amplifier has voltage gain Av = 1 + (Rf / R1) = 1 + (40 / 10) = 5 with zero phase inversion.'
  },
  {
    subjectId: 'electronics',
    difficulty: 'Easy',
    type: 'mcq',
    topic: 'Op-Amps',
    question: 'Which op-amp configuration has a unity voltage gain (Av = 1), very high input impedance, and very low output impedance for impedance matching?',
    options: [
      'Inverting amplifier',
      'Summing amplifier',
      'Voltage follower (Buffer)',
      'Differential comparator'
    ],
    correctAnswer: 'Voltage follower (Buffer)',
    explanation: 'A voltage follower feeds 100% of the output back to the inverting input, providing unity gain and buffering weak signal sources.'
  },
  {
    subjectId: 'electronics',
    difficulty: 'Medium',
    type: 'mcq',
    topic: 'Digital Electronics',
    question: 'How many cells are present in a 4-variable Karnaugh Map (K-Map), and how many literals remain in an octet (group of 8)?',
    options: [
      '8 cells; 2 literals',
      '16 cells; 1 literal',
      '16 cells; 2 literals',
      '32 cells; 1 literal'
    ],
    correctAnswer: '16 cells; 1 literal',
    explanation: 'A 4-variable K-map has 2^4 = 16 cells, and grouping 8 adjacent 1s (an octet) eliminates 3 variables, leaving 1 literal.'
  },
  {
    subjectId: 'electronics',
    difficulty: 'Easy',
    type: 'mcq',
    topic: 'Digital Electronics',
    question: 'Which two logic gates are known as Universal Gates because any Boolean function can be implemented using only one type?',
    options: [
      'AND and OR',
      'XOR and XNOR',
      'NAND and NOR',
      'NOT and XOR'
    ],
    correctAnswer: 'NAND and NOR',
    explanation: 'Both NAND and NOR gates are functionally complete, meaning NOT, AND, OR, and complex combinational circuits can be built solely from either gate.'
  },
  {
    subjectId: 'electronics',
    difficulty: 'Medium',
    type: 'mcq',
    topic: 'Digital Electronics',
    question: 'Which combinational circuit selects one of 2^n data input lines and routes it to a single output line using n select lines?',
    options: ['Demultiplexer', 'Multiplexer (MUX)', 'Full Adder', 'Priority Encoder'],
    correctAnswer: 'Multiplexer (MUX)',
    explanation: 'A multiplexer acts as a digitally controlled selector switch, routing one of 2^n inputs to a single output based on n select bits.'
  },
  {
    subjectId: 'electronics',
    difficulty: 'Hard',
    type: 'mcq',
    topic: 'Digital Electronics',
    question: 'In a JK Flip-Flop, what happens to the output Q(n+1) on the active clock edge when J = 1 and K = 1?',
    options: [
      'Set to 1',
      'Reset to 0',
      'No change (Hold)',
      'Toggles to complement of Q(n)'
    ],
    correctAnswer: 'Toggles to complement of Q(n)',
    explanation: 'Unlike the invalid S=1, R=1 state in an SR flip-flop, J=1 and K=1 cleanly toggles the stored state to Q̄(n).'
  },
  {
    subjectId: 'electronics',
    difficulty: 'Medium',
    type: 'mcq',
    topic: 'Embedded & Protocols',
    question: 'How many signal wires does the I2C serial communication protocol use for bidirectional half-duplex communication?',
    options: [
      '2 wires (SDA and SCL)',
      '4 wires (MOSI, MISO, SCLK, SS)',
      '1 wire (TX only)',
      '3 wires (TX, RX, RTS)'
    ],
    correctAnswer: '2 wires (SDA and SCL)',
    explanation: 'I2C uses just two open-drain lines: Serial Data (SDA) and Serial Clock (SCL), supporting multiple addressed peripherals.'
  },
  {
    subjectId: 'electronics',
    difficulty: 'Hard',
    type: 'mcq',
    topic: 'Embedded & IoT',
    question: 'Which wireless protocol is specifically designed for low-power, low-data-rate mesh networking in IoT home automation and sensor nodes?',
    options: ['Wi-Fi (IEEE 802.11ac)', 'Zigbee (IEEE 802.15.4)', 'Ethernet', 'SPI'],
    correctAnswer: 'Zigbee (IEEE 802.15.4)',
    explanation: 'Zigbee operates on IEEE 802.15.4 with low power consumption and self-healing mesh topology ideal for battery-powered IoT devices.'
  },
  {
    subjectId: 'electronics',
    difficulty: 'Hard',
    type: 'mcq',
    topic: 'Embedded & EV BMS',
    question: 'In an Electric Vehicle Battery Management System (BMS), which microcontroller peripheral converts analog cell voltage and thermistor readings into digital values?',
    options: ['PWM Timer', 'GPIO Output Latch', 'Analog-to-Digital Converter (ADC)', 'UART Transceiver'],
    correctAnswer: 'Analog-to-Digital Converter (ADC)',
    explanation: 'An ADC samples continuous analog voltages from battery cells and temperature sensors and quantizes them into digital codes for the MCU.'
  },
  {
    subjectId: 'electronics',
    difficulty: 'Easy',
    type: 'true_false',
    topic: 'Op-Amps',
    question: 'An ideal operational amplifier has infinite open-loop voltage gain, infinite input impedance, and zero output impedance.',
    options: ['True', 'False'],
    correctAnswer: 'True',
    explanation: 'Ideal op-amp assumptions include infinite gain (A_OL → ∞), infinite input resistance (draws zero input current), and zero output resistance.'
  },
  {
    subjectId: 'electronics',
    difficulty: 'Medium',
    type: 'true_false',
    topic: 'Embedded & Protocols',
    question: 'UART communication requires a shared external clock wire between the transmitter and receiver.',
    options: ['True', 'False'],
    correctAnswer: 'False',
    explanation: 'UART (Universal Asynchronous Receiver-Transmitter) is asynchronous; both devices agree on a preset baud rate instead of sharing a clock line.'
  },
  {
    subjectId: 'electronics',
    difficulty: 'Medium',
    type: 'true_false',
    topic: 'BJTs',
    question: 'In a BJT, the emitter region is the most heavily doped and the collector region has the largest physical area.',
    options: ['True', 'False'],
    correctAnswer: 'True',
    explanation: 'Heavy emitter doping maximizes carrier injection, while a larger collector area safely dissipates the heat generated during reverse-biased collection.'
  },
  {
    subjectId: 'electronics',
    difficulty: 'Hard',
    type: 'true_false',
    topic: 'Digital Electronics',
    question: 'A Half Adder can add three single-bit inputs including a carry-in from a previous stage.',
    options: ['True', 'False'],
    correctAnswer: 'False',
    explanation: 'A Half Adder only adds two 1-bit inputs (A and B); a Full Adder is required to include a Carry-in (Cin) bit.'
  },
  {
    subjectId: "electronics",
    difficulty: "Easy",
    type: "msq",
    topic: "Op-Amps",
    question: "Which of the following are characteristics of an ideal op-amp? (Select all that apply)",
    options: ["Infinite input impedance", "Zero output impedance", "Infinite open-loop gain", "Infinite output impedance"],
    correctAnswer: ["Infinite input impedance", "Zero output impedance", "Infinite open-loop gain"],
    explanation: "An ideal op-amp has infinite input impedance, zero output impedance and infinite open-loop gain (plus infinite bandwidth and zero offset)."
  },
  {
    subjectId: "electronics",
    difficulty: "Medium",
    type: "msq",
    topic: "Op-Amps",
    question: "Which of the following op-amp circuits use negative feedback? (Select all that apply)",
    options: ["Inverting amplifier", "Voltage follower", "Non-inverting amplifier", "Open-loop comparator"],
    correctAnswer: ["Inverting amplifier", "Voltage follower", "Non-inverting amplifier"],
    explanation: "Amplifiers and the voltage follower feed the output back to the inverting input. A comparator runs open-loop (no feedback) so its output saturates."
  },
  {
    subjectId: "electronics",
    difficulty: "Hard",
    type: "msq",
    topic: "BJTs",
    question: "Which statements about a BJT in the saturation region are true? (Select all that apply)",
    options: ["Both junctions are forward biased", "V_CE is very small (about 0.2 V)", "It behaves like a closed switch between collector and emitter", "I_C is always exactly β × I_B"],
    correctAnswer: ["Both junctions are forward biased", "V_CE is very small (about 0.2 V)", "It behaves like a closed switch between collector and emitter"],
    explanation: "In saturation both junctions are forward biased and V_CE(sat) is small, so the BJT acts like a closed switch; I_C < β·I_B there."
  },
  {
    subjectId: "electronics",
    difficulty: "Medium",
    type: "numerical",
    topic: "Op-Amps",
    question: "An inverting op-amp amplifier has R1 = 10 kΩ and Rf = 100 kΩ. What is its closed-loop voltage gain?",
    correctAnswer: "-10",
    tolerance: 0.01,
    explanation: "Inverting gain Av = −Rf / R1 = −100 / 10 = −10."
  },
  {
    subjectId: "electronics",
    difficulty: "Hard",
    type: "numerical",
    topic: "BJTs",
    question: "A BJT has current gain β = 100 and base current I_B = 20 µA in the active region. Find the collector current I_C.",
    correctAnswer: "2",
    unit: "mA",
    tolerance: 0.01,
    explanation: "I_C = β × I_B = 100 × 20 µA = 2000 µA = 2 mA."
  },

  // ==================== 2. FUNDAMENTALS OF MECHANICAL ENGINEERING (20) ====================
  {
    subjectId: 'mechanical',
    difficulty: 'Easy',
    type: 'mcq',
    topic: 'Mechanics & Materials',
    question: 'According to Hooke’s Law, within the elastic limit of a material, what is the ratio of tensile stress to tensile strain called?',
    options: [
      'Bulk Modulus',
      'Modulus of Rigidity',
      'Young’s Modulus (Modulus of Elasticity)',
      'Poisson’s Ratio'
    ],
    correctAnswer: 'Young’s Modulus (Modulus of Elasticity)',
    explanation: 'Within the proportional/elastic limit, normal stress is directly proportional to linear strain, and the constant of proportionality is Young’s Modulus (E).'
  },
  {
    subjectId: 'mechanical',
    difficulty: 'Medium',
    type: 'mcq',
    topic: 'Beams & Loads',
    question: 'For a simply supported beam of span L carrying a Uniformly Distributed Load (UDL) of w per unit length over the entire span, where does the maximum bending moment occur and what is its value?',
    options: [
      'At the supports; wL²/4',
      'At mid-span; wL²/8',
      'At mid-span; wL/4',
      'At quarter-span; wL²/12'
    ],
    correctAnswer: 'At mid-span; wL²/8',
    explanation: 'Shear force becomes zero at the center of a symmetrically UDL-loaded simply supported beam, producing a maximum bending moment of wL²/8.'
  },
  {
    subjectId: 'mechanical',
    difficulty: 'Easy',
    type: 'mcq',
    topic: 'Thermodynamics',
    question: 'Which type of thermodynamic system allows energy (heat/work) to cross its boundary, while mass remains constant inside the system?',
    options: ['Open system', 'Closed system', 'Isolated system', 'Adiabatic nozzle'],
    correctAnswer: 'Closed system',
    explanation: 'A closed system (control mass) permits heat and work interactions across the boundary but prohibits mass transfer.'
  },
  {
    subjectId: 'mechanical',
    difficulty: 'Medium',
    type: 'mcq',
    topic: 'Thermodynamics & Heat Transfer',
    question: 'Fourier’s Law governs which mode of heat transfer commonly engineered in CPU heat sinks and thermal interface pads?',
    options: ['Radiation', 'Natural convection', 'Conduction', 'Forced boiling'],
    correctAnswer: 'Conduction',
    explanation: 'Fourier’s Law of heat conduction states that heat flux through a solid is proportional to thermal conductivity and the negative temperature gradient.'
  },
  {
    subjectId: 'mechanical',
    difficulty: 'Hard',
    type: 'mcq',
    topic: 'Thermodynamics',
    question: 'Which law of thermodynamics establishes the concept of entropy and states that it is impossible to construct a heat engine that converts 100% of absorbed heat into work in a cycle?',
    options: [
      'Zeroth Law',
      'First Law',
      'Second Law (Kelvin-Planck statement)',
      'Third Law'
    ],
    correctAnswer: 'Second Law (Kelvin-Planck statement)',
    explanation: 'The Kelvin-Planck statement of the Second Law forbids a cyclic heat engine from operating by exchanging heat with only a single thermal reservoir.'
  },
  {
    subjectId: 'mechanical',
    difficulty: 'Easy',
    type: 'mcq',
    topic: 'Machine Elements',
    question: 'Which mechanical element is inserted between a shaft and a hub (such as a pulley or gear) to prevent relative rotation and transmit torque?',
    options: ['Ball bearing', 'Key', 'Gasket', 'Washer'],
    correctAnswer: 'Key',
    explanation: 'A key fits into keyways cut in both the shaft and the mating hub to lock them rotationally and transmit torque.'
  },
  {
    subjectId: 'mechanical',
    difficulty: 'Medium',
    type: 'mcq',
    topic: 'Machine Elements',
    question: 'Why are flexible couplings preferred over rigid couplings when connecting two shafts with slight angular or parallel misalignment?',
    options: [
      'They eliminate all friction without lubrication',
      'They accommodate minor misalignment and dampen shock/vibration',
      'They convert rotary motion into reciprocating motion',
      'They increase shaft RPM automatically'
    ],
    correctAnswer: 'They accommodate minor misalignment and dampen shock/vibration',
    explanation: 'Flexible couplings use elastomeric or metallic flexing elements to absorb small misalignments and torsional shocks between driving and driven shafts.'
  },
  {
    subjectId: 'mechanical',
    difficulty: 'Medium',
    type: 'mcq',
    topic: 'Machine Elements',
    question: 'Compared to ball bearings, why are cylindrical or tapered roller bearings generally chosen for heavier radial loads?',
    options: [
      'Rollers make line contact rather than point contact, distributing the load over a larger area',
      'Rollers have zero mass',
      'Ball bearings cannot rotate above 100 RPM',
      'Roller bearings eliminate the need for inner races'
    ],
    correctAnswer: 'Rollers make line contact rather than point contact, distributing the load over a larger area',
    explanation: 'Balls make point contact with races, whereas rollers make line contact, providing greater contact area and higher load-carrying capacity.'
  },
  {
    subjectId: 'mechanical',
    difficulty: 'Medium',
    type: 'mcq',
    topic: 'Manufacturing Processes',
    question: 'Which manufacturing process creates three-dimensional parts layer-by-layer directly from a digital CAD model?',
    options: [
      'Sand casting',
      'Additive Manufacturing (3D Printing)',
      'Drop forging',
      'Surface grinding'
    ],
    correctAnswer: 'Additive Manufacturing (3D Printing)',
    explanation: 'Unlike subtractive machining, additive manufacturing (3D printing) deposits or cures material layer-by-layer from sliced CAD geometry.'
  },
  {
    subjectId: 'mechanical',
    difficulty: 'Hard',
    type: 'mcq',
    topic: 'Manufacturing Processes',
    question: 'What is the primary distinction between soldering and brazing as metal joining processes?',
    options: [
      'Soldering melts the base metals completely while brazing does not',
      'Brazing uses filler metals with melting points above 450°C, whereas soldering uses filler below 450°C',
      'Soldering is only used for plastics',
      'Brazing cannot join dissimilar metals'
    ],
    correctAnswer: 'Brazing uses filler metals with melting points above 450°C, whereas soldering uses filler below 450°C',
    explanation: 'Neither process melts the base workpieces; both rely on capillary action, differentiated by the filler metal liquidus threshold of 450°C.'
  },
  {
    subjectId: 'mechanical',
    difficulty: 'Hard',
    type: 'mcq',
    topic: 'Mechatronics & CNC',
    question: 'In CNC (Computer Numerical Control) programming, what do G-codes primarily specify?',
    options: [
      'Toolpath geometry and positioning movements (e.g., rapid, linear, circular interpolation)',
      'Material chemical composition',
      'Coolant pH level',
      'Operator login credentials'
    ],
    correctAnswer: 'Toolpath geometry and positioning movements (e.g., rapid, linear, circular interpolation)',
    explanation: 'G-codes (preparatory codes like G00, G01, G02) command machine tool motion, while M-codes control auxiliary machine functions like spindle and coolant.'
  },
  {
    subjectId: 'mechanical',
    difficulty: 'Easy',
    type: 'true_false',
    topic: 'Machine Elements',
    question: 'Chain drives provide a positive, non-slip drive with an exact velocity ratio compared to flat belt drives.',
    options: ['True', 'False'],
    correctAnswer: 'True',
    explanation: 'Because chain links mesh positively with sprocket teeth, chain drives eliminate belt slip and maintain a constant velocity ratio.'
  },
  {
    subjectId: 'mechanical',
    difficulty: 'Easy',
    type: 'true_false',
    topic: 'Thermodynamics & Heat Transfer',
    question: 'Thermal radiation requires a material medium such as air or water to transfer heat from a hotter body to a colder body.',
    options: ['True', 'False'],
    correctAnswer: 'False',
    explanation: 'Thermal radiation transfers energy via electromagnetic waves and can propagate through a vacuum, unlike conduction or convection.'
  },
  {
    subjectId: 'mechanical',
    difficulty: 'Medium',
    type: 'true_false',
    topic: 'Manufacturing Processes',
    question: 'Milling is a machining operation where a multi-point rotating cutter removes material from a workpiece fed against the cutter.',
    options: ['True', 'False'],
    correctAnswer: 'True',
    explanation: 'Milling uses a rotating multi-tooth cutter to machine flat, contoured, or slotted surfaces as the workpiece feeds past it.'
  },
  {
    subjectId: 'mechanical',
    difficulty: 'Hard',
    type: 'true_false',
    topic: 'Mechatronics & Robotics',
    question: 'An open-loop mechatronic system uses continuous sensor feedback to compare actual output with the desired reference input.',
    options: ['True', 'False'],
    correctAnswer: 'False',
    explanation: 'A closed-loop (feedback) control system measures output via sensors to correct error; an open-loop system operates without feedback.'
  },
  {
    subjectId: "mechanical",
    difficulty: "Easy",
    type: "msq",
    topic: "Mechanics & Materials",
    question: "Which of the following are scalar quantities? (Select all that apply)",
    options: ["Mass", "Speed", "Force", "Energy"],
    correctAnswer: ["Mass", "Speed", "Energy"],
    explanation: "Mass, speed and energy have magnitude only. Force is a vector (magnitude and direction)."
  },
  {
    subjectId: "mechanical",
    difficulty: "Medium",
    type: "msq",
    topic: "Thermodynamics",
    question: "Which of the following are state functions (properties)? (Select all that apply)",
    options: ["Internal energy", "Enthalpy", "Entropy", "Work"],
    correctAnswer: ["Internal energy", "Enthalpy", "Entropy"],
    explanation: "State functions depend only on the system state. Work and heat are path functions."
  },
  {
    subjectId: "mechanical",
    difficulty: "Hard",
    type: "msq",
    topic: "Manufacturing",
    question: "Which of the following are metal-forming (deformation) processes? (Select all that apply)",
    options: ["Forging", "Rolling", "Extrusion", "Welding"],
    correctAnswer: ["Forging", "Rolling", "Extrusion"],
    explanation: "Forging, rolling and extrusion plastically deform metal. Welding is a joining process."
  },
  {
    subjectId: "mechanical",
    difficulty: "Easy",
    type: "numerical",
    topic: "Mechanics & Materials",
    question: "A tensile force of 10 kN acts on a bar of cross-sectional area 500 mm². Calculate the normal stress in MPa.",
    correctAnswer: "20",
    unit: "MPa",
    tolerance: 0.01,
    explanation: "σ = F / A = 10,000 N / 500 mm² = 20 N/mm² = 20 MPa."
  },
  {
    subjectId: "mechanical",
    difficulty: "Medium",
    type: "numerical",
    topic: "Thermodynamics",
    question: "A Carnot engine works between a source at 600 K and a sink at 300 K. What is its efficiency in percent?",
    correctAnswer: "50",
    unit: "%",
    tolerance: 0.01,
    explanation: "η = 1 − T_L / T_H = 1 − 300/600 = 0.5 = 50%."
  },

  // ==================== 3. PROFESSIONAL COMMUNICATION & TECHNICAL WRITING (20) ====================
  {
    subjectId: 'communication',
    difficulty: 'Easy',
    type: 'mcq',
    topic: 'Grammar',
    question: 'Choose the grammatically correct sentence following subject-verb agreement rules:',
    options: [
      'Neither the manager nor the engineers was notified about the downtime.',
      'Neither the manager nor the engineers were notified about the downtime.',
      'Neither the manager nor the engineers has been notified about the downtime.',
      'Neither the manager nor the engineers is notified about the downtime.'
    ],
    correctAnswer: 'Neither the manager nor the engineers were notified about the downtime.',
    explanation: 'With "neither...nor", the verb agrees with the nearer subject ("engineers", plural), requiring the plural verb "were".'
  },
  {
    subjectId: 'communication',
    difficulty: 'Medium',
    type: 'mcq',
    topic: 'Grammar',
    question: 'Why is active voice generally preferred over passive voice in technical instructions and user manuals?',
    options: [
      'It increases word count for longer reports',
      'It hides the person or system responsible for an action',
      'It makes the agent and action clear, direct, and concise',
      'It eliminates all verbs from sentences'
    ],
    correctAnswer: 'It makes the agent and action clear, direct, and concise',
    explanation: 'Active voice clearly identifies who performs what action, improving readability and reducing ambiguity in technical procedures.'
  },
  {
    subjectId: 'communication',
    difficulty: 'Easy',
    type: 'mcq',
    topic: 'Business Letters',
    question: 'In a standard full-block format business letter, how are all elements (date, inside address, salutation, body paragraphs, and complimentary close) aligned?',
    options: [
      'Centered on the page',
      'Flush left (left-aligned) with no paragraph indentation',
      'Right-aligned for dates and left-aligned for body',
      'Justified with 1-inch paragraph indents'
    ],
    correctAnswer: 'Flush left (left-aligned) with no paragraph indentation',
    explanation: 'Full-block format aligns every component flush to the left margin and uses blank lines between paragraphs instead of indentation.'
  },
  {
    subjectId: 'communication',
    difficulty: 'Medium',
    type: 'mcq',
    topic: 'Business Letters',
    question: 'Which complimentary close is the standard pairing when a formal business letter begins with "Dear Sir/Madam," (recipient name unknown)?',
    options: ['Yours lovingly,', 'Yours faithfully,', 'Cheers,', 'Best wishes,'],
    correctAnswer: 'Yours faithfully,',
    explanation: 'Traditional business correspondence convention pairs "Dear Sir/Madam" with "Yours faithfully," and named recipients ("Dear Mr. Sharma") with "Yours sincerely,".'
  },
  {
    subjectId: 'communication',
    difficulty: 'Medium',
    type: 'mcq',
    topic: 'Barriers to Communication',
    question: 'Misunderstanding caused by technical jargon, ambiguous acronyms, or words with multiple meanings is classified as which type of barrier?',
    options: [
      'Physical barrier',
      'Semantic (linguistic) barrier',
      'Mechanical barrier',
      'Chronological barrier'
    ],
    correctAnswer: 'Semantic (linguistic) barrier',
    explanation: 'Semantic barriers arise from differences in language, vocabulary, ambiguous phrasing, or unexplained jargon between sender and receiver.'
  },
  {
    subjectId: 'communication',
    difficulty: 'Easy',
    type: 'mcq',
    topic: 'Barriers to Communication',
    question: 'Which of the following is NOT one of the classic "7 Cs of Effective Communication"?',
    options: ['Clarity', 'Conciseness', 'Complexity', 'Courtesy'],
    correctAnswer: 'Complexity',
    explanation: 'The 7 Cs are Clarity, Conciseness, Concreteness, Correctness, Consideration, Completeness, and Courtesy—simplicity is favored over complexity.'
  },
  {
    subjectId: 'communication',
    difficulty: 'Medium',
    type: 'mcq',
    topic: 'Barriers to Communication',
    question: 'An employee hesitating to report a critical bug upward because of fear of a strict manager represents which communication barrier?',
    options: [
      'Organizational / Status barrier',
      'Hardware noise barrier',
      'Acoustic barrier',
      'Typographical barrier'
    ],
    correctAnswer: 'Organizational / Status barrier',
    explanation: 'Rigid hierarchy, fear of authority, and status differences create organizational and psychological barriers to upward communication.'
  },
  {
    subjectId: 'communication',
    difficulty: 'Hard',
    type: 'mcq',
    topic: 'Grammar',
    question: 'Identify the sentence that suffers from a "dangling modifier":',
    options: [
      'After compiling the code, the developer ran the unit tests.',
      'Running the simulation overnight, the laptop battery drained completely.',
      'Because the server crashed, the deployment was delayed.',
      'The team documented every API endpoint clearly.'
    ],
    correctAnswer: 'Running the simulation overnight, the laptop battery drained completely.',
    explanation: 'The modifier "Running the simulation overnight" incorrectly modifies "the laptop battery" rather than the person or computer running it.'
  },
  {
    subjectId: 'communication',
    difficulty: 'Hard',
    type: 'mcq',
    topic: 'Technical Writing',
    question: 'Which section of a formal technical report gives busy executives a brief standalone summary of purpose, methodology, key findings, and recommendations?',
    options: ['Appendix', 'Glossary', 'Abstract / Executive Summary', 'Bibliography'],
    correctAnswer: 'Abstract / Executive Summary',
    explanation: 'An Executive Summary or Abstract condenses the entire report’s core purpose, findings, and recommendations so decision-makers grasp the essence quickly.'
  },
  {
    subjectId: 'communication',
    difficulty: 'Easy',
    type: 'mcq',
    topic: 'Business Letters',
    question: 'In a formal letter, what does "Encl." written near the bottom left signify?',
    options: [
      'End of clause',
      'Enclosure (additional documents attached with the letter)',
      'Encrypted link',
      'Endorse copy'
    ],
    correctAnswer: 'Enclosure (additional documents attached with the letter)',
    explanation: '"Encl." alerts the recipient that supporting documents—such as invoices, resumes, or specification sheets—are included with the letter.'
  },
  {
    subjectId: 'communication',
    difficulty: 'Hard',
    type: 'mcq',
    topic: 'Technical Writing',
    question: 'Which sentence demonstrates proper parallel structure in technical documentation?',
    options: [
      'The script validates inputs, logs errors, and is generating a PDF report.',
      'The script validates inputs, logs errors, and generates a PDF report.',
      'The script validates inputs, error logging, and to generate a PDF report.',
      'The script is validating inputs, logs errors, and generated a PDF report.'
    ],
    correctAnswer: 'The script validates inputs, logs errors, and generates a PDF report.',
    explanation: 'Parallelism requires matching grammatical forms across items in a series ("validates..., logs..., and generates...").'
  },
  {
    subjectId: 'communication',
    difficulty: 'Easy',
    type: 'true_false',
    topic: 'Barriers to Communication',
    question: 'Communication is considered complete only when the receiver decodes the message and provides feedback to the sender.',
    options: ['True', 'False'],
    correctAnswer: 'True',
    explanation: 'Feedback closes the communication loop by confirming that the intended message was received and accurately understood.'
  },
  {
    subjectId: 'communication',
    difficulty: 'Medium',
    type: 'true_false',
    topic: 'Business Letters',
    question: 'A "Subject" line in a business letter should be a long multi-sentence paragraph explaining the whole background.',
    options: ['True', 'False'],
    correctAnswer: 'False',
    explanation: 'A subject line must be a crisp, single-line phrase summarizing the letter’s core topic for rapid filing and scanning.'
  },
  {
    subjectId: 'communication',
    difficulty: 'Medium',
    type: 'true_false',
    topic: 'Grammar',
    question: 'In technical writing, "affect" is usually used as a verb meaning to influence, whereas "effect" is commonly used as a noun meaning a result.',
    options: ['True', 'False'],
    correctAnswer: 'True',
    explanation: 'For example: "High temperature affects clock speed" (verb) and "The effect of throttling is lower performance" (noun).'
  },
  {
    subjectId: 'communication',
    difficulty: 'Hard',
    type: 'true_false',
    topic: 'Technical Writing',
    question: 'Internal memoranda (memos) typically omit the inside address and formal salutation used in external business letters.',
    options: ['True', 'False'],
    correctAnswer: 'True',
    explanation: 'Memos are internal organizational documents formatted with a To/From/Date/Subject header rather than external letter conventions.'
  },
  {
    subjectId: "communication",
    difficulty: "Easy",
    type: "msq",
    topic: "Effective Communication",
    question: "Which of the following are among the 7 Cs of effective communication? (Select all that apply)",
    options: ["Clarity", "Concreteness", "Courtesy", "Complexity"],
    correctAnswer: ["Clarity", "Concreteness", "Courtesy"],
    explanation: "The 7 Cs are Clarity, Conciseness, Concreteness, Correctness, Coherence, Completeness and Courtesy. Complexity is not one of them."
  },
  {
    subjectId: "communication",
    difficulty: "Medium",
    type: "msq",
    topic: "Barriers to Communication",
    question: "Which of the following are barriers to effective communication? (Select all that apply)",
    options: ["Physical noise", "Language differences", "Emotional barriers", "Active listening"],
    correctAnswer: ["Physical noise", "Language differences", "Emotional barriers"],
    explanation: "Noise, language differences and emotional barriers distort messages. Active listening is a remedy, not a barrier."
  },
  {
    subjectId: "communication",
    difficulty: "Hard",
    type: "msq",
    topic: "Technical Writing",
    question: "Which of the following are features of good technical writing? (Select all that apply)",
    options: ["Objectivity", "Accuracy", "Precise terminology", "Persuasive emotional language"],
    correctAnswer: ["Objectivity", "Accuracy", "Precise terminology"],
    explanation: "Technical writing is objective, accurate and precise; it avoids emotional or persuasive ornamentation."
  },
  {
    subjectId: "communication",
    difficulty: "Easy",
    type: "numerical",
    topic: "Effective Communication",
    question: "How many principles are there in the \"7 Cs\" of effective communication?",
    correctAnswer: "7",
    tolerance: 0,
    explanation: "The framework lists seven principles: Clarity, Conciseness, Concreteness, Correctness, Coherence, Completeness and Courtesy."
  },
  {
    subjectId: "communication",
    difficulty: "Medium",
    type: "numerical",
    topic: "Presentation Skills",
    question: "A speaker delivers 150 words in 2 minutes. What is the speaking rate in words per minute?",
    correctAnswer: "75",
    unit: "wpm",
    tolerance: 0,
    explanation: "Rate = 150 words / 2 minutes = 75 words per minute."
  },

  // ==================== 4. APPLIED CHEMISTRY FOR SMART SYSTEMS (20) ====================
  {
    subjectId: 'chemistry',
    difficulty: 'Easy',
    type: 'mcq',
    topic: 'PCB & Semiconductors',
    question: 'Which composite material—consisting of woven fiberglass cloth bonded with flame-retardant epoxy resin—is the industry standard substrate for rigid Printed Circuit Boards (PCBs)?',
    options: ['PVC', 'FR-4', 'Bakelite only', 'Polystyrene'],
    correctAnswer: 'FR-4',
    explanation: 'FR-4 (Flame Retardant 4) combines woven fiberglass and epoxy resin to offer high mechanical strength, electrical insulation, and flame resistance.'
  },
  {
    subjectId: 'chemistry',
    difficulty: 'Medium',
    type: 'mcq',
    topic: 'Semiconductors',
    question: 'Doping intrinsic silicon with a pentavalent impurity like Phosphorus or Arsenic produces which type of extrinsic semiconductor?',
    options: [
      'p-type semiconductor with holes as majority carriers',
      'n-type semiconductor with electrons as majority carriers',
      'Insulator with zero band gap',
      'Superconductor at room temperature'
    ],
    correctAnswer: 'n-type semiconductor with electrons as majority carriers',
    explanation: 'Pentavalent donor atoms contribute an extra valence electron to the conduction band, creating n-type silicon.'
  },
  {
    subjectId: 'chemistry',
    difficulty: 'Easy',
    type: 'mcq',
    topic: 'Energy Storage',
    question: 'During discharge of a standard Lithium-ion (Li-ion) battery, which direction do Li+ ions travel inside the electrolyte?',
    options: [
      'From cathode to anode',
      'From anode (graphite) to cathode (metal oxide)',
      'They remain fixed inside the copper foil',
      'They exit through the external wire'
    ],
    correctAnswer: 'From anode (graphite) to cathode (metal oxide)',
    explanation: 'During discharge, Li+ ions de-intercalate from the graphite anode, migrate through the electrolyte/separator, and intercalate into the cathode.'
  },
  {
    subjectId: 'chemistry',
    difficulty: 'Medium',
    type: 'mcq',
    topic: 'Energy Storage',
    question: 'How do supercapacitors (EDLCs) differ from Li-ion batteries in energy storage characteristics?',
    options: [
      'Supercapacitors have higher energy density and slower charge rates',
      'Supercapacitors store charge electrostatically, delivering very high power density and rapid charge/discharge cycles',
      'Supercapacitors cannot be recharged',
      'Supercapacitors only operate using hydrogen gas'
    ],
    correctAnswer: 'Supercapacitors store charge electrostatically, delivering very high power density and rapid charge/discharge cycles',
    explanation: 'Electric double-layer capacitors store energy physically at the electrode-electrolyte interface, enabling ultra-fast charging and high cycle life.'
  },
  {
    subjectId: 'chemistry',
    difficulty: 'Medium',
    type: 'mcq',
    topic: 'Energy Storage',
    question: 'In a Hydrogen-Oxygen Proton Exchange Membrane Fuel Cell (PEMFC), what is the sole chemical byproduct formed at the cathode?',
    options: ['Carbon dioxide', 'Sulfur dioxide', 'Pure water (H2O)', 'Methane'],
    correctAnswer: 'Pure water (H2O)',
    explanation: 'Protons crossing the PEM react with oxygen and external electrons at the cathode to produce clean water and heat.'
  },
  {
    subjectId: 'chemistry',
    difficulty: 'Easy',
    type: 'mcq',
    topic: 'Corrosion',
    question: 'Which sacrificial metal is commonly attached to steel ship hulls or underground pipelines to provide cathodic protection against corrosion?',
    options: ['Copper', 'Zinc or Magnesium', 'Gold', 'Silver'],
    correctAnswer: 'Zinc or Magnesium',
    explanation: 'Zinc and magnesium are more anodic (lower reduction potential) than iron, so they oxidize preferentially and protect the steel structure.'
  },
  {
    subjectId: 'chemistry',
    difficulty: 'Medium',
    type: 'mcq',
    topic: 'Nanomaterials',
    question: 'What is Graphene?',
    options: [
      'A 3D amorphous polymer',
      'A single-atom-thick 2D honeycomb lattice of sp2-hybridized carbon atoms',
      'A spherical silicon oxide nanoparticle',
      'A heavy rare-earth metal alloy'
    ],
    correctAnswer: 'A single-atom-thick 2D honeycomb lattice of sp2-hybridized carbon atoms',
    explanation: 'Graphene is a monolayer 2D sheet of sp2 carbon exhibiting extraordinary electrical conductivity, thermal conductivity, and tensile strength.'
  },
  {
    subjectId: 'chemistry',
    difficulty: 'Hard',
    type: 'mcq',
    topic: 'Nanomaterials & Sensors',
    question: 'Why do semiconductor Quantum Dots (QDs) emit different colors of light when their physical size changes?',
    options: [
      'Quantum confinement alters their discrete energy band gap as particle size changes',
      'Larger dots absorb X-rays from space',
      'They are dyed with food coloring',
      'Their crystal density becomes zero'
    ],
    correctAnswer: 'Quantum confinement alters their discrete energy band gap as particle size changes',
    explanation: 'When nanocrystal dimensions shrink below the exciton Bohr radius, quantum confinement widens the band gap, shifting emission toward blue.'
  },
  {
    subjectId: 'chemistry',
    difficulty: 'Medium',
    type: 'mcq',
    topic: 'Smart Sensors',
    question: 'What is an "Electronic Nose" (e-nose) designed to do?',
    options: [
      'Measure only pure air pressure',
      'Use an array of cross-reactive gas sensors and pattern-recognition algorithms to identify complex odors and volatile organic compounds',
      'Purify wastewater by reverse osmosis',
      'Detect seismic waves underground'
    ],
    correctAnswer: 'Use an array of cross-reactive gas sensors and pattern-recognition algorithms to identify complex odors and volatile organic compounds',
    explanation: 'An e-nose mimics biological olfaction by combining multiple gas/chemoresistive sensors with machine learning to classify aroma fingerprints.'
  },
  {
    subjectId: 'chemistry',
    difficulty: 'Easy',
    type: 'mcq',
    topic: 'E-Waste & Directives',
    question: 'What does the European Union RoHS Directive restrict in electrical and electronic equipment?',
    options: [
      'Use of copper traces on PCBs',
      'Use of specific hazardous substances such as Lead (Pb), Mercury (Hg), Cadmium (Cd), and hexavalent chromium',
      'Use of renewable solar chargers',
      'Export of aluminum heat sinks'
    ],
    correctAnswer: 'Use of specific hazardous substances such as Lead (Pb), Mercury (Hg), Cadmium (Cd), and hexavalent chromium',
    explanation: 'RoHS (Restriction of Hazardous Substances) limits toxic heavy metals and brominated flame retardants in electronics manufacturing, leading to lead-free solder.'
  },
  {
    subjectId: 'chemistry',
    difficulty: 'Hard',
    type: 'mcq',
    topic: 'E-Waste & Circular Economy',
    question: 'Which directive specifically governs the collection, recycling, and recovery targets for Waste Electrical and Electronic Equipment?',
    options: ['WEEE Directive', 'Kyoto Protocol', 'Ohm’s Directive', 'ISO 9001'],
    correctAnswer: 'WEEE Directive',
    explanation: 'The WEEE (Waste Electrical and Electronic Equipment) Directive mandates producer responsibility for recovering and recycling discarded electronics.'
  },
  {
    subjectId: 'chemistry',
    difficulty: 'Easy',
    type: 'true_false',
    topic: 'Energy Storage',
    question: 'Primary batteries (such as standard alkaline AA cells) are non-rechargeable because their electrode reactions are practically irreversible.',
    options: ['True', 'False'],
    correctAnswer: 'True',
    explanation: 'Primary cells convert chemical energy once and cannot be safely restored by passing reverse current, unlike secondary rechargeable cells.'
  },
  {
    subjectId: 'chemistry',
    difficulty: 'Medium',
    type: 'true_false',
    topic: 'Flexible Electronics',
    question: 'Polyimide (Kapton) and PET films are widely used as substrates in flexible electronics because they combine flexibility with thermal/electrical stability.',
    options: ['True', 'False'],
    correctAnswer: 'True',
    explanation: 'Flexible printed circuits (FPCs) rely on thin polymer substrates like polyimide that survive soldering temperatures and repeated bending.'
  },
  {
    subjectId: 'chemistry',
    difficulty: 'Medium',
    type: 'true_false',
    topic: 'Nanomaterials',
    question: 'Single-walled carbon nanotubes (SWCNTs) are always metallic conductors regardless of their chirality (rolling angle).',
    options: ['True', 'False'],
    correctAnswer: 'False',
    explanation: 'Depending on their chiral vector (armchair, zigzag, or chiral), carbon nanotubes can behave as either metallic conductors or semiconductors.'
  },
  {
    subjectId: 'chemistry',
    difficulty: 'Hard',
    type: 'true_false',
    topic: 'Smart Coatings',
    question: 'Self-healing smart coatings incorporate microcapsules or reversible chemical bonds that repair micro-cracks to prevent substrate corrosion.',
    options: ['True', 'False'],
    correctAnswer: 'True',
    explanation: 'When a scratch ruptures embedded healing-agent microcapsules, the agent polymerizes in the crack and restores barrier protection.'
  },
  {
    subjectId: "chemistry",
    difficulty: "Easy",
    type: "msq",
    topic: "CNTs & Graphene",
    question: "Which of the following are allotropes of carbon? (Select all that apply)",
    options: ["Graphene", "Diamond", "Fullerene", "Silicon"],
    correctAnswer: ["Graphene", "Diamond", "Fullerene"],
    explanation: "Graphene, diamond and fullerenes are carbon allotropes. Silicon is a different element."
  },
  {
    subjectId: "chemistry",
    difficulty: "Medium",
    type: "msq",
    topic: "E-Waste & RoHS",
    question: "Which of the following substances are restricted under RoHS? (Select all that apply)",
    options: ["Lead", "Mercury", "Cadmium", "Iron"],
    correctAnswer: ["Lead", "Mercury", "Cadmium"],
    explanation: "RoHS restricts lead, mercury, cadmium, hexavalent chromium, PBB and PBDE. Iron is not restricted."
  },
  {
    subjectId: "chemistry",
    difficulty: "Hard",
    type: "msq",
    topic: "Corrosion & Coatings",
    question: "Which of the following methods help prevent corrosion of iron structures? (Select all that apply)",
    options: ["Cathodic protection", "Galvanizing (zinc coating)", "Applying protective paint", "Exposing the metal to acidic moisture"],
    correctAnswer: ["Cathodic protection", "Galvanizing (zinc coating)", "Applying protective paint"],
    explanation: "Cathodic protection, zinc coating and paint isolate or protect the metal. Acidic moisture accelerates corrosion."
  },
  {
    subjectId: "chemistry",
    difficulty: "Medium",
    type: "numerical",
    topic: "Acids & Bases",
    question: "What is the pH of a 0.001 M solution of HCl (a strong acid)?",
    correctAnswer: "3",
    tolerance: 0.01,
    explanation: "HCl dissociates completely, so [H+] = 10⁻³ M and pH = −log(10⁻³) = 3."
  },
  {
    subjectId: "chemistry",
    difficulty: "Hard",
    type: "numerical",
    topic: "Li-ion Batteries",
    question: "A Li-ion cell has a capacity of 2000 mAh at a nominal voltage of 3.7 V. Calculate its stored energy in Wh.",
    correctAnswer: "7.4",
    unit: "Wh",
    tolerance: 0.01,
    explanation: "Energy = V × capacity = 3.7 V × 2 Ah = 7.4 Wh."
  },

  // ==================== 5. CALCULUS AND LINEAR ALGEBRA (20) ====================
  {
    subjectId: 'calculus',
    difficulty: 'Easy',
    type: 'mcq',
    topic: 'Differential Calculus',
    question: 'Which condition is NOT required for Rolle’s Theorem to hold for a function f(x) on [a, b]?',
    options: [
      'f(x) is continuous on the closed interval [a, b]',
      'f(x) is differentiable on the open interval (a, b)',
      'f(a) = f(b)',
      'f(x) must be strictly increasing on [a, b]'
    ],
    correctAnswer: 'f(x) must be strictly increasing on [a, b]',
    explanation: 'Rolle’s Theorem requires continuity on [a, b], differentiability on (a, b), and f(a) = f(b), guaranteeing at least one c in (a, b) with f′(c) = 0.'
  },
  {
    subjectId: 'calculus',
    difficulty: 'Medium',
    type: 'mcq',
    topic: 'Differential Calculus',
    question: 'What is the Maclaurin series expansion of e^x up to the x³ term?',
    options: [
      '1 + x + x²/2 + x³/6',
      '1 - x + x²/2 - x³/6',
      'x - x³/6 + x⁵/120',
      '1 + x + x² + x³'
    ],
    correctAnswer: '1 + x + x²/2 + x³/6',
    explanation: 'Since all derivatives of e^x at x = 0 equal 1, the Maclaurin series is ∑ x^n / n! = 1 + x + x²/2! + x³/3! + ...'
  },
  {
    subjectId: 'calculus',
    difficulty: 'Medium',
    type: 'mcq',
    topic: 'Multivariable Calculus',
    question: 'If u(x, y) is a homogeneous function of degree n in x and y, Euler’s Theorem states that x(∂u/∂x) + y(∂u/∂y) equals:',
    options: ['0', 'n u', '(n - 1) u', 'u / n'],
    correctAnswer: 'n u',
    explanation: 'Euler’s Theorem on homogeneous functions gives x ∂u/∂x + y ∂u/∂y = n·u for degree n.'
  },
  {
    subjectId: 'calculus',
    difficulty: 'Hard',
    type: 'mcq',
    topic: 'Multivariable Calculus',
    question: 'In polar coordinates x = r cos θ and y = r sin θ, what is the Jacobian J = ∂(x, y) / ∂(r, θ)?',
    options: ['1', 'r', 'r²', 'cos θ sin θ'],
    correctAnswer: 'r',
    explanation: 'Computing the determinant |cos θ, -r sin θ; sin θ, r cos θ| gives r(cos²θ + sin²θ) = r.'
  },
  {
    subjectId: 'calculus',
    difficulty: 'Medium',
    type: 'mcq',
    topic: 'Integral Calculus',
    question: 'What is the value of the Gamma function Γ(5)?',
    options: ['5', '24', '120', '6'],
    correctAnswer: '24',
    explanation: 'For positive integers n, Γ(n) = (n - 1)!, so Γ(5) = 4! = 24.'
  },
  {
    subjectId: 'calculus',
    difficulty: 'Hard',
    type: 'mcq',
    topic: 'Integral Calculus',
    question: 'Which relation connects the Beta function B(m, n) and the Gamma function Γ?',
    options: [
      'B(m, n) = Γ(m + n) / [Γ(m) Γ(n)]',
      'B(m, n) = [Γ(m) Γ(n)] / Γ(m + n)',
      'B(m, n) = Γ(m) + Γ(n)',
      'B(m, n) = Γ(mn)'
    ],
    correctAnswer: 'B(m, n) = [Γ(m) Γ(n)] / Γ(m + n)',
    explanation: 'The fundamental Beta-Gamma identity is B(m, n) = Γ(m)Γ(n) / Γ(m + n) for m > 0, n > 0.'
  },
  {
    subjectId: 'calculus',
    difficulty: 'Easy',
    type: 'mcq',
    topic: 'Matrices & Rank',
    question: 'What is the rank of a 3×3 identity matrix I₃?',
    options: ['0', '1', '2', '3'],
    correctAnswer: '3',
    explanation: 'All three rows (and columns) of I₃ are linearly independent and its determinant is 1 ≠ 0, so rank(I₃) = 3.'
  },
  {
    subjectId: 'calculus',
    difficulty: 'Medium',
    type: 'mcq',
    topic: 'Linear Systems',
    question: 'According to the Rouché-Capelli Theorem, a non-homogeneous linear system AX = B is consistent (has at least one solution) if and only if:',
    options: [
      'rank(A) < rank([A | B])',
      'rank(A) = rank([A | B])',
      'det(A) = 0 always',
      'B is a zero vector only'
    ],
    correctAnswer: 'rank(A) = rank([A | B])',
    explanation: 'A system AX = B has solutions iff the coefficient matrix A and the augmented matrix [A | B] have the same rank.'
  },
  {
    subjectId: 'calculus',
    difficulty: 'Easy',
    type: 'mcq',
    topic: 'Eigenvalues & Eigenvectors',
    question: 'For any square matrix A, the sum of all its eigenvalues equals:',
    options: [
      'Determinant of A',
      'Trace of A (sum of main diagonal elements)',
      'Rank of A',
      'Zero'
    ],
    correctAnswer: 'Trace of A (sum of main diagonal elements)',
    explanation: 'By properties of the characteristic polynomial, ∑ λ_i = trace(A) and ∏ λ_i = det(A).'
  },
  {
    subjectId: 'calculus',
    difficulty: 'Medium',
    type: 'mcq',
    topic: 'Eigenvalues & Eigenvectors',
    question: 'What does the Cayley-Hamilton Theorem state about a square matrix A?',
    options: [
      'Every square matrix is invertible',
      'Every square matrix satisfies its own characteristic equation',
      'All eigenvalues of any matrix are positive',
      'Matrix multiplication is always commutative'
    ],
    correctAnswer: 'Every square matrix satisfies its own characteristic equation',
    explanation: 'If p(λ) = det(A - λI) = 0 is the characteristic equation, Cayley-Hamilton guarantees p(A) = 0, useful for computing A⁻¹ and powers of A.'
  },
  {
    subjectId: 'calculus',
    difficulty: 'Hard',
    type: 'mcq',
    topic: 'Matrices & Rank',
    question: 'A square real matrix A is called Orthogonal if:',
    options: [
      'Aᵀ = -A',
      'AᵀA = AAᵀ = I (i.e., A⁻¹ = Aᵀ)',
      'A² = 0',
      'Every entry of A is zero'
    ],
    correctAnswer: 'AᵀA = AAᵀ = I (i.e., A⁻¹ = Aᵀ)',
    explanation: 'An orthogonal matrix has orthonormal rows and columns, meaning its transpose equals its inverse and det(A) = ±1.'
  },
  {
    subjectId: 'calculus',
    difficulty: 'Easy',
    type: 'true_false',
    topic: 'Eigenvalues & Eigenvectors',
    question: 'The product of the eigenvalues of a square matrix A is equal to the determinant of A.',
    options: ['True', 'False'],
    correctAnswer: 'True',
    explanation: 'Setting λ = 0 in det(A - λI) = ∏(λ_i - λ) shows det(A) equals the product of all eigenvalues (counted with multiplicity).'
  },
  {
    subjectId: 'calculus',
    difficulty: 'Easy',
    type: 'true_false',
    topic: 'Matrices & Rank',
    question: 'Elementary row operations change the rank of a matrix.',
    options: ['True', 'False'],
    correctAnswer: 'False',
    explanation: 'Elementary row operations are invertible and preserve the row space and rank of a matrix.'
  },
  {
    subjectId: 'calculus',
    difficulty: 'Medium',
    type: 'true_false',
    topic: 'Eigenvalues & Eigenvectors',
    question: 'All eigenvalues of a real symmetric matrix (or a Hermitian matrix) are strictly real numbers.',
    options: ['True', 'False'],
    correctAnswer: 'True',
    explanation: 'By the Spectral Theorem, every eigenvalue of a real symmetric (Aᵀ = A) or Hermitian (A* = A) matrix is real.'
  },
  {
    subjectId: 'calculus',
    difficulty: 'Hard',
    type: 'true_false',
    topic: 'Multivariable Calculus',
    question: 'At a stationary point (a, b) of f(x, y) where rt - s² < 0 (with r = f_xx, s = f_xy, t = f_yy), the function attains a local maximum.',
    options: ['True', 'False'],
    correctAnswer: 'False',
    explanation: 'When the Hessian discriminant rt - s² < 0, the stationary point is a saddle point, neither a local maximum nor a local minimum.'
  },
  {
    subjectId: "calculus",
    difficulty: "Easy",
    type: "msq",
    topic: "Differentiation",
    question: "Which of the following derivative formulas are correct? (Select all that apply)",
    options: ["d/dx (sin x) = cos x", "d/dx (eˣ) = eˣ", "d/dx (ln x) = 1/x", "d/dx (cos x) = sin x"],
    correctAnswer: ["d/dx (sin x) = cos x", "d/dx (eˣ) = eˣ", "d/dx (ln x) = 1/x"],
    explanation: "The derivative of cos x is −sin x, not sin x. The other three are correct."
  },
  {
    subjectId: "calculus",
    difficulty: "Medium",
    type: "msq",
    topic: "Eigenvalues",
    question: "Which statements are true for a real symmetric matrix? (Select all that apply)",
    options: ["All eigenvalues are real", "Eigenvectors of distinct eigenvalues are orthogonal", "It is diagonalizable", "All eigenvalues are positive"],
    correctAnswer: ["All eigenvalues are real", "Eigenvectors of distinct eigenvalues are orthogonal", "It is diagonalizable"],
    explanation: "By the spectral theorem a real symmetric matrix has real eigenvalues and is orthogonally diagonalizable. Eigenvalues need not be positive."
  },
  {
    subjectId: "calculus",
    difficulty: "Hard",
    type: "msq",
    topic: "Matrices",
    question: "Which of the following are equivalent to an n × n matrix A being invertible? (Select all that apply)",
    options: ["det(A) ≠ 0", "rank(A) = n", "The columns of A are linearly independent", "0 is an eigenvalue of A"],
    correctAnswer: ["det(A) ≠ 0", "rank(A) = n", "The columns of A are linearly independent"],
    explanation: "Invertibility means non-zero determinant, full rank and independent columns. A zero eigenvalue means A is singular."
  },
  {
    subjectId: "calculus",
    difficulty: "Easy",
    type: "numerical",
    topic: "Integration",
    question: "Evaluate the definite integral ∫ from 0 to 1 of 3x² dx.",
    correctAnswer: "1",
    tolerance: 0.01,
    explanation: "∫3x² dx = x³; evaluated from 0 to 1 gives 1 − 0 = 1."
  },
  {
    subjectId: "calculus",
    difficulty: "Medium",
    type: "numerical",
    topic: "Matrices",
    question: "Find the determinant of the matrix [[2, 3], [1, 4]].",
    correctAnswer: "5",
    tolerance: 0.01,
    explanation: "det = (2)(4) − (3)(1) = 8 − 3 = 5."
  },

  // ==================== 6. PROGRAMMING LANGUAGES: C & PYTHON (20) ====================
  {
    subjectId: 'programming',
    difficulty: 'Easy',
    type: 'mcq',
    topic: 'C Pointers',
    question: 'In C, given `int x = 25; int *ptr = &x;`, which expression evaluates to the value 25?',
    options: ['&ptr', 'ptr', '*ptr', '&x'],
    correctAnswer: '*ptr',
    explanation: '`&x` gives the address of `x`, `ptr` holds that address, and the dereference operator `*ptr` fetches the value stored at that address (25).'
  },
  {
    subjectId: 'programming',
    difficulty: 'Medium',
    type: 'mcq',
    topic: 'C Pointers & Arrays',
    question: 'On a 64-bit system where `sizeof(int)` is 4 bytes, if `int arr[4] = {10, 20, 30, 40};` starts at memory address `1000`, what address does `arr + 2` evaluate to?',
    options: ['1002', '1004', '1008', '1016'],
    correctAnswer: '1008',
    explanation: 'Pointer arithmetic scales by the size of the pointed type: `arr + 2` advances by `2 * sizeof(int)` = 8 bytes, giving address 1008.'
  },
  {
    subjectId: 'programming',
    difficulty: 'Easy',
    type: 'mcq',
    topic: 'C Loops',
    question: 'Which C loop guarantees that its body executes at least once even if the loop condition is initially false?',
    options: ['for loop', 'while loop', 'do-while loop', 'nested if statement'],
    correctAnswer: 'do-while loop',
    explanation: 'A `do-while` loop is exit-controlled: it executes the block first and evaluates the condition at the end.'
  },
  {
    subjectId: 'programming',
    difficulty: 'Medium',
    type: 'mcq',
    topic: 'C Functions',
    question: 'What is the output of calling `swap(&a, &b)` in C when `swap` accepts `int *x, int *y` and swaps `*x` and `*y`?',
    options: [
      'Only local copies inside swap change; a and b remain unchanged',
      'The original variables a and b in the caller are swapped (Call by Reference)',
      'A syntax error because & cannot be passed to functions',
      'a and b both become zero'
    ],
    correctAnswer: 'The original variables a and b in the caller are swapped (Call by Reference)',
    explanation: 'Passing pointers allows the function to dereference the caller’s memory addresses and mutate `a` and `b` directly.'
  },
  {
    subjectId: 'programming',
    difficulty: 'Hard',
    type: 'mcq',
    topic: 'C Pointers',
    question: 'What is a "dangling pointer" in C?',
    options: [
      'A pointer initialized to NULL',
      'A pointer that still holds the address of memory that has already been freed or gone out of scope',
      'A pointer to a constant integer',
      'A pointer declared inside `main()`'
    ],
    correctAnswer: 'A pointer that still holds the address of memory that has already been freed or gone out of scope',
    explanation: 'Dereferencing a pointer after `free(ptr)` or after a local stack variable goes out of scope leads to undefined behavior.'
  },
  {
    subjectId: 'programming',
    difficulty: 'Easy',
    type: 'mcq',
    topic: 'Python Data Structures',
    question: 'Which Python data structure stores unique unordered elements and supports mathematical operations like union (`|`) and intersection (`&`)?',
    options: ['list', 'tuple', 'set', 'string'],
    correctAnswer: 'set',
    explanation: 'A Python `set` automatically enforces uniqueness and provides fast membership testing plus union, intersection, and difference operations.'
  },
  {
    subjectId: 'programming',
    difficulty: 'Medium',
    type: 'mcq',
    topic: 'Python Dictionaries',
    question: 'In Python, what happens if you access a missing key using `d.get("score", 0)` instead of `d["score"]`?',
    options: [
      'It raises a KeyError',
      'It returns the default value 0 without raising an exception',
      'It deletes the dictionary',
      'It inserts "score": 0 permanently into d'
    ],
    correctAnswer: 'It returns the default value 0 without raising an exception',
    explanation: '`dict.get(key, default)` safely returns `default` (or `None` if omitted) when `key` is absent, avoiding a `KeyError`.'
  },
  {
    subjectId: 'programming',
    difficulty: 'Medium',
    type: 'mcq',
    topic: 'Python Lists & Slicing',
    question: 'What does `nums = [10, 20, 30, 40, 50]; print(nums[1:4])` output in Python?',
    options: [
      '[10, 20, 30, 40]',
      '[20, 30, 40]',
      '[20, 30, 40, 50]',
      '[10, 20, 30]'
    ],
    correctAnswer: '[20, 30, 40]',
    explanation: 'Python slicing `list[start:stop]` includes `start` (index 1 → 20) and excludes `stop` (index 4 → 50), yielding `[20, 30, 40]`.'
  },
  {
    subjectId: 'programming',
    difficulty: 'Medium',
    type: 'mcq',
    topic: 'Python OOP',
    question: 'In a Python class, what is the purpose of the `__init__` method and the `self` parameter?',
    options: [
      '`__init__` destroys objects and `self` points to the parent module',
      '`__init__` initializes a newly created object’s attributes, and `self` refers to the current instance',
      '`__init__` makes all methods static',
      '`self` is a global variable shared across all classes'
    ],
    correctAnswer: '`__init__` initializes a newly created object’s attributes, and `self` refers to the current instance',
    explanation: 'Python calls `__init__(self, ...)` automatically upon instantiation so each object instance can bind its own attributes via `self`.'
  },
  {
    subjectId: 'programming',
    difficulty: 'Hard',
    type: 'mcq',
    topic: 'Python Loops & Comprehensions',
    question: 'What does the list comprehension `[x * x for x in range(5) if x % 2 == 0]` evaluate to?',
    options: ['[0, 4, 16]', '[1, 9]', '[0, 2, 4]', '[4, 16]'],
    correctAnswer: '[0, 4, 16]',
    explanation: '`range(5)` yields 0,1,2,3,4; filtering even numbers gives 0, 2, 4, whose squares are `[0, 4, 16]`.'
  },
  {
    subjectId: 'programming',
    difficulty: 'Hard',
    type: 'mcq',
    topic: 'Python OOP',
    question: 'Which OOP principle allows a subclass (e.g., `ElectricCar`) to provide its own implementation of a method already defined in its parent class (`Car`)?',
    options: ['Method Overriding (Polymorphism)', 'Deadlock', 'Pointer Casting', 'Recursion'],
    correctAnswer: 'Method Overriding (Polymorphism)',
    explanation: 'Method overriding lets a child class redefine an inherited method so objects respond polymorphically to the same method call.'
  },
  {
    subjectId: 'programming',
    difficulty: 'Easy',
    type: 'true_false',
    topic: 'Python Data Structures',
    question: 'In Python, tuples are immutable, meaning their elements cannot be modified in place after creation.',
    options: ['True', 'False'],
    correctAnswer: 'True',
    explanation: 'Unlike lists, tuples are immutable sequences—attempting item assignment like `t[0] = 5` raises a `TypeError`.'
  },
  {
    subjectId: 'programming',
    difficulty: 'Medium',
    type: 'true_false',
    topic: 'C Functions',
    question: 'In C, a function declared with return type `void` cannot contain an early `return;` statement.',
    options: ['True', 'False'],
    correctAnswer: 'False',
    explanation: 'A `void` function cannot return a value, but it may use `return;` (with no expression) to exit the function early.'
  },
  {
    subjectId: 'programming',
    difficulty: 'Medium',
    type: 'true_false',
    topic: 'Python Dictionaries',
    question: 'A Python list can be used directly as a key inside a Python dictionary.',
    options: ['True', 'False'],
    correctAnswer: 'False',
    explanation: 'Dictionary keys must be hashable (immutable). Mutable types like `list` raise `TypeError: unhashable type: \'list\'`, whereas tuples of immutables are valid keys.'
  },
  {
    subjectId: 'programming',
    difficulty: 'Hard',
    type: 'true_false',
    topic: 'C Pointers',
    question: 'In C, `malloc(n * sizeof(int))` initializes all allocated bytes to zero automatically.',
    options: ['True', 'False'],
    correctAnswer: 'False',
    explanation: '`malloc()` leaves allocated heap memory uninitialized (garbage values); `calloc()` is the function that zero-initializes memory.'
  },
  {
    subjectId: "programming",
    difficulty: "Easy",
    type: "msq",
    topic: "C Basics",
    question: "Which of the following are valid built-in data types in C? (Select all that apply)",
    options: ["int", "float", "char", "string"],
    correctAnswer: ["int", "float", "char"],
    explanation: "C has int, float and char as built-in types. There is no built-in string type; strings are char arrays."
  },
  {
    subjectId: "programming",
    difficulty: "Medium",
    type: "msq",
    topic: "Python Data Structures",
    question: "Which of the following Python types are mutable? (Select all that apply)",
    options: ["list", "dict", "set", "tuple"],
    correctAnswer: ["list", "dict", "set"],
    explanation: "Lists, dictionaries and sets can be modified in place. Tuples are immutable."
  },
  {
    subjectId: "programming",
    difficulty: "Hard",
    type: "msq",
    topic: "C Pointers",
    question: "Which statements about C pointers are true? (Select all that apply)",
    options: ["A pointer stores a memory address", "The * operator dereferences a pointer", "Pointer arithmetic scales by the size of the pointed-to type", "A pointer can never hold NULL"],
    correctAnswer: ["A pointer stores a memory address", "The * operator dereferences a pointer", "Pointer arithmetic scales by the size of the pointed-to type"],
    explanation: "Pointers hold addresses, *p accesses the value and p+1 advances by sizeof(*p) bytes. Pointers can be NULL."
  },
  {
    subjectId: "programming",
    difficulty: "Easy",
    type: "numerical",
    topic: "C Basics",
    question: "On most modern systems, what is the value of sizeof(int) in bytes in C?",
    correctAnswer: "4",
    unit: "bytes",
    tolerance: 0,
    explanation: "An int is typically 4 bytes (32 bits) on common platforms."
  },
  {
    subjectId: "programming",
    difficulty: "Medium",
    type: "numerical",
    topic: "Python Basics",
    question: "What is the output of len(range(2, 20, 3)) in Python?",
    correctAnswer: "6",
    tolerance: 0,
    explanation: "range(2, 20, 3) yields 2, 5, 8, 11, 14, 17, which is 6 elements."
  }
];
