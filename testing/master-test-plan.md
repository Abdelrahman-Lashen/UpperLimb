# Upper-Limb Rehabilitation Robot (Rev 2.3) — Master Software & Hardware Test Plan and Sign-Off Log

> **Purpose:** Complete, print-ready verification and bring-up dossier for the **2D (XY-Plane) Gamified Upper-Limb Rehabilitation Robot (Rev 2.3 — Locked)**. Combines **Part 1 — Software & Virtual Verification** (EasyEDA Pro pre-Gerber checks, **LTspice** circuit simulations, and ESP32-S3 firmware/FSM tests running *while PCBs are in fabrication*) with **Part 2 — Hardware Bench Bring-Up & Fault Injection** (incoming inspection, 3-domain galvanic isolation gates, staged power-up, safety acceptance, thermal soak, and formal sign-off log).
>
> **Companion Interface Document:** See [electrical-to-control-icd.md](../docs/interfaces/electrical-to-control-icd.md) for the **MATLAB / Simulink** behavioral electromechanical model parameters, `500 Hz` loop budget, and actuator/bus operating envelope handed off to the Control Team.
>
> **Equipment Policy (Realistic Cairo Lab Baseline):** Every **mandatory** test in this plan executes using only a **Digital Multimeter (`DMM`)**, a Windows laptop, and standard jumper wires / breadboard. Tests requiring an **Oscilloscope**, **Current-Limited Bench PSU (`0–60 V`)**, or **Thermal Camera (IR)** are explicitly tagged **`[OPTIONAL]`** and paired with a **DMM-only fallback procedure** so bring-up is never blocked.
>
> **Scope Note (Academic Honesty):** Tests verify compliance with the **Rev 2.3** design invariants (`IEC 60601-1`, `ISO 13850`, `EN ISO 13849-1`, `IEC 60204-1`, `IEC 60664-1` principles). They do **not** constitute formal regulatory medical-device certification.

---

## Quick Navigation — Test Phases & Equipment Matrix

| Phase | Track | Domain / Focus | Test IDs | Required Gear | Optional Gear (Enhanced) | Gate / Exit Rule |
| :-: | :---: | :--- | :--- | :--- | :--- | :--- |
| **1A** | **SW** | Pre-Gerber Design & Vernier Checks (`EasyEDA Pro`) | `PG-01`–`PG-04` | Laptop, Digital Vernier Caliper | — | Send Gerbers ONLY after all PASS |
| **1B** | **SW** | Circuit Simulation (`LTspice`) | `SIM-01`–`SIM-05` | Laptop (`LTspice`) | — | Export plots for thesis & compare w/ bench |
| **1C** | **SW** | ESP32-S3 Firmware, FSM & Comms (`Wokwi` / DevKit) | `FW-01`–`FW-06` | Laptop, `ESP32-S3`, USB-C, Breadboard | Logic Analyzer / Scope | Safe boot & `S0–S7` verified before `48 V` |
| **2A** | **HW** | Incoming Component & Sub-Assembly Checks | `IN-01`–`IN-04` | **`DMM`** (Ω / Continuity / Diode) | — | Zero wrong-coil / wrong-magnet parts |
| **2B** | **HW** | Bare PCB & 3-Domain Isolation Gate (**STOP-IF-FAIL**) | `ISO-01`–`ISO-04` | **`DMM`** | Magnifier / Microscope | **ALL `OL` & `PE < 1.0 Ω` before ANY power** |
| **2C** | **HW** | Staged Powered Bring-Up (`Stages 1–4`) | `BRG-1`–`BRG-4` | **`DMM`**, `PSU_5V`, `PSU1` | **`[OPT]`** Bench PSU, Scope | Advance stage ONLY when prior stage PASS |
| **2D** | **HW** | System Safety, Fault Injection & `BZ1` Acceptance | `FLT-01`–`FLT-06` | **`DMM`**, `OUMIK FS-1`, Laptop | **`[OPT]`** Scope | Exact `S0–S7` & fail-safe response |
| **2E** | **HW** | Thermal Soak, Mechanical Checks & Final Sign-Off | `THM-01`–`MEC-01` | **`DMM`**, Stopwatch, Ruler | **`[OPT]`** IR Thermal Cam | No hot-spot / clearance / flex failures |

---

## Test Equipment Inventory

