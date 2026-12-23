# UpperLimb — 2D Upper-Limb Rehabilitation Robot (Electrical System, Rev 2.3)

Electrical architecture, industrial safety design, 4-board PCB implementation, LTspice verification, team ICDs, interactive visualizers, and BOM for a **2D (XY-plane) gamified upper-limb rehabilitation robot** powered by two **48 V RobStride RS03** quasi-direct-drive actuators.

> **Status:** Rev 2.3 locked & **4/4 PCB Gerber packages verified fab-ready** for EasyEDA Pro / local fabrication (with 3D renders, 2D layouts, schematic SVGs, pre-fab audit log, TPU handle CAD spec, team ICDs, and LTspice verification suite). ESP32-S3 firmware and real bench photography will be added as hardware progresses.

---

## Hardware Showcase (Rev 2.3)

| Board 1 — Control Logic (`GND_LOGIC`) | Board 2 — Galvanic Isolation & CAN |
| :---: | :---: |
| ![Board 1 Control Logic 3D](media/boards/board1_logic_3d.png) | ![Board 2 Isolation & CAN 3D](media/boards/board2_isolation_3d.png) |
| [Schematic SVG](hardware/schematics/board1_control_logic.svg) · [2D Layout](media/boards/board1_logic_layout.png) · [Gerbers](hardware/gerbers/board1_control_logic_gerbers.zip) · [EasyEDA](hardware/easyeda/01_Board1_Control_Logic/01_Board1_Control_Logic.eprj2) | [Schematic SVG](hardware/schematics/board2_isolation_can.svg) · [2D Layout](media/boards/board2_isolation_layout.png) · [Gerbers](hardware/gerbers/board2_isolation_can_gerbers.zip) · [EasyEDA](hardware/easyeda/02_Board2_Isolation_CAN/02_Board2_Isolation_CAN.eprj2) |

| Board 3A — Power Busbar & Dump (`129.49 × 70.51 mm`) | Board 3B — Control & Chopper Brain (`118.89 × 56.00 mm`) |
| :---: | :---: |
| ![Board 3A Power Busbar 3D](media/boards/board3a_power_busbar_3d.png) | ![Board 3B Control & Chopper 3D](media/boards/board3b_control_chopper_3d.png) |
| [Schematic SVG](hardware/schematics/board3a_power_busbar.svg) · [2D Layout](media/boards/board3a_power_busbar_layout.png) · [Gerbers](hardware/gerbers/board3a_power_busbar_gerbers.zip) · [EasyEDA](hardware/easyeda/03_Board3_Power_Split_3A_3B/Board3_power_2boards%20variation.eprj2) | [Schematic SVG](hardware/schematics/board3b_control_chopper.svg) · [2D Layout](media/boards/board3b_control_chopper_layout.png) · [Gerbers](hardware/gerbers/board3b_control_chopper_gerbers.zip) · [EasyEDA](hardware/easyeda/03_Board3_Power_Split_3A_3B/Board3_power_2boards%20variation.eprj2) |

---

## Architecture Highlights

