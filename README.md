# UpperLimb — 2D Upper-Limb Rehabilitation Robot (Electrical System, Rev 2.3)

Electrical architecture, safety design, PCB planning, interactive visualizers, and BOM for a **2D (XY-plane) gamified upper-limb rehabilitation robot** powered by two **48 V RobStride RS03** quasi-direct-drive actuators.

> **Status:** Rev 2.3 electrical design locked & partially procured. EasyEDA schematics/Gerbers, ESP32-S3 firmware, and bench/assembly photos will be added in upcoming milestones.

---

## Key Highlights

- **Three Strictly Isolated Reference Domains** (`GND_LOGIC`, `GND_PWR`, `PE`) with continuous isolation verification (`GND_LOGIC ↔ GND_PWR = OL`, `GND_LOGIC ↔ PE = OL`, `GND_PWR ↔ PE = OL`).
- **4-Board Modular Architecture** designed for reliable 2-layer / local PCB fabrication:
  - **Board 1 (`GND_LOGIC`):** ESP32-S3 control island, isolated `5 V / 3 A` supply input (`D_OR1` + `RUEF110` PTC), Velostat grip front-end (`GS6002-SR` + `15.9 Hz` LPF + `ADS1115`), therapist foot pedal (`OUMIK FS-1`), safety buzzer, and `J_PANEL` indicators.
  - **Board 2 (Isolation Barrier):** `4–6 mm` no-copper creepage slot under `2× 6N137` (high-speed `1 Mbps` CAN isolation) and `4× PC817C` (E-Stop, K1/K2 enable, and brake chopper fault feedback). Mounted on **M3 nylon standoffs only**.
  - **Board 3A (`130 × 58 mm` Power Busbar & Dump):** `MBRF30100CT` blocking diode, `2× 2200 µF / 100 V` bus capacitors, precharge resistor (`47 Ω / 10 W`), `LED_HV` (`48 V LIVE`), `IRF540N` brake chopper stage, `HER308`/`SR3100` clamp diode, and `12 AWG` reinforced copper busbars.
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

Open `index.html` locally (or enable **GitHub Pages** in repository settings to browse live in the browser):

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

## Repository Structure

```text
UpperLimb/
├── README.md
├── LICENSE
├── index.html                          # GitHub Pages hub for interactive visualizers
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
│   └── references/
│       ├── master-references.md        # Datasheets & safety standards ledger
│       ├── literature-evidence.md      # Peer-reviewed safety architecture evidence
│       └── evidence_screenshots/       # Reference screenshots (Figures 1–5)
├── visuals/                            # Standalone offline HTML engineering tools
├── hardware/                           # Upcoming EasyEDA projects, Gerbers, STEP
├── firmware/                           # Upcoming ESP32-S3 firmware
└── media/                              # Upcoming build photos, plots & test videos
```

---

## Documentation Index

- [System Architecture & Decision Ledger](docs/system-architecture.md)
- [Schematic Plan (Boards 1, 2, 3A, 3B)](docs/schematic-plan.md)
- [PCB Layout Plan](docs/pcb-layout-plan.md)
- [Board 3 Pre-Gerber Vernier Notes](docs/board3-pre-gerber-notes.md)
- [Enclosure Design Brief & Red Lines](docs/enclosure-and-wiring.md)
- [Indicators & 8-State FSM Plan](docs/indicators-and-fsm.md)
- [Master BOM (Markdown)](bom/Master_BOM.md) | [CSV](bom/Master_BOM.csv)
- [Standards & References](docs/references/master-references.md)
- [Literature Evidence (Rehab Robot Safety)](docs/references/literature-evidence.md)

---

## Upcoming Milestones

- [x] Upload EasyEDA Pro project files (`.eprj2`) to `hardware/easyeda/`
- [ ] Export and add schematic PDFs and Gerber packages to `hardware/`
- [ ] Add ESP32-S3 bring-up & FSM firmware to `firmware/`
- [ ] Add real build photography, oscilloscope captures (CAN, precharge, brake chopper), and demo GIFs to `media/`
- [ ] Complete 4-phase hardware bring-up and safety isolation checklist before public release

---

## License

This project is released under the [MIT License](LICENSE).