| ID | Instrument | Status | Primary Role | Minimum Spec |
| :-: | :--- | :---: | :--- | :--- |
| `EQ-1` | **Digital Multimeter (`DMM`)** | **MANDATORY** | Continuity (`OL`), resistance, DC/AC voltage, diode test, low-current check | True-RMS, `600 V CAT II/III`, beep continuity |
| `EQ-2` | **Digital Vernier Caliper** | **MANDATORY** | Pre-Gerber footprint checks on `Board 3A` (`T1–T4`, `R_PRE`, `C_BUS1/2`) | `0.01 mm` resolution |
| `EQ-3` | **Windows Laptop (`USB-C`)** | **MANDATORY** | `EasyEDA Pro`, `LTspice`, `Wokwi`/PlatformIO, `100 Hz` CRC16 host script | Python 3 / Serial terminal |
| `EQ-4` | **Series Current-Limit Bulb / Resistor *(DMM Fallback)*** | **RECOMMENDED** | Safe first power-up of `48 V` rail when no bench PSU is available | `100 Ω / 10 W` or `24/48 V` test lamp |
| `EQ-5` | **Oscilloscope (`≥ 20 MHz`, 2-Ch)** | **`[OPTIONAL]`** | `1 Mbps` CAN edges across `6N137`, chopper gate ring, `100 ms` `K1/K2` overlap | Probe `10×` (battery/isolated or diff precautions!) |
| `EQ-6` | **Current-Limited Bench PSU (`0–60 V`, `≥ 1 A`)** | **`[OPTIONAL]`** | Non-destructive sweep of Brake Chopper trip (`54.5 V ON / 52.1 V OFF`) | Adjustable CV/CC up to `58 V` |
| `EQ-7` | **Thermal Camera / IR Thermometer** | **`[OPTIONAL]`** | Hotspot mapping of `D_BLK`, `Q_CHOP`, `R_PRE`, `R_DUMP`, `PSU1`, `XL7015` | `−10 °C` to `150 °C` range |

> [!WARNING]
> **Oscilloscope Ground-Clip Safety Rule (`EQ-5`):** If you borrow a mains-earthed oscilloscope, **NEVER** clip its probe ground simultaneously to `GND_LOGIC` and `GND_PWR` (or connect probe ground to any node other than the single reference domain under test). Probing `GND_PWR` while `PE` is connected is safe **only** if `GND_PWR ↔ PE = OL` is verified first — otherwise use a single floating differential measurement or `DMM`.

---

## PART 1 — Software & Virtual Verification *(Runs in Parallel While PCBs Are in Fab)*

### Phase 1A — Pre-Gerber Design & Vernier Gate (`EasyEDA Pro`)

| Test ID | Verification Item | Procedure | Pass Criteria | Measured / Notes | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **`PG-01`** | Schematic ERC & PCB DRC (`B1`, `B2`, `B3A`, `B3B`) | Run `ERC` and `DRC` in EasyEDA Pro on all 4 boards; confirm `Nouri` 2-layer PTH (or 1-layer) fab rules. | `0` unrouted nets, `0` copper shorts, `0` critical clearance errors; `C_REF` on `3B` marked **`DNP`**. | | ☐ |
| **`PG-02`** | `Board 2` Isolation Barrier & Air Slots | Inspect copper layers & Board Outline layer under `2× 6N137` and `4× PC817C`. | **`4–6 mm`** copper-free gap (`5.0 mm` nominal) + `2.0 mm` milled slots; `M3` mounting holes sized for **nylon standoffs only**. | | ☐ |
| **`PG-03`** | `Board 3A` Busbar & Poka-Yoke Harness | Inspect `Board 3A` bottom copper, mask openings, and `3A ↔ 3B` connectors (`KF301-2P` vs. `KF301-3P`). | `5.0 mm` Bottom mask-open main busbar (`12 AWG` wire path), `3.0 mm` `CHOP_DRAIN`, `1.5 mm` `PRE_RES_IN`; `J_3A_HV` (`2P`) **zero `GND`**. | | ☐ |
| **`PG-04`** | Pending Digital Vernier Checks (`Board 3A`) | Measure actual purchased parts per [board3-pre-gerber-notes.md](../docs/board3-pre-gerber-notes.md): `T1–T4` brass tabs, `R_PRE` square leads & bent pitch, `C_BUS1/2` Ø 22 mm body & `10 mm` pitch. | All pads/drills match measured part dimensions with `≥ +0.3 mm` drill margin and zero body collisions. | | ☐ |

---

### Phase 1B — Circuit Simulation (`LTspice`)

> [!NOTE]
> **Tool Choice:** **LTspice** is the locked simulator for all analog and power-stage verification (free, industry standard, native community models for `TL431`, `LM393`, `IRF540N`, `BD139/BD140`, `6N137`). Export `.png` plots from each `.asc` file directly into the graduation thesis appendix.

