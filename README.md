# UpperLimb — 2D Upper-Limb Rehabilitation Robot (Electrical System, Rev 2.3)

Electrical architecture, industrial safety design, 4-board PCB implementation, LTspice verification, team ICDs, interactive visualizers, and BOM for a **2D (XY-plane) gamified upper-limb rehabilitation robot** powered by two **48 V RobStride RS03** quasi-direct-drive actuators.

> **Status:** Rev 2.3 locked & PCB designs exported from EasyEDA Pro (with 3D renders, 2D layouts, schematic SVGs, team ICDs, and LTspice verification suite). Fabrication Gerbers, `.step` 3D board models, ESP32-S3 firmware, and real bench photography are tracked in the [Master High-Tier Repo Checklist](#master-high-tier-repo-checklist) below.

---

## Hardware Showcase (Rev 2.3)

| Board 1 — Control Logic (`GND_LOGIC`) | Board 2 — Galvanic Isolation & CAN |
| :---: | :---: |
| ![Board 1 Control Logic 3D](media/boards/board1_logic_3d.png) | ![Board 2 Isolation & CAN 3D](media/boards/board2_isolation_3d.png) |
| [Schematic SVG](hardware/schematics/board1_control_logic.svg) · [2D Layout](media/boards/board1_logic_layout.png) · [EasyEDA](hardware/easyeda/01_Board1_Control_Logic/01_Board1_Control_Logic.eprj2) | [Schematic SVG](hardware/schematics/board2_isolation_can.svg) · [2D Layout](media/boards/board2_isolation_layout.png) · [EasyEDA](hardware/easyeda/02_Board2_Isolation_CAN/02_Board2_Isolation_CAN.eprj2) |

| Board 3A — Power Busbar & Dump (`130 × 58 mm`) | Board 3B — Control & Chopper Brain (`130 × 45 mm`) |
| :---: | :---: |
| ![Board 3A Power Busbar 3D](media/boards/board3a_power_busbar_3d.png) | ![Board 3B Control & Chopper 3D](media/boards/board3b_control_chopper_3d.png) |
| [Schematic SVG](hardware/schematics/board3a_power_busbar.svg) · [2D Layout](media/boards/board3a_power_busbar_layout.png) · [EasyEDA](hardware/easyeda/03_Board3_Power_Split_3A_3B/Board3_power_2boards%20variation.eprj2) | [Schematic SVG](hardware/schematics/board3b_control_chopper.svg) · [2D Layout](media/boards/board3b_control_chopper_layout.png) · [EasyEDA](hardware/easyeda/03_Board3_Power_Split_3A_3B/Board3_power_2boards%20variation.eprj2) |

---

## Architecture Highlights

- **Three Strictly Isolated Reference Domains** (`GND_LOGIC`, `GND_PWR`, `PE`) with continuous isolation verification (`GND_LOGIC ↔ GND_PWR = OL`, `GND_LOGIC ↔ PE = OL`, `GND_PWR ↔ PE = OL`).
- **4-Board Modular Architecture** engineered for 2-layer non-PTH / local PCB fabrication (`Metanoia Egypt` / `Nouri`):
  - **Board 1 (`GND_LOGIC`):** ESP32-S3 control island, isolated `5 V / 3 A` supply input (`D_OR1` + `RUEF110` PTC), Velostat grip front-end (`GS6002-SR` + `15.9 Hz` LPF + `ADS1115`), therapist foot pedal (`OUMIK FS-1`), safety buzzer, and `J_PANEL` indicators.
  - **Board 2 (Isolation Barrier):** `5.0 mm` copper keepout + 3-segment `2.0 mm` milled air slots under `2× 6N137` (`1 Mbps` CAN) and `4× PC817C` optocouplers; `NUP2105L` automotive CAN TVS; mounted on **M3 nylon standoffs only**.
  - **Board 3A (`130 × 58 mm` Power Busbar & Dump):** `MBRF30100CT` blocking diode, `2× 2200 µF / 100 V` bus caps, precharge resistor (`47 Ω / 10 W`), `LED_HV` (`48 V LIVE`), `IRF540N` brake chopper stage, `HER308`/`SR3100` clamp diode, and `12 AWG` reinforced copper busbars.
  - **Board 3B (`130 × 45 mm` Control & Chopper Brain):** Pre-diode `XL7015` (`80 V → 12 V_AUX`), `K1`/`K2` coil drivers (`TIP122` / `BD139`), pure hardware `TL431` + dual `LM393P` brake chopper controller (**`54.5 V ON / 52.1 V OFF`**), and `BD139/BD140` totem-pole gate driver.
- **Hardwired Industrial Safety:**
  - Latching NC E-Stop breaks `+12V_AUX` upstream of both `K1` and `K2` coils (zero software override).
  - **K1 Main Contactor:** `Xoren XMC 18A` (3 poles wired in series = 6 air gaps) driven via `K1_PILOT` (`MY4N-J 12 VDC` switching both `L` and `N`, with `10D471K` MOV across coil).
  - **K2 Precharge Relay:** `MY4N-J 4PDT 12 VDC` (all 4 NO poles wired in series) switching `47 Ω / 10 W` (`≤ 1.02 A` inrush).
  - **Hardware Brake Chopper:** Always live during E-Stop via pre-diode `XL7015` tap, protecting the `48 V` bus with a `15 Ω / 100 W` dump resistor and `130 °C` thermal cutoff (`KSD9700`).
- **8-State Safety FSM (`S0–S7`)** & dual-layer operator indication (`J_PANEL` logic LEDs + hardwired `48 V LIVE` Zone A beacon + safety backup buzzer).

---

## System Specifications

| Parameter | Specification |
| --- | --- |
| Main Power Bus | `48 V DC` (`PSU1`, `15–20 A`), isolated floating return (`GND_PWR`) |
| Actuators | `2× RobStride RS03` (`1 Mbps` CAN bus, `NUP2105L` TVS protected) |
| Logic Supply | Dedicated enclosed `5 V / 3 A` SMPS (`PSU_5V`), shared `J_IEC` AC inlet |
| Aux Rail | `XL7015` (`80 V` max) → `+12.0 V_AUX` (pre-diode, pre-`K1`) |
| Precharge Sequence | E-Stop released → `K2` ON (`1.1 s`) → `K1` ON → wait `100 ms` → `K2` OFF |
| Brake Chopper Threshold | `54.5 V ON` / `52.1 V OFF` (fixed 1% E12 divider, `±3%` worst-case) |
| Joint & Grip Sensing | Hollow-arm `TCA9548A` + `3× AS5600`, Velostat grip sensor + `ADS1115` |
| Therapist Enable | Stationary `OUMIK FS-1` foot pedal (`20–30 ms` debounce) |
| BOM Total (Rev 2.3) | **114 items** / **10,668.53 EGP** (Cairo, Egypt reference pricing) |

---

## Interactive Visualizers

Open [`index.html`](index.html) locally (or enable **GitHub Pages** once public to browse live in the browser):

| Tool | File | Description |
| --- | --- | --- |
| **Engineering Studio** | [rehab_robot_studio.html](visuals/rehab_robot_studio.html) | Full 6-workspace workbench (system map, block diagrams, schematics, live labs, 114-item BOM, defense & bring-up) |
| **Enclosure Floorplan** | [enclosure_floorplan_visual.html](visuals/enclosure_floorplan_visual.html) | 2D cutaway layout of the extrusion-backbone enclosure |
| **3D Wire Harness** | [wire_harness_3d.html](visuals/wire_harness_3d.html) | Interactive 3D harness routing visualizer |
| **Indicators & FSM** | [indicators_state_machine_visual.html](visuals/indicators_state_machine_visual.html) | 8-state FSM (`S0–S7`) and operator panel indicator behavior |
| **PCB Layout Floorplan** | [pcb_layout_floorplan_visual.html](visuals/pcb_layout_floorplan_visual.html) | Partitioning, creepage slot, and board footprints |
| **Board 3 Busbar Visual** | [board3_busbar_terminals_visual.html](visuals/board3_busbar_terminals_visual.html) | Reinforced `12 AWG` busbar edge and `3A ↔ 3B` interconnects |
| **Trace & Wire Calculator** | [trace_wire_calculator.html](visuals/trace_wire_calculator.html) | Current-capacity and temperature-rise calculator |

---

## Verification, Simulation & Team Interfaces

- **Verification Suite (`testing/`):** See [`testing/README.md`](testing/README.md)
  - [Master Test Plan](testing/master-test-plan.md) — Pre-Gerber gates, LTspice checks, ESP32-S3 firmware tests, and 4-phase bring-up
  - [Resistor Measurement Register](testing/resistor-measurement-register.md) — Actual measured resistor values & tolerances
  - **LTspice Sources (`testing/ltspice/`):** `SIM01_Brake_Chopper`, `SIM02_Precharge_Bleed`, `SIM03_Velostat_LPF`, `SIM04_6N137_CAN_Edge`, `SIM05_Relay_Flyback_LEDHV` (`.asc` + `.cir` + `build_asc.mjs`)
  - **Monte Carlo Tolerance (`testing/ltspice_montecarlo/`):** `MC01_Brake_Chopper_Tolerance` + `analyze_mc.mjs`
- **Cross-Team ICDs (`docs/interfaces/`):**
  - [Mechanical Team ICD](docs/interfaces/mechanical-team-icd.md) — Mounting grids, enclosure zones, keepouts, and arm harness constraints
  - [Electrical → Control ICD](docs/interfaces/electrical-to-control-icd.md) — Actuator/bus envelope, `500 Hz` loop budget, and Simulink handoff
  - [MATLAB Parameters (`rehab_elec_params.m`)](docs/interfaces/rehab_elec_params.m) — Ready-to-run electromechanical parameter definitions

---

## Documentation & BOM Index

- [System Architecture & Decision Ledger](docs/system-architecture.md)
- [Schematic Plan (Boards 1, 2, 3A, 3B)](docs/schematic-plan.md)
- [PCB Layout Plan](docs/pcb-layout-plan.md)
- [Board 3 Pre-Gerber Vernier Notes](docs/board3-pre-gerber-notes.md)
- [Enclosure Design Brief & Red Lines](docs/enclosure-and-wiring.md)
- [Indicators & 8-State FSM Plan](docs/indicators-and-fsm.md)
- [Master BOM (Markdown)](bom/Master_BOM.md) · [CSV](bom/Master_BOM.csv)
- [Standards & References](docs/references/master-references.md)
- [Literature Evidence (Rehab Robot Safety)](docs/references/literature-evidence.md)

---

## Repository Structure

```text
UpperLimb/
├── README.md                           # Project overview, 3D gallery, master checklist
├── LICENSE                             # MIT License
├── index.html                          # GitHub Pages hub (tools + board gallery)
├── bom/
│   ├── Master_BOM.csv                  # 114-item master bill of materials (CSV)
│   └── Master_BOM.md                   # Annotated BOM documentation
├── docs/
│   ├── system-architecture.md          # Rev 2.3 decision ledger & math derivations
│   ├── schematic-plan.md               # Pin-by-pin netlist for Boards 1, 2, 3A, 3B
│   ├── pcb-layout-plan.md              # PCB placement & fabrication rules
│   ├── board3-pre-gerber-notes.md      # Mechanical & vernier verification notes
│   ├── enclosure-and-wiring.md         # Enclosure ICD & 6 safety red lines
│   ├── indicators-and-fsm.md           # Dual-layer indicators & 8-state FSM
│   ├── interfaces/                     # Mechanical & Control ICDs + MATLAB params
│   └── references/                     # Standards ledger + literature screenshots
├── hardware/
│   ├── README.md                       # Complete board matrix
│   ├── easyeda/                        # 4 EasyEDA Pro projects (.eprj2)
│   ├── schematics/                     # Exported schematic SVGs (Boards 1–3B)
│   ├── gerbers/                        # Upcoming fabrication Gerbers & drills
│   └── cad/                            # Upcoming .step 3D board & enclosure CAD
├── testing/
│   ├── README.md
│   ├── master-test-plan.md
│   ├── resistor-measurement-register.md
│   ├── ltspice/                        # SIM01–SIM05 (.asc / .cir)
│   └── ltspice_montecarlo/             # MC01 (.asc / .cir / analyze_mc.mjs)
├── visuals/                            # 7 standalone offline HTML engineering tools
├── media/
│   ├── README.md
│   └── boards/                         # PCB 3D renders & 2D layouts (.png)
└── firmware/                           # Upcoming ESP32-S3 firmware
```

---

## Master High-Tier Repo Checklist

Everything currently completed vs. still needed to turn `UpperLimb` into a flagship open-hardware graduation project repository:

### A. Hardware & Manufacturing
- [x] Sync latest EasyEDA Pro project files (`.eprj2`) for Boards 1, 2, 3A/3B, and single-board reference (`hardware/easyeda/`)
- [x] Export and commit clean schematic SVGs for Boards 1, 2, 3A, and 3B (`hardware/schematics/`)
- [x] Export and embed PCB 3D renders & 2D layouts (`media/boards/`)
- [ ] Complete remaining physical digital vernier checks on **Board 3A** (`T1–T4`, `R_PRE`, `C_BUS1/2`)
- [ ] Export and upload **`.step` / `.stp` 3D board models** + enclosure CAD assembly (`hardware/cad/`)
- [ ] Run final ERC/DRC checks and upload **Gerber + drill packages** + fabrication notes (`hardware/gerbers/`)
- [ ] Export **Pick-and-Place / CPL + BOM CSV** for bottom-layer SMD assembly (`U4`, `D1–D5`, `D_TVS`)
- [ ] Upload official exported **schematic PDFs** (attach to a GitHub Release such as `v2.3-pre-fab` rather than cluttering git)

### B. Verification, Simulation & Firmware
- [x] Add Master Test Plan & Resistor Measurement Register (`testing/`)
- [x] Add clean **LTspice** source schematics & netlists (`SIM01–SIM05` + `MC01` Monte Carlo, zero `.raw` bloat)
- [x] Add Mechanical & Control team ICDs + MATLAB `rehab_elec_params.m` (`docs/interfaces/`)
- [ ] Record LTspice **waveform summary screenshots & pass/fail table** in `testing/results/` (so reviewers see proof without opening LTspice)
- [ ] Upload **ESP32-S3 firmware** (`firmware/`) — 8-state FSM, precharge sequence, `1 Mbps` CAN driver, `TCA9548A`/`AS5600`, Velostat `ADS1115`, foot pedal debounce
- [ ] Add automated **CI checks** (GitHub Actions: markdown link checker, firmware PlatformIO/ESP-IDF build check)

### C. Build Proof & Media (Game-Changer for Public Launch)
- [ ] Real **assembled PCB photos** (top & bottom, close-up of Board 2 isolation slot & Board 3A `12 AWG` busbars) in `media/photos/`
- [ ] **Zone A enclosure wiring photo** (`XMC 18A`, `K1_PILOT`, `K2`, `ETI EFD 10` fuses, `R_DUMP`, `PSU1`, `PSU_5V`)
- [ ] **Bench verification photos & oscilloscope captures** in `media/tests/`:
  - Multimeter `OL` isolation proof across `GND_LOGIC ↔ GND_PWR ↔ PE`
  - Precharge inrush current curve (`≤ 1.02 A`) & `48 V` bus rise
  - Brake chopper turn-ON/OFF hysteresis (`54.5 V / 52.1 V`)
  - `1 Mbps` CAN eye/edge waveforms across `2× 6N137`
- [ ] Short **demo GIF / video link** of the working 2D rehab robot in action (`media/demos/`)

### D. Repository Polish & Public Release
- [x] 100% English documentation, clean URL-safe filenames, zero hardcoded local `file:///` paths
- [x] Interactive GitHub Pages hub (`index.html`) ready with tools + board gallery
- [x] Clean `.gitignore` excluding EasyEDA backups, debug logs, LTspice `.raw`/`.db` dumps, and duplicate PDFs
- [x] MIT License (`LICENSE`) — *optional: consider switching hardware files to **CERN-OHL-P/W** if desired*
- [ ] Add **Team Members / Supervisor / University / Credits** section & citation (`CITATION.cff`)
- [ ] Add **`CHANGELOG.md`** (summarizing Rev 2.2 → Rev 2.3 design evolution) and GitHub **Release tags** (`v2.3`, `v2.4-revA-pcb`, etc.)
- [ ] Add **GitHub Topics** (`rehabilitation-robot`, `pcb-design`, `easyeda`, `esp32-s3`, `can-bus`, `ltspice`, `power-electronics`, `hardware`)
- [ ] Add a **short top-level System Block Diagram SVG/PNG** right under the title (10-second visual comprehension for visitors)
- [ ] Switch repository from **Private → Public** & enable **GitHub Pages** (`Settings → Pages → main / root`)
- [ ] Optional: Add **`CONTRIBUTING.md`** & **`SECURITY.md`** (high-voltage / medical-safety disclaimer: *research/educational prototype, not a certified medical device*)

---

## Safety Disclaimer

This repository documents an **academic graduation project prototype** designed with industrial safety practices (galvanic isolation, hardwired E-Stop, fuse protection, hardware brake chopper). It is **not a certified medical device** (not IEC 60601-1 / FDA / CE certified) and should not be used with human patients without qualified institutional review and safety testing.

## License

This project is released under the [MIT License](LICENSE).