- **Three Strictly Isolated Reference Domains** (`GND_LOGIC`, `GND_PWR`, `PE`) with continuous isolation verification (`GND_LOGIC ↔ GND_PWR = OL`, `GND_LOGIC ↔ PE = OL`, `GND_PWR ↔ PE = OL`).
- **4-Board Modular Architecture** engineered for 2-layer non-PTH / local PCB fabrication (`Metanoia Egypt` / `Nouri`):
  - **Board 1 (`GND_LOGIC`):** ESP32-S3 control island, isolated `5 V / 3 A` supply input (`D_OR1` + `RUEF110` PTC), Velostat grip front-end (`GS6002-SR` + `15.9 Hz` LPF + `ADS1115`), therapist foot pedal (`OUMIK FS-1`), safety buzzer, and `J_PANEL` indicators.
  - **Board 2 (Isolation Barrier):** `5.0 mm` copper keepout + 3-segment `2.0 mm` milled air slots under `2× 6N137` (`1 Mbps` CAN) and `4× PC817C` optocouplers; `NUP2105L` automotive CAN TVS; mounted on **M3 nylon standoffs only**.
  - **Board 3A (`129.49 × 70.51 mm` Power Busbar & Dump):** `MBRF30100CT` blocking diode, `2× 2200 µF / 100 V` bus caps, precharge resistor (`47 Ω / 10 W`), `LED_HV` (`48 V LIVE`), `IRF540N` brake chopper stage, `HER308`/`SR3100` clamp diode, and `12 AWG` reinforced copper busbars.
  - **Board 3B (`118.89 × 56.00 mm` Control & Chopper Brain):** Pre-diode `XL7015` (`80 V → 12 V_AUX`), `K1`/`K2` coil drivers (`TIP122` / `BD139`), pure hardware `TL431` + dual `LM393P` brake chopper controller (**`54.5 V ON / 52.1 V OFF`**), and `BD139/BD140` totem-pole gate driver.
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
| **Velostat Handle 3D** | [velostat_handle_3d.html](visuals/velostat_handle_3d.html) | Interactive 3D CAD viewer for the TPU Velostat grip handle |
| **TPU Cross-Section Guide** | [tpu_cross_section_guide.html](visuals/tpu_cross_section_guide.html) | Cross-section assembly guide for the printed grip sensor |
| **Vernier Measurement Guide** | [vernier_measurement_guide.html](visuals/vernier_measurement_guide.html) | Interactive caliper measurement reference for PCB footprints |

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
- [Pre-Fab Final Audit Log (4/4 Gerbers PASS)](docs/prefab-final-audit-log.md)
- [Board 3 Pre-Gerber Vernier Notes](docs/board3-pre-gerber-notes.md)
- [Enclosure Design Brief & Red Lines](docs/enclosure-and-wiring.md)
- [Velostat TPU Handle CAD Specification](docs/handle-velostat-tpu-cad-spec.md)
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
│   ├── prefab-final-audit-log.md       # Signed-off 4/4 Gerber verification log
│   ├── board3-pre-gerber-notes.md      # Mechanical & vernier verification notes
│   ├── enclosure-and-wiring.md         # Enclosure ICD & 6 safety red lines
│   ├── handle-velostat-tpu-cad-spec.md # TPU Velostat grip handle CAD spec
│   ├── indicators-and-fsm.md           # Dual-layer indicators & 8-state FSM
│   ├── interfaces/                     # Mechanical & Control ICDs + MATLAB params
│   └── references/                     # Standards ledger + literature screenshots
├── hardware/
│   ├── README.md                       # Complete board matrix
│   ├── easyeda/                        # 4 EasyEDA Pro projects (.eprj2)
│   ├── schematics/                     # Exported schematic SVGs (Boards 1–3B)
│   ├── gerbers/                        # Verified 4/4 fabrication Gerber ZIPs
│   └── cad/                            # Optional CAD / .step placeholder
├── testing/
│   ├── README.md
│   ├── master-test-plan.md
│   ├── resistor-measurement-register.md
│   ├── ltspice/                        # SIM01–SIM05 (.asc / .cir)
│   └── ltspice_montecarlo/             # MC01 (.asc / .cir / analyze_mc.mjs)
├── visuals/                            # 10 standalone offline HTML engineering tools
├── media/
│   ├── README.md
│   └── boards/                         # PCB 3D renders & 2D layouts (.png)
└── firmware/                           # Upcoming ESP32-S3 firmware
```

---

## Safety Disclaimer

This repository documents an **academic graduation project prototype** designed with industrial safety practices (galvanic isolation, hardwired E-Stop, fuse protection, hardware brake chopper). It is **not a certified medical device** (not IEC 60601-1 / FDA / CE certified) and should not be used with human patients without qualified institutional review and safety testing.

## License

This project is released under the [MIT License](LICENSE).