| Test ID | Circuit Simulated | Setup & Sweep | Quantitative Pass Criteria | Simulated Result | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **`SIM-01`** | **Hardware Brake Chopper & Totem-Pole Gate Drive** (`B3B` + `B3A`) | Model `2× 100 kΩ` / fixed `8.2 kΩ + 1.5 kΩ` (`9.70 kΩ`) → `TL431` (`2.50 V`, **no `C_REF`**) → `LM393P` w/ hysteresis → `BD139/BD140` (`2.2 kΩ` PU) → `R_G1 (22 Ω)` + `R_G2 (10 kΩ)` → `IRF540N` → `R_DUMP (15 Ω)` + `HER308/SR3100`. Sweep `V_BUS` `46 V → 58 V → 46 V` (slow ramp, `100 ms`). | Trip ON **`54.5 V ± 3%`** (`50.5–56.1 V` worst-case corner); Trip OFF **`52.1 V ± 3%`**; hysteresis **`≈ 2.4 V`**; peak `I_DUMP ≈ 3.63 A`; clean gate edge (no sustained ringing / oscillation). | ON: `____ V`<br>OFF: `____ V`<br>`I_pk`: `____ A` | ☐ |
| **`SIM-02`** | **Precharge & Residual Bleed RC Curves** (`B3A`) | Step `48 V` source through `R_PRE (47 Ω)` into `C_BUS = 4,400 µF` (`0 → 1.5 s`). Then disconnect source and decay through `R_BLEED (10 kΩ)` + `LED_HV (15 kΩ)` (`0 → 150 s`). | `I_PRE,max ≤ 1.02 A`; `V_BUS(1.1 s) ≥ 47.7 V` (`≥ 99.4%`); `R_PRE` peak `P ≈ 49 W` (`E ≈ 5.1 J`, well within pulse rating); `V_BUS(100 s) < 5 V` (safe decay while `LED_HV` fades). | `I_pk`: `____ A`<br>`V(1.1s)`: `____ V`<br>`t(<5V)`: `____ s` | ☐ |
| **`SIM-03`** | **Velostat `15.9 Hz` Anti-Aliasing Filter** (`B1` `U4`) | AC sweep (`1 Hz → 1 kHz`) on `GS6002-SR` (or `MCP6002` model) buffer + `R4 (10 kΩ)` + `C6 (1 µF)` feeding `ADS1115` high-Z input. | `-3 dB` cutoff **`f_c = 15.9 Hz ± 5%`**; attenuation **`≤ −10.0 dB` @ `50 Hz`** (Egypt mains hum); **`≤ −17.5 dB` @ `125 Hz`** (`250 SPS` Nyquist). | `f_c`: `____ Hz`<br>`@50Hz`: `____ dB`<br>`@125Hz`: `____ dB` | ☐ |
| **`SIM-04`** | **`6N137` High-Speed `1 Mbps` CAN Isolation** (`B2`) | Pulse drive `TX`/`RX` at `1 Mbps` (`1 µs` bit width) with `U_B1B` Pin 8/7 on `+5V_LOGIC` and `R_6N3 = 470 Ω` pull-up to `+3.3V_LOGIC`. | Rise time `t_r < 80 ns`, fall time `t_f < 50 ns`, propagation delay `< 100 ns`; clean logic thresholds across full bit period. | `t_r`: `____ ns`<br>`t_f`: `____ ns`<br>`t_pd`: `____ ns` | ☐ |
| **`SIM-05`** | **Relay Drivers, Flyback & `LED_HV` Dissipation** (`B3B` / `B3A`) | Pulse `Q_K1 (TIP122)` & `Q_K2 (BD139)` driving `160 Ω` inductive coil (`~75 mA` @ `12 V`) w/ `D_FLY1/2 (1N4007)`. Check `LED_HV` (`15 kΩ / 0.5 W`) at `48 V` & `56 V`. | Collector spike clamped `≤ 13.0 V`; `Q_K1/Q_K2` cool (`< 50 mW`); `LED_HV` current `~3.1 mA` (`0.15 W`) @ `48 V` and `< 0.25 W` @ `56 V` (`< 50%` derating). | `V_pk`: `____ V`<br>`I_HV`: `____ mA`<br>`P_HV`: `____ W` | ☐ |

---

### Phase 1C — ESP32-S3 Firmware, FSM & Comms Verification (`Wokwi` or DevKitC-1 + Breadboard)

