# AKTU PrepHub — B.Tech 1st Year CSE Online Quiz Application

A full-stack, responsive online quiz and assessment web application built around the **AKTU (Dr. A.P.J. Abdul Kalam Technical University) B.Tech 1st Year CSE Syllabus**.

---
## *link*
| https://aktu-quiz-app.onrender.com/ |

## 1. Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 19 (Vite 8), Tailwind CSS v4 (`@tailwindcss/vite`), Lucide Icons (`lucide-react`), Recharts (`recharts`) |
| **Backend** | Node.js (v22+), Express 5 (`express`), CORS (`cors`) |
| **Database** | SQLite via Node.js built-in `node:sqlite` (`DatabaseSync`) stored in `quiz.db` (WAL mode enabled) |

---

## 2. Syllabus Coverage & Seeded Question Bank

On initial startup, `initDatabase()` in `server/db.js` automatically seeds **120 questions** (**20 questions per subject**) from `server/seedData.js` across **3 difficulty levels** (`Easy`, `Medium`, `Hard`) and **3 question formats** (`mcq`, `true_false`, `open_ended`).

1. **Applied Chemistry (`chemistry` — `AAS102D`)**
   - Electronic Materials & Energy Storage (FR-4 PCBs, n-type doping, semiconductor conductivity vs. temperature, Li-ion battery ion flow, primary vs. secondary cells, supercapacitors, PEM fuel cells).
   - Sensors, Nanomaterials & Coatings (electrochemical biosensors, electronic noses, graphene, SWCNTs, quantum dots, polyimide flexible substrates, cathodic protection, wet corrosion, self-healing smart coatings).
   - E-Waste & Directives (RoHS Directive, WEEE Directive, circular economy / urban mining, pyrometallurgy & hydrometallurgy).
2. **Calculus and Linear Algebra (`calculus` — `AAS103D`)**
   - Differential & Multivariable Calculus (Rolle's Theorem, LMVT, Maclaurin series, Leibniz's Theorem, Euler's Theorem on homogeneous functions, Jacobians, saddle points).
   - Integral Calculus (Gamma & Beta functions and Beta-Gamma relation).
   - Linear Algebra (Matrix rank, elementary row operations, Rouché-Capelli consistency, Cayley-Hamilton Theorem, eigenvalues/eigenvectors, trace & determinant properties, orthogonal & symmetric matrices, linear independence).
3. **Fundamentals of Electronics Engineering (`electronics` — `AEC101A`)**
   - BJTs (NPN/PNP construction, doping/area, active/cutoff/saturation regions, switching & amplification, $I_E = I_B + I_C$, $\beta = I_C / I_B$).
   - Op-Amps (ideal op-amp traits, 741 IC, inverting/non-inverting configurations, voltage follower, virtual ground, open-loop comparator).
   - Digital Electronics (4-variable K-maps / octets, universal gates NAND/NOR, multiplexers, half/full adders, JK flip-flop toggling).
   - Microcontrollers & IoT (GPIO digital I/O, ADCs in EV Battery Management Systems, UART/SPI/I2C protocols, Zigbee wireless mesh).
4. **Fundamentals of Mechanical Engineering (`mechanical` — `AME101A`)**
   - Mechanics & Materials (stress, strain, Hooke's Law / Young's Modulus, simply supported beams with UDL $wL^2/8$).
   - Thermodynamics & Heat Transfer (closed systems, Second Law Kelvin-Planck statement, Fourier's Law of conduction, radiation vs. convection, electronic thermal management).
   - Machine Elements (keys, bolts vs. studs, rigid vs. flexible couplings, ball vs. roller bearings, belt vs. chain drives).
   - Manufacturing & Mechatronics (sand casting vs. forming, milling, soldering vs. brazing $450^\circ\text{C}$ threshold, 3D printing, CNC G-codes, open-loop vs. closed-loop mechatronic systems).
5. **Professional Communication and Technical Writing (`communication` — `AAS105`)**
   - Grammar (subject-verb agreement, active vs. passive voice, dangling modifiers, parallel structure, `affect` vs. `effect`).
   - Business Correspondence & Reports (full-block format, `Yours faithfully,`, `Encl.`, memos, executive summaries/abstracts vs. introductions).
   - Communication Barriers (semantic/linguistic barriers, organizational/status barriers, 7 Cs, active listening, feedback).
6. **Programming Languages (`programming` — `ACS105`)**
   - C Programming (pointers, pointer arithmetic, `do-while`, call by value vs. reference, dangling pointers, `void` early `return;`, `malloc` vs. `calloc`, `break` vs. `continue`, recursion & base cases).
   - Python Programming (sets, `dict.get()`, slicing, immutable tuples, dictionary key hashability, list comprehensions, `__init__` & `self`, lists vs. dicts, encapsulation, inheritance, method overriding).
7. **Full Syllabus Mock Test (`mock`)**
   - Pulls a balanced randomized mix of **30 questions** across all 6 subjects.

---

## 3. Core Features & User Flow

- **Dashboard / Home**: Displays Total Attempts, Average Score (%), Question Bank Size (120), the **Full Syllabus Comprehensive Mock Exam** card, and the 6 subject cards.
- **Quiz Configuration Modal**: Select Difficulty (**Mixed**, **Easy**, **Medium**, **Hard**) and Question Count (**5**, **10**, **20** for subjects; **15**, **30** for Full Mock Test).
- **Quiz Interface**: 60-second per-question countdown timer (auto-submits on timeout), progress bar, `Question X of Y` counter, `beforeunload` refresh protection, and in-app exit confirmation modal.
- **3 Question Types & Open-Ended Keyword Grading**: Supports Multiple-Choice (`mcq`), True/False (`true_false`), and Open-Ended (`open_ended`) graded via case-insensitive keyword matching (`evaluateAnswer` in `server/db.js`), displaying matched/missed keywords and the Model Answer.
- **Instant Feedback & Explanations**: Highlights correct/incorrect answers and shows the explanation before moving to the next question.
- **Results & Analytics**: Displays final score, percentage, time taken, accuracy breakdown by question type, full **Review Answers** list, SQLite-persisted **Attempt History** table, and Recharts Bar & Line charts.

---

## 4. Codebase Structure

```text
aktu-quiz-app/
├── index.html
├── package.json
├── vite.config.js
├── quiz.db
├── server/
│   ├── db.js
│   ├── seedData.js
│   ├── server.js
│   └── verify.test.js
└── src/
    ├── main.jsx
    ├── index.css
    ├── App.jsx
    └── components/
        ├── AnalyticsDashboard.jsx
        ├── ConfirmModal.jsx
        ├── QuestionRenderer.jsx
        ├── QuizCard.jsx
        ├── QuizConfigModal.jsx
        ├── ResultsScreen.jsx
        └── Timer.jsx
```

---

## 5. Setup & Running Locally (VS Code)

1. **Open the project folder in VS Code**:
   `D:\03 college Project\storefront\aktu-quiz-app`
2. **Install dependencies** (if `node_modules` is not present; requires Node.js v22+):
   ```powershell
   npm install
   ```
3. **Production / Single-Server Mode**:
   ```powershell
   npm run build
   npm start
   ```
   Open **http://localhost:3001**.
4. **Development Mode (Two VS Code Terminals)**:
   - Terminal 1: `npm run server` (Express API on `:3001`)
   - Terminal 2: `npm run dev` (Vite dev server on `:5173`)
5. **Run Automated Tests**:
   ```powershell
   npm test
   ```