*No custom PCB required — run using **Wokwi** (browser-based, native `ESP32-S3` support) or a bare **`ESP32-S3 DevKitC-1`** with LEDs & pushbuttons on a breadboard.*

| Test ID | Firmware / Safety Check | Procedure | Pass Criteria | Measured / Notes | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **`FW-01`** | **Safe Boot / Reset / Flash State** | Power-cycle, press `EN/RST`, and flash firmware while watching `GPIO7 (EN_K2)`, `GPIO14 (EN_K1)`, `GPIO18 (BZ1)` w/ `10 kΩ` pull-downs installed. | Zero HIGH pulses on `EN_K1`/`EN_K2`; `BZ1` **completely silent** through boot, reset, and flash (`R_BZ_PD = 10 kΩ`). *(Brief dim `~100 ms` blink on `GPIO39` is documented & acceptable.)* | | ☐ |
| **`FW-02`** | **8-State FSM (`S0–S7`) Transition Matrix** | Inject simulated inputs for `ESTOP_IN (GPIO15)`, `CHOP_IN (GPIO16)`, `SW_DEAD (GPIO6)`, USB & CAN packets; walk `S0 → S1 → S3 → S4 → S5 → S6 → S5 → S7 → S2`. | Every LED on `J_PANEL` (`P2–P6`) matches the [indicators-and-fsm.md](../docs/indicators-and-fsm.md) truth table. **Blocked:** Cannot enter `S3/S4/S5` while `ESTOP_IN == HIGH` or comms lost. | | ☐ |
| **`FW-03`** | **Precharge & `100 ms` Handoff Sequence** | Trigger startup from `S1` (valid USB + CAN + E-Stop released). Time `GPIO7` and `GPIO14` via serial timestamp logs (**`[OPT]`** Scope/Logic Analyzer). | `GPIO7 = HIGH` (`K2`) for **`1,100 ms ± 20 ms`** → `GPIO14 = HIGH` (`K1_PILOT`) → **`100 ms ± 10 ms` overlap** → `GPIO7 = LOW`. `READY` LED blinks `4 Hz` during `S3`, solid in `S4`. | `t_pre`: `____ ms`<br>`t_ovlp`: `____ ms` | ☐ |
| **`FW-04`** | **Foot Pedal Debounce, Chopper Stretch & `BZ1` Rules** | Toggle `GPIO6` rapidly (`< 15 ms` bounce glitches) & release mid-move; pulse `GPIO16` LOW for `10 ms`; assert `GPIO15` HIGH continuously for `5 s`. | `OUMIK FS-1` glitches `< 20 ms` ignored; release pauses torque (`0 Nm`) instantly; `GPIO41` (`CHOPPER`) stays LIT **`150 ms ± 15 ms`**; `BZ1` sounds **`1× 600 ms`** on E-Stop rising edge then **auto-mutes** (`0 ms` sound during chopper!). | `t_stretch`: `____ ms`<br>`t_estop_bz`: `____ ms` | ☐ |
| **`FW-05`** | **Comms Watchdogs (`100 ms` Timeout & CRC16)** | Stream `100 Hz` USB packets w/ valid CRC16 + mock `RS03 ID 1 & 2` CAN frames. Inject: (a) corrupted CRC byte, (b) unplug USB, (c) drop 1 motor ID for `150 ms`. | Bad CRC rejected silently; any single link timeout **`> 100 ms`** trips `S7` (`0 Nm`, `EN_K1 = LOW`, `FAULT` & `COMMS` `5 Hz` blink, `BZ1` **`2× 150 ms` chirps**). | `t_trip`: `____ ms` | ☐ |
| **`FW-06`** | **`500 Hz` Real-Time Loop Stability** | Log `dt = micros() - prev` over `10,000` iterations (`20 s`) while streaming USB telemetry + `I2C0/I2C1` mock reads. | Mean period **`2.00 ms ± 0.05 ms`**; max jitter `< 0.5 ms`; zero watchdog resets or heap leaks. | `dt_avg`: `____ ms`<br>`dt_max`: `____ ms` | ☐ |

---

## PART 2 — Hardware Bench Testing & Bring-Up *(After PCBs & Parts Arrive)*

### Phase 2A — Incoming Component & Sub-Assembly Checks *(`DMM` Only)*

| Test ID | Component / Assembly | Procedure (`DMM`) | Pass Criteria | Measured | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **`IN-01`** | **`K1` Contactor (`Xoren XMC 18A`) + `MOV_K1`** | Measure `A1–A2` coil resistance; check continuity across poles `1–2`, `3–4`, `5–6` unpowered; visually verify `10D471K` varistor heat-shrink insulated across `A1–A2`. | `A1–A2` = **`400–1,500 Ω`**; all 3 main poles = **`OL`** unpowered; **ZERO `1N4007`** on AC coil. | `R_coil`: `____ Ω` | ☐ |
| **`IN-02`** | **`K1_PILOT` & `K2` (`MY4N-J` + `PYF14A`)** | Read stamp on relay body; measure coil `P14–P13`; verify indicator LED polarity; beep-test `K2` 4-pole series jumper loop (`9→5→10→6→11→7→12→8`) & `K1_PILOT` `L/N` double-pole switching. | Stamped **`12VDC`** (`~160 Ω`); LED lights w/ `+12 V` on `P14`; unpowered **`OL`**; powered (or test-button latched) **`< 1.0 Ω`** end-to-end. | `K1_P`: `____ Ω`<br>`K2`: `____ Ω` | ☐ |
| **`IN-03`** | **Fuses (`ETI 10×38 gG` + `EFD 10`) & `R_DUMP` Thermal Switch** | Beep-test `F1 (16 A)`, `F2/F3 (10 A)`, `R_DUMP (15 Ω / 100 W)`, `KSD9700 130 °C NC`, `R_PRE (47 Ω / 10 W)`. | Fuses `< 0.5 Ω`; `R_DUMP = 15.0 Ω ± 5%`; `KSD9700 < 0.5 Ω` at room temp; `R_PRE = 47.0 Ω ± 5%`. | `R_DUMP`: `____ Ω`<br>`R_PRE`: `____ Ω` | ☐ |
| **`IN-04`** | **Pedal (`OUMIK FS-1`), `AS5600` & `RS03` Harness** | Beep-test `FS-1` (`COM/NO` = `OL` idle, `< 1 Ω` pressed); test `AS5600` magnets for **diametric** polarity (flip near compass/magnet); check `RS03` `XT30/XT60` & `GH1.25` pinouts. | `FS-1` confirmed `NO` action; all `3×` magnets diametric; `RS03` `+48V`/`GND`/`CAN_H`/`CAN_L` labeled & verified. | | ☐ |

---

### Phase 2B — Unpowered Bare-PCB & 3-Domain Isolation Gate

> [!IMPORTANT]
> **HARD SAFETY STOP GATE:** Do **NOT** plug in `PSU_5V`, `PSU1`, or `USB-C` until **ALL FOUR (`ISO-01`–`ISO-04`)** pass with `OL` / `< 1.0 Ω`. Bridging `GND_LOGIC` and `GND_PWR` destroys the patient isolation barrier.

| Test ID | Check | Procedure (`DMM`) | Pass Criteria | Measured | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **`ISO-01`** | Visual Solder, `B2` Standoffs & `B3A` Busbar | Inspect all 4 assembled PCBs (no solder bridges, flux cleaned inside `B2` `4–6 mm` slot); confirm **`B2` uses M3 nylon standoffs/screws ONLY**; beep-test `Board 3A` `12 AWG` busbars & `D_BLK`/`Q_CHOP` mica insulation. | Zero bridges; `B2` slot completely clear; **`Q_CHOP` tab ↔ heatsink = `OL`** (mica washer verified!); `T1–T4` busbar continuity `< 0.2 Ω`. | `Tab↔HS`: `____` | ☐ |
| **`ISO-02`** | **3-Domain Isolation Matrix** | Measure resistance (`20 MΩ` / Continuity range) between all domain pairs on fully wired `ENC1` (unpowered, `USB` unplugged). | **`GND_LOGIC ↔ GND_PWR = OL`**<br>**`GND_LOGIC ↔ PE = OL`**<br>**`GND_PWR ↔ PE = OL`** | `L↔P`: `____`<br>`L↔PE`: `____`<br>`P↔PE`: `____` | ☐ |
| **`ISO-03`** | **Protective Earth (`PE`) Continuity** | Measure from `J_IEC` earth prong (`⏚`) to: `PSU1 ⏚`, `PSU_5V ⏚`, and vertical Aluminum Extrusion Backbone (bare/sanded patch under M4/M5 crimp lug + star washer). | **`< 1.0 Ω`** at every metallic bonded point. | `IEC↔PSU1`: `____ Ω`<br>`IEC↔Frame`: `____ Ω` | ☐ |
| **`ISO-04`** | **Rail-to-Ground Short Check (Pre-Power)** | Measure resistance across `+5V_LOGIC ↔ GND_L`, `+3.3V_LOGIC ↔ GND_L`, `+12V_AUX ↔ GND_PWR`, `+48V_BUS ↔ GND_PWR` (wait for cap charge reading to climb). | No dead shorts (`> 500 Ω` climbing smoothly on capacitive rails; `R_BLEED` + `LED_HV` shows `~10 kΩ` on `+48V_BUS`). | `5V`: `____`<br>`48V`: `____` | ☐ |

---

### Phase 2C — Staged Powered Bring-Up *(4 Strict Smoke-Test Stages)*

#### Stage 1 — `GND_LOGIC` Island Only *(`48 V` / `PSU1` Unplugged, `RS03` Disconnected)*

| Test ID | Sub-System | Procedure | Pass Criteria | Measured | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **`BRG-1A`** | `PSU_5V` → `D_OR1` → `SW_LOGIC` → `RUEF110` | Flip `J_IEC` ON (`48 V` fuse `F1` **removed**!). Measure `PSU_5V` output, post-`D_OR1` rail, and `ESP32-S3` `3V3` pin. | `PSU_5V = 5.00 ± 0.15 V`; post-`D_OR1/RUEF110 = 4.65–4.85 V`; **`3.30 ± 0.10 V`** on logic rail; White **`LOGIC 5V`** LED lit (zero MCU needed). | `5V_in`: `____ V`<br>`4.8V`: `____ V`<br>`3.3V`: `____ V` | ☐ |
| **`BRG-1B`** | `J_PANEL` LEDs, `BZ1` & `OUMIK FS-1` Pedal | Run test sketch blinking `P2–P6` one by one + `100 ms` `BZ1` chirp; press/release `FS-1` while reading `GPIO6`. | All 6 `J_PANEL` LEDs bright & correct color (Blue `COMMS` legible w/ `100 Ω`); `FS-1`: `3.3 V` idle, `< 0.1 V` pressed. | `FS1_hi/lo`: `___/___ V` | ☐ |
| **`BRG-1C`** | Arm Sensors (`J1_ARM`: `TCA9548A` + `3× AS5600`) | Run I²C scanner on `I2C0 (GPIO8/9)` cycling `TCA9548A (0x70)` channels; rotate each joint manually `0° → 90°`. | `0x70` + `0x36` found on all 3 channels; smooth angle output with magnet-status **`MD = 1` (in range)**, zero I²C errors. | Ch0/1/2: `____` | ☐ |
| **`BRG-1D`** | Velostat Grip (`J4` + `GS6002-SR` + `ADS1115`) | Scan `I2C1 (GPIO11/12)` for `0x48`; measure `U4` output while resting vs. firm squeeze. | `0x48` found; smooth monotonic voltage change (`0.05–3.25 V`), low noise when idle (`< 5 mV` ripple — **`[OPT]`** Scope check). | Rest/Sqz: `___/___ V` | ☐ |

#### Stage 2 — `Board 3B` Control, `XL7015`, Brake Chopper & Relays *(`RS03` Motors Disconnected)*

| Test ID | Sub-System | Procedure (`DMM` Mandatory + **`[OPT]`** Bench PSU) | Pass Criteria | Measured | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **`BRG-2A`** | `XL7015` Auxiliary Rail & `TL431` Reference | Power `T1` (`+48V_RAW`) with `F2/F3` **removed**. Measure `+12V_AUX`, `U_P3 (TL431)` cathode, and **`TP_VSENSE`**. | `+12V_AUX = 11.7–12.3 V`; `TL431 = 2.47–2.53 V`; **`TP_VSENSE = 2.22 V ± 0.08 V` @ `48.0 V`**. | `12V`: `____ V`<br>`REF`: `____ V`<br>`TP_V`: `____ V` | ☐ |
| **`BRG-2B`** | **Brake Chopper Trip Points** | **`[OPTIONAL — Bench PSU EQ-6]`:** Disconnect `PSU1`; connect `0–60 V` CC/CV bench PSU (`0.5 A` limit) across `C_BUS1/2` (`T2 P2`). Ramp slowly `48 V → 57 V → 48 V` watching `DMM` & orange `CHOPPER` LED.<br>**`[DMM-ONLY FALLBACK]`:** Do NOT force `> 56 V` on `PSU1`. Measure divider node `TP_VSENSE` (`48 V → 2.22 V`) & `TL431` (`2.50 V`) to confirm exact resistor ratio (`54.5 V` scaled = `2.52 V`!), then verify real trip in `BRG-4C` back-drive test. | With Bench PSU: **ON `54.5 V ± 3%` (`50.5–56.1 V`)**, **OFF `52.1 V ± 3%`**. Both cases: `CHOP_IN` toggles LOW during trip; `BZ1` stays **SILENT**. | ON: `____ V`<br>OFF: `____ V`<br>*(or DMM ratio)* | ☐ |
| **`BRG-2C`** | **Hardwired E-Stop (`SW_ESTOP`) Authority** | Close `K1` and `K2` via test commands (`RS03` still off), then slap `SW_ESTOP`. Measure `+12V_AUX`, `K1_PILOT` coil, `K2` coil, and `ESTOP_IN (GPIO15)`. | **`K1_PILOT` & `XMC 18A` & `K2` ALL drop to `0 V` instantly**; **`+12V_AUX` stays LIVE (`~12 V`)** (pre-diode `XL7015` verified!); `ESTOP_IN` goes HIGH; `FAULT` Red solid; `BZ1` plays `1× 600 ms` then mutes. | `12V_es`: `____ V`<br>`K1/K2`: `0 V` | ☐ |

#### Stage 3 — `Board 3A` Full `48 V` Bus & Precharge *(Motors Still Disconnected)*

| Test ID | Sub-System | Procedure | Pass Criteria | Measured | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **`BRG-3A`** | Precharge Sequence & `100 ms` Handoff | Re-insert `F1 (16 A)`. Trigger firmware `S3 → S4` sequence while watching `DMM` on `C_BUS1/2` & listening for `K2` → `K1_PILOT` → `XMC 18A` click order (**`[OPT]`** Scope on `J_K2_COIL` & `J_K1_COIL` to measure exact `100 ms` overlap). | Bus rises smoothly over `1.1 s` to **`~47.5–48.0 V`** (no arc, no fuse blow, no `XMC 18A` chatter); `READY` LED `4 Hz → SOLID`; **`48V LIVE` (`LED_HV`)** clearly visible through acrylic window. | `V_bus`: `____ V`<br>`[OPT] ovlp`: `___ ms` | ☐ |
| **`BRG-3B`** | `R_BLEED` Residual Discharge Time | Turn `J_IEC` OFF (or hit `SW_ESTOP`) and start stopwatch while watching `DMM` across `C_BUS1/2` and `LED_HV`. | `V_BUS` drops below **`12 V` in `~60 s`**, below **`5 V` in `~100 s`**; `LED_HV` visibly dims and turns off only once safe. *(No shock hazard left on bus!)* | `t(<12V)`: `____ s`<br>`t(<5V)`: `____ s` | ☐ |

#### Stage 4 — `Board 2` Isolated CAN & `2× RS03` Actuators

| Test ID | Sub-System | Procedure | Pass Criteria | Measured | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **`BRG-4A`** | `Board 2` `1 Mbps` CAN Signals | Verify `LM7805` `+5V_PWR` on B2 Right & `U_B1B` `+5V_LOGIC` on B2 Left via `DMM`. **`[OPT — Scope]`:** Probe `CAN_TX`, `U_B1B P6`, `CAN_H/CAN_L` (`2.5 V` idle, `3.5/1.5 V` dominant, `60 Ω` bus termination w/ power off). | `DMM` unpowered `CAN_H ↔ CAN_L = 60 Ω ± 2 Ω` (two `120 Ω` ends); `+5V_PWR = 5.0 ± 0.15 V`; zero framing errors. | `R_CAN`: `____ Ω`<br>`5V_PWR`: `____ V` | ☐ |
| **`BRG-4B`** | `RS03 ID 1 & ID 2` Unloaded Motion | Insert `F2/F3 (10 A)`. Keep **arm detached/free**, enable low torque (`±0.5 Nm`). Verify telemetry feedback & `COMMS` Blue LED solid. | Both `RS03` respond `< 100 ms`; `COMMS` Blue solid; smooth low-torque response; `ARMED` Green solid only while `FS-1` held. | | ☐ |
| **`BRG-4C`** | **Live Regen / Back-Drive Chopper Test** | While `RS03` powered with `0 Nm` / light damping, briskly back-drive motor shaft by hand (safe unloaded check) while watching `LED_CHOP` (Orange) & `DMM` (`Max` mode on `C_BUS1/2`). | If `V_BUS` crosses `~54.5 V`, **Orange `CHOPPER` LED flashes cleanly (`150 ms` stretch)**; `V_BUS` never exceeds **`58 V`** (`< 60 V` `RS03` OV limit); `BZ1` remains **silent**. | `V_max`: `____ V` | ☐ |

---

### Phase 2D — System Safety & Fault Injection Acceptance Matrix

| Test ID | Fault Injected (During Active `S5` State) | Expected Safe Hardware / Firmware Response | Actual Response | Status |
| :--- | :--- | :--- | :--- | :---: |
| **`FLT-01`** | Slap **`SW_ESTOP`** mid-motion | `K1_PILOT`, `XMC 18A`, `K2` drop in hardware (`0` software override); `FAULT` solid red; `BZ1` `1× 600 ms` then mute; `48V LIVE` fades; **NO auto-restart** when twisted open! | | ☐ |
| **`FLT-02`** | **Release** Therapist Foot Pedal (`OUMIK FS-1`) | Instant transition `S5 → S4`; torque command drops to **`0 Nm`**; `ARMED` off, `READY` solid; `BZ1` silent. | | ☐ |
| **`FLT-03`** | **Unplug `OUMIK FS-1`** cable completely | Treated identically to pedal release (`R7 10 kΩ PU` pulls `GPIO6` HIGH); instant **`0 Nm` pause**. | | ☐ |
| **`FLT-04`** | **Unplug Laptop USB-C** cable mid-motion | `> 100 ms` watchdog triggers `S7`: `0 Nm`, `K1` opened, `COMMS` & `FAULT` blink `5 Hz`, **`BZ1` `2× 150 ms` chirps** *(proves laptop-independent backup!)*. | | ☐ |
| **`FLT-05`** | **Unplug 1 `AS5600`** sensor or `CAN` branch | I²C / CAN timeout trips `S7` within `< 100 ms`; `0 Nm`, `K1` opened, `FAULT` `5 Hz` blink, `BZ1` `2× 150 ms`. | | ☐ |
| **`FLT-06`** | Cut `48 V` (`PSU1`) while `PSU_5V` stays live | `RS03` CAN frames stop → `S7` within `< 100 ms`; `LOGIC 5V` White stays lit; `48V LIVE` fades smoothly over `~100 s`. | | ☐ |

---

### Phase 2E — Thermal Soak, Mechanical Clearance & Final Sign-Off

| Test ID | Check | Procedure | Pass Criteria | Measured / Peak | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **`THM-01`** | **15–30 min Thermal Soak** | Run normal therapy profile continuously (`500 Hz`, virtual-wall pushes). **`[OPT — IR Thermal Cam EQ-7]`:** Capture thermal image at `t = 0, 15, 30 min`. **`[DMM-ONLY FALLBACK]`:** Power off & verify safe residual voltage (`< 12 V`), then carefully check enclosure exhaust & heatsink touch/probe temp. | `D_BLK` / `Q_CHOP` `< 75 °C`; `XL7015` `< 70 °C`; `R_PRE` cool in `S4/S5`; `R_DUMP` `< 110 °C` (well under `130 °C` `KSD9700`); `PSU1` fan unobstructed. | `D_BLK`: `___ °C`<br>`Q_CHOP`: `___ °C`<br>`R_DUMP`: `___ °C` | ☐ |
| **`MEC-01`** | **Enclosure, Clearance & Hollow Arm Routing** | Measure clearance around `R_DUMP`, inspect PG glands/rubber grommets, pull-test `SW_ESTOP`/`FS-1`/`J_IEC` strain relief, flex 5-bar arm full ROM `50×`. | **`R_DUMP ≥ 25 mm`** from ABS wall & wires; zero pinched cables or sharp aluminum burrs; zero intermittent `I2C` dropouts during `50×` ROM sweep. | `Clr`: `____ mm` | ☐ |
| **`SIG-01`** | **Final Truth-Table & Pre-Demo Sign-Off** | Re-confirm `S0–S7` panel demo sequence and archive LTspice `.png` plots + photos + this signed table into graduation report. | All mandatory tests **`PASS`**; zero open critical safety items. | | ☐ |

---

## Formal Test Sign-Off Sheet

| Role | Team Member Name | Scope Verified | Signature | Date |
| :--- | :--- | :--- | :--- | :--- |
| **Electrical Lead** | | `PG`, `SIM`, `IN`, `ISO`, `BRG-1–4`, `THM-01` | | |
| **Embedded / SW Lead** | | `FW-01–06`, `FLT-01–06` | | |
| **Mechanical Lead** | | `MEC-01`, `PE` backbone bond, `R_DUMP` clearance | | |
| **Academic Advisor / Reviewer** | | Overall safety acceptance & defense readiness | | |
