# Upper-Limb Rehabilitation Robot (Rev 2.3) — Master References, Standards & Engineering Evidence Dossier

> **Purpose:** Single unified, non-random engineering bibliography and traceability dossier for the **2D (XY-Plane) Gamified Upper-Limb Rehabilitation Robot (Rev 2.3 — Locked)**. Maps every major electrical, safety, PCB, firmware, communication, and power-sizing decision to **multiple independent sources**: peer-reviewed rehabilitation robotics papers, international safety/EMC standards, manufacturer datasheets/application notes, and classic engineering textbooks.
>
> **Companion Visual Evidence:** Direct unaltered screenshots from the 5 flagship papers live in [`evidence_screenshots/`](evidence_screenshots/) and are referenced inline below (see also [Defense_Literature_Evidence_EN.md](Defense_Literature_Evidence_EN.md) for full-page screenshot embeds).
>
> **Scope Note (Academic Honesty):** This graduation prototype is **designed in accordance with** the safety principles of medical/machinery standards (`IEC 60601-1`, `EN ISO 13849-1`, `ISO 13850`, `IEC 60204-1`, `IEC 60664-1`). It does **not** hold formal regulatory medical device certification.

---

## Quick Navigation — The 14 Evidence Axes

| Axis | Domain / Decision Area | Primary Standards | Key Papers / Books / App Notes |
| :-: | :--- | :--- | :--- |
| **1** | Three-Domain Isolation & `PE` Earthing | `IEC 60601-1`, `IEC 62368-1`, `IEC 60204-1` | HandyBot (ETH Zurich), `L2EXO-PE` (RWTH Aachen) |
| **2** | PCB Creepage, Slots & Current Capacity (`B2`, `B3A/3B`) | `IEC 60664-1`, `IPC-2152`, `IPC-2221`, `UL 1577` | Altium HV guides, TI `SLLU293`/`SLUUBG8B`, `6N137` DS, PSU teardowns |
| **3** | Main `K1` Contactor (`XMC 18A` + `K1_PILOT` + `MOV_K1`) & `SW_ESTOP` | `IEC 60947-4-1`, `EN ISO 13849-1`, `ISO 13850`, `IEC 60204-1` | Levio, HandyBot, ARM-01, BLUE SABINO, ABB/Siemens/Schneider MOV notes |
| **4** | Precharge Sequence & `K2` (`MY4N-J` 4-Pole Series + `47 Ω`) | `IEC 60947-4-1` | McMaster Exoskeleton Power, ODrive 48 V, Omron `MY4N` DS, DC Arc Physics |
| **5** | Hardware Brake Chopper, `D_BLK` & `TL431` (`C_REF=DNP`) | `IEC 60204-1` | `L2EXO-PE`, C-LREX, TI `SLVA482` (`TL431`), `RS03` OV spec |
| **6** | Panel Indicators, Foot Pedal (`OUMIK FS-1`) & 8-State FSM | `IEC 60073`, `EN ISO 13849-1` | BLUE SABINO (`Linemaster`), HandyBot |
| **7** | Arm Sensors, `GS6002-SR` & `15.9 Hz` Anti-Aliasing LPF | Nyquist–Shannon Sampling Theorem | HandyBot (dual-encoder cross-check), `MCP6002`/`GS6002` DS |
| **8** | `48 V / 15–20 A` SMPS Sizing & Clinical Rehab Torque | — (Power-conservation physics) | Krebs et al. (MIT-Manus), Campolo et al. (H-Man), Breton et al. (2024), `L2EXO-PE`, Levio |
| **9** | ESD & EMC Protection (`BAT54S` & `NUP2105L`) | `IEC 61000-4-2`, `IEC 60601-1-2`, `ISO 11898-2`, `IEC 61000-4-4/-5` | onsemi `NUP2105L` DS, `BAT54S` DS, Semtech/TI ESD steering guides |
| **10** | Laptop USB-C, `PSU_5V`, `D_OR1`, Leakage & 2-Prong Egypt Mains | `IEC 60601-1` (`Type BF`), `IEC 62368-1`, `IEC 60364` / `IEC 61008` | Analog Devices `ADuM3160` DS, Y-cap leakage notes |
| **11** | DC-Rated Ceramic HRC Fuses (`ETI 10×38 gG` vs. Glass) | `IEC 60269`, `UL 248` | ETI `CH10×38 gG` / `EFD 10` datasheet |
| **12** | Shielding, Star Kelvin Ground, `I2C`/`CAN` & Stranded Flex Cable | `ISO 11898-2`, `NXP UM10204` (`I2C`) | Henry Ott *EMC Engineering*, flex-cable robotics practice |
| **13** | Thermal Derating, `R_BLEED` Residual Voltage, FMEA & Poka-Yoke | `IEC 60204-1` Cl. 6.2.4, `IEC 60812` (FMEA) | Nichicon / Chemi-Con Arrhenius law (`105 °C` vs. `85 °C`) |
| **14** | Dual-Tier Real-Time Control (`Laptop + ESP32-S3`) & Watchdog | `EN ISO 13849-1` | HandyBot, BLUE SABINO, ARM-01, Levio, MIT-Manus / InMotion ARM |

---

## Axis 1 — Three-Domain Galvanic Isolation & Protective Earth (`PE`)

| Rev 2.3 Decision | Implementation & Verified Numbers |
| :--- | :--- |
| **3 Strictly Separated Domains** | `GND_LOGIC` (patient, hollow arm, `PSU_5V -V`, Laptop, B1, B2 Left) ↔ `GND_PWR` (`48 V COM`, B2 Right, B3A/3B, `2× RS03`) ↔ `PE` (`IEC C14 ⏚` → `PSU1 ⏚` → `PSU_5V ⏚` → vertical Al extrusion backbone `< 1.0 Ω`). Mandatory checks: `GND_LOGIC ↔ GND_PWR = OL`, `GND_LOGIC ↔ PE = OL`, `GND_PWR ↔ PE = OL`. |

**Supporting References (Multiple Independent Sources):**
1. **`IEC 60601-1`** (*Medical Electrical Equipment — Part 1: General Requirements for Basic Safety and Essential Performance*) — Requires protective earth bonding of accessible conductive parts on Class I equipment, isolation barriers between mains/hazardous voltages and patient-applied parts, and limits on leakage currents.
2. **HandyBot — Ranzani et al. (ETH Zurich, *Frontiers in Mechanical Engineering*, 2023)**, DOI: [`10.3389/fmech.2022.1075795`](https://doi.org/10.3389/fmech.2022.1075795) *(Screenshot: `02_handybot_eth_safety_contactors_iec60601.png`)* — Explicitly implements a fused/switched `IEC C14` inlet, isolated AC/DC supplies, and protective earth bonding of all exposed metallic frame parts.
3. **`IEC 62368-1`** (*Audio/Video, Information and Communication Technology Equipment — Safety Requirements*, replacing `IEC 60950-1`) — Governs Class I enclosed switching power supplies (`PSU1`, `PSU_5V`) requiring `PE` connection to their metal cage.
4. **`IEC 60204-1`** (*Safety of Machinery — Electrical Equipment of Machines — Part 1*) — Requires equipotential protective bonding of exposed metal structures (`< 1.0 Ω` continuity check).

**Defense Answer:** *"All three domains remain strictly separated to ensure a single fault in the 48 V motor bus can never energize the patient handle or laptop, while bonding the aluminum backbone to `PE` follows `IEC 60601-1` / `HandyBot` practice."*

---

## Axis 2 — PCB Creepage, Air Slots & High-Current Track Sizing (`Board 2`, `3A`, `3B`)

| Rev 2.3 Decision | Implementation & Verified Numbers |
| :--- | :--- |
| **Board 2 Isolation Barrier** | `4–6 mm` copper-free barrier (`5.0 mm` nominal) + **3-segment `2.0 mm` air slots** under `2× 6N137` and `4× PC817C`; **M3 nylon standoffs only**. |
| **Split Board 3A / 3B & `12 AWG` Busbar** | **`Board 3A` (`130 × 58 mm`):** `5.0 mm` Bottom mask-open copper + continuous bare **`12 AWG` (`4 mm²`) solid copper wire** (`< 4 °C` rise @ `20 A`); `CHOP_DRAIN = 3.0 mm`, `PRE_RES_IN = 1.5 mm`. **`Board 3B` (`130 × 45 mm`):** `0.5–1.5 mm` traces ONLY. |
| **High-Speed CAN Optocouplers** | `2× 6N137` (`10 MBd`, `5,000 Vrms` isolation option, `470 Ω` pull-ups → `~26 ns` rise time; `U_B1B` Pin 8/7 on `+5V_LOGIC`). |

**Supporting References:**
1. **`IEC 60664-1`** (*Insulation Coordination for Equipment Within Low-Voltage Systems — Pollution Degree 2*) — Defines creepage/clearance tables for indoor lab/office environments and specifies that **machined PCB slots ≥ `1.0 mm` wide** validly interrupt surface creepage paths (our `2.0 mm` slots double the `1.0 mm` minimum!).
2. **`IPC-2152`** (*Standard for Determining Current Carrying Capacity in Printed Board Design*, 2009) & **`IPC-2221`** (*Generic Standard on Printed Board Design*) — Modern empirical thermal modeling (`IPC-2152`) vs. conservative legacy equations (`IPC-2221`); confirms `3.0 mm` bare `1 oz` copper handles `5.28 A` continuous (`+10 °C`) and `1.5 mm` handles `3.20 A` — while `20 A` trunk power requires `12 AWG` reinforcement.
3. **`UL 1577`** & **Broadcom / Vishay `6N137` Datasheets** — Verifies `10 MBd` speed, `3,750–5,000 Vrms` galvanic isolation (1 min), and CMTI headroom (`0.39 kV/µs` chopper edge is `> 25×` below high-CMR optocoupler limits).
4. **Altium Technical Guides** — [*Creepage and Clearance Distances for High Voltage*](https://resources.altium.com/p/creepage-and-clearance-distances-for-high-voltage) & [*How to Plan Your PCB Layout for a High Voltage Design*](https://resources.altium.com/p/how-plan-your-pcb-layout-high-voltage-design).
5. **Texas Instruments User Guides** — `SLLU293` & `SLUUBG8B` (isolation layout & board-slot references).
6. **Real-World Hardware Teardowns** — `teardownit.com` (*MEAN WELL LRS-150-24* teardown), `pallavaggarwal.in` (*Sonoff NSPanel/Basic/Mini2*), and Ken Shirriff (`righto.com`, *Apple charger teardowns*) illustrating physical isolation slots and reinforced high-current traces.

---

## Axis 3 — Main `K1` Contactor (`Xoren XMC 18A` + `K1_PILOT` + `MOV_K1`) & Hardwired E-Stop

| Rev 2.3 Decision | Implementation & Verified Numbers |
| :--- | :--- |
| **External `K1` replacing missing STO** | **`Xoren Electric XMC 18A`** (3-pole, `40 A AC1 / 18 A AC3`, `220 V AC` coil, **PURCHASED**). **ALL 3 main poles wired in series** (`L1→T1→L2→T2→L3→T3` = **6 air gaps @ `8 V`/gap** on `48 V`). |
| **Off-Board Interposing Pilot & MOV** | **`K1_PILOT` (`MY4N-J 4PDT 12VDC` + `PYF14A`)** driven by Board 3B `J_K1_COIL` (`Q_K1 = TIP122`, **after** NC `SW_ESTOP`) uses **2 NO poles to switch BOTH `L` & `N`** (`220 V AC` off-board only — zero `220 V` on any PCB!). Heat-shrink **`MOV_K1` (`10D471K`, `275 V AC`)** wired across `XMC 18A A1–A2` (NEVER `1N4007` on an AC coil!). |
| **Upstream `12 V` Tap** | `XL7015` (`80 V` max → `+12.0 V_AUX`) tapped **after `F1` and BEFORE `D_BLK` & `K1`** so Brake Chopper & fault optos stay live during E-Stop. |

**Supporting References:**
1. **Levio — Kyriazis, Refai & van der Kooij (Univ. of Twente, Nov 2026)**, `arXiv:2611.22767v1` ([HTML](https://arxiv.org/html/2611.22767v1)) *(Screenshot: `01_levio_dc_contactor_estop.png`)* — Exact same QDD BLDC CAN motor topology (no hardware STO): DC contactor breaking main bus + `12 V` DC/DC tapped **upstream** of contactor + hardwired NC E-Stop interrupting coil directly.
2. **HandyBot — Ranzani et al. (ETH Zurich, 2023)**, DOI: [`10.3389/fmech.2022.1075795`](https://doi.org/10.3389/fmech.2022.1075795) *(Screenshot: `02_handybot_eth_safety_contactors_iec60601.png`)* — Uses `Pilz PNOZ s1` + two series power contactors to cut motor power *without cutting sensors*.
3. **ARM-01 — Vu et al. (*HardwareX*, Elsevier, 2026)**, DOI: [`10.1016/j.ohx.2026.e00856`](https://doi.org/10.1016/j.ohx.2026.e00856) — Open-source 2-DOF reversible upper-limb rehab robot using external E-Stop wired to primary industrial contactors disconnecting a `48 V DC` bus.
4. **BLUE SABINO — Bitikofer et al. (Univ. of Idaho, *MDPI Machines*, 2024)**, DOI: [`10.3390/machines12090617`](https://doi.org/10.3390/machines12090617) *(Screenshot: `05_blue_sabino_pilz_estop_footpedal_fig8.png`)* — Proves the boundary condition: omits an external contactor *only* because industrial `Copley XE2` drives contain certified internal **Safe Torque Off (STO)**.
5. **`IEC 60947-4-1`** (*Electromechanical Contactors and Motor-Starters*) — Governs contactor construction, series-pole DC breaking ratings, and coil auxiliary circuits.
6. **`ISO 13850`** (*Emergency Stop Function — Principles for Design*) — Mandates single-action palm/mushroom red actuator on yellow background, **mechanical latching**, override of all functions, and **no automatic restart on reset**.
7. **`EN ISO 13849-1`** (*Safety-Related Parts of Control Systems*) & **`IEC 60204-1`** (*Electrical Equipment of Machines*) — Supports hardwired power-interrupting safety chain independent of software, plus keeping `220 V AC` strictly out of low-voltage logic PCBs.
8. **ABB (`AF`/`UA`), Siemens (`SIRIUS 3RT`), Schneider (`TeSys D`) & Eaton Coil Suppression Application Notes** — Confirm that turning off an AC contactor coil produces **`2–4 kV` transients**; **MOV (varistor) or RC snubbers** are standard bidirectional suppressors for AC coils, clamping peak voltage to `~2–2.5×` peak supply voltage with **minimal dropout-time delay** (critical for E-Stop response!).

---

## Axis 4 — Precharge Sequencing & `K2` (`MY4N-J` 4-Pole Series + `47 Ω / 10 W`)

| Rev 2.3 Decision | Implementation & Verified Numbers |
| :--- | :--- |
| **4-Pole Series Precharge Relay** | **`K2 = MY4N-J 4PDT 5A 12VDC` + `PYF14A` socket** (off-board Zone A, identical spare to `K1_PILOT`). **ALL 4 NO poles wired in series** (`9→5→10→6→11→7→12→8`) → `48 V ÷ 4 = 12 V/gap`! Precharge `R_PRE = 47 Ω / 10 W` (`≤ 1.02 A`), `1.1 s` ON → `K1_PILOT` ON → **`100 ms` overlap** → `K2` OFF. |

**Supporting References:**
1. **McMaster Exoskeleton Power** ([GitHub](https://github.com/McMaster-Exoskeleton/exoskeleton-power)) — Collegiate exoskeleton implementing a dedicated **precharge FSM on STM32 over CAN** before closing the main DC contactor.
2. **ODrive 48 V Robotics Community** ([discourse.odriverobotics.com](https://discourse.odriverobotics.com)) — Documents real-world `48 V` BLDC bus contact welding and `80–90 V` LC ringing when closing directly onto empty bulk caps without precharge.
3. **Electrical Contact Arc Physics (Holm / Slade Classical Contact Theory)** — Sustained DC arcs on silver-alloy contacts require a **minimum arc voltage of `~12–14 V`** (and `~0.4 A` min arc current) to maintain ionized plasma. Wiring 4 NO poles in series splits `48 V` down to **`12 V` per gap**, suppressing sustained DC arcing even on a mid-precharge E-Stop (`1.02 A`).
4. **Omron `MY4N` / `MY4N-J` Datasheet** — Confirms silver-alloy 4PDT contact construction, `12 V DC` coil rating (`~75 mA` / `~160 Ω`), and sharp AC vs. DC single-pole derating (explaining why we **rejected** single-gap `SRD-12VDC` Songle cubes rated only `30 V DC`).

---

## Axis 5 — Hardware Brake Chopper, `D_BLK` & `TL431` Stability (`C_REF = DNP`)

| Rev 2.3 Decision | Implementation & Verified Numbers |
| :--- | :--- |
| **Pure Hardware Shunt Regulator** | `D_BLK` (`MBRF30100CT`, `100 V / 30 A`, `0 A` regen back to `PSU1`). Fixed divider (`2× 100 kΩ` / `8.2 kΩ + 1.5 kΩ` = `9.70 kΩ`, zero trimmer!) → `TL431` (`C_REF = DNP`) → **Dual `LM393P`** → `BD139/BD140` → `IRF540N` (`100 V`) → `15 Ω / 100 W` (`R_DUMP`) + `KSD9700 130 °C NC` + `HER308/SR3100`. Trip: **`54.5 V ON / 52.1 V OFF`** (`±3%`: `50.5–56.1 V`), safely below `RS03` `60 V` fault! |

**Supporting References:**
1. **$L_2$EXO-PE — Penzlin et al. (RWTH Aachen, *MDPI Actuators*, 2021)**, DOI: [`10.3390/act10040075`](https://doi.org/10.3390/act10040075) *(Screenshot: `03_rwth_aachen_48v_smps_brake_chopper.png`)* — Verbatim proof that `48 V` `MEAN WELL` SMPS units cannot recycle regen power to mains, requiring **`2× Maxon DSR 70/30` brake choppers**.
2. **C-LREX (*Frontiers in Neurorobotics*, 2021)**, DOI: [`10.3389/fnbot.2021.651177`](https://doi.org/10.3389/fnbot.2021.651177) *(Screenshot: `04_clrex_maxon_dsr7030_shunt_regulator.png`)* — Uses **`Maxon DSR 70/30` shunt regulator** explicitly *"to buffer energy generated when the motors worked as generators"* under patient back-driving.
3. **Texas Instruments Application Note `SLVA482`** (*Understanding Stability Boundary Conditions Charts in TL431, TL432 Data Sheet*) — Directly justifies leaving **`C_REF` unpopulated (`DNP`)** on `Board 3B`: at `I_KA ≈ 2.02 mA` and `V_KA = 2.5 V`, placing a low-ESR `100 nF` MLCC directly across `TL431` falls inside the unstable capacitive-load oscillation zone.
4. **Maxon `DSR 70/30` Reference Datasheet** ([maxongroup.com](https://www.maxongroup.com/maxon/view/product/235811)) — Commercial benchmark confirming identical shunt-dissipation principle.
5. **Fixed E12 Resistors vs. `3296W` Trimmer Reliability** — Eliminates vibration/screw-bump drift that could otherwise push the chopper threshold past the `RS03`'s `60 V` OV trip.

---

## Axis 6 — Panel Indicators, Therapist Foot Pedal (`OUMIK FS-1`) & 8-State FSM

| Rev 2.3 Decision | Implementation & Verified Numbers |
| :--- | :--- |
| **2-Layer Indicator Panel & `FS-1` Pedal** | `J_PANEL` (`8P`): White `LOGIC 5V` (hardwired), Blue `COMMS`, Yellow `READY`, Green `ARMED`, Orange `CHOPPER`, Red `FAULT`, plus hardwired Red `48V LIVE` (`LED_HV`) over `C_BUS1/2`. Therapist **`OUMIK FS-1`** foot pedal (`COM→GND_L, NO→GPIO6`, active-LOW fail-safe, `20–30 ms` debounce). `BZ1` = safety backup only. |

**Supporting References:**
1. **`IEC 60073`** (*Coding Principles for Indicators and Actuators*) — Standardizes panel indicator color meanings: **Red** = Emergency/Danger/Fault, **Yellow/Amber** = Caution/Precharge/Standby, **Green** = Normal/Safe/Armed, **Blue** = Comms/Directive, **White** = Neutral/Power-ON.
2. **BLUE SABINO — Bitikofer et al. (Univ. of Idaho, *MDPI Machines*, 2024)**, DOI: [`10.3390/machines12090617`](https://doi.org/10.3390/machines12090617) *(Screenshot: `05_blue_sabino_pilz_estop_footpedal_fig8.png`)* — Pairs dual `Omron` E-Stops with a dedicated **`Linemaster` control-enable foot pedal** inside the safety box, directly validating our therapist-held `OUMIK FS-1` (zero fatigue for stroke patients + zero extra moving arm wires).
3. **`EN ISO 13849-1` Enabling-Device Principle** — Active-LOW fail-safe wiring ensures lifting the foot *or* unplugging/breaking the pedal cable immediately drops torque command to `0 N·m`.

---

## Axis 7 — Redundant Arm Sensors, `GS6002-SR` & `15.9 Hz` Anti-Aliasing Filter

| Rev 2.3 Decision | Implementation & Verified Numbers |
| :--- | :--- |
| **Dual Encoder Check & Grip Conditioning** | `3× AS5600` (via arm-mounted `TCA9548A`) cross-checked against `2× RS03` internal 14-bit encoders. Velostat grip → `R3 (10 kΩ)` → **`GS6002-SR`** (Rail-to-Rail `1.8–6.0 V`, `1 pA` bias, RF filter) → **`R4 (10 kΩ) + C6 (1 µF)` (`f_c = 15.9 Hz`)** → `ADS1115` (`250 SPS`). |

**Supporting References:**
1. **HandyBot — Ranzani et al. (ETH Zurich, 2023)**, DOI: [`10.3389/fmech.2022.1075795`](https://doi.org/10.3389/fmech.2022.1075795) — Implements redundant position-sensor disagreement monitoring (`> 20°` cuts motor power), directly mirroring our `AS5600` vs. `RS03` cross-check.
2. **Microchip `MCP6002` & Gainsil `GS6002-SR` Datasheets** — Confirm `1.8–6.0 V` Rail-to-Rail I/O, `1 MHz` GBWP, `1 pA` CMOS input bias, and `3.5 mV` max offset (versus `LM358`, which clips around `1.8 V` on a `3.3 V` supply).
3. **Nyquist–Shannon Sampling Theorem** — For `ADS1115` operating at `250 SPS` ($f_N = 125\text{ Hz}$), `f_c = 1 / (2π · 10 kΩ · 1 µF) = 15.9 Hz` provides **`-10.4 dB` attenuation at `50 Hz`** (Egypt mains hum) and **`-18 dB` at `125 Hz` Nyquist**, preventing aliasing into slow human grip frequencies (`< 5 Hz`).

---

## Axis 8 — `48 V / 15–20 A` SMPS Sizing & Clinical Upper-Limb Torque Benchmarks

| Rev 2.3 Decision | Implementation & Verified Numbers |
| :--- | :--- |
| **`48 V / 15–20 A` (`720–960 W`) Bus** | `2× RobStride RS03` (`12 Apk` rated / `43 Apk` peak phase current). Because the FOC inverter steps down voltage, **DC bus current reflects real mechanical power + copper loss**: typical clinical therapy draws **`~2.3–4.0 A` total** (`3.8×–6.5×` margin on `15 A` `S-720-48`!). `48 V` gives `2×` lower bus current (`4×` less $I^2R$ heat) than `24 V`. |

**Supporting References (Verified DOIs & Peer-Reviewed Rehab Robots):**
1. **MIT-Manus — Krebs, Hogan, Aisen & Volpe (1998)**, *"Robot-Aided Neurorehabilitation"*, *IEEE Trans. Rehabil. Eng.*, DOI: [`10.1109/86.662623`](https://doi.org/10.1109/86.662623) — Foundational 2-DOF planar horizontal upper-limb rehabilitation robot benchmark (zero XY gravity load, compliant back-drivable actuation, assist-as-needed therapy).
2. **H-Man — Campolo, Tommasino, Gamage, Klein, Hughes & Masia (2014)**, *"H-Man: A planar, H-shape cabled differential robotic manipulandum for experiments on human motor control"*, *J. Neurosci. Methods*, DOI: [`10.1016/j.jneumeth.2014.07.003`](https://doi.org/10.1016/j.jneumeth.2014.07.003) — Compact clinical/home 2D planar end-effector robot validating low-inertia, back-drivable interaction forces.
3. **Low-Cost 2-DOF Five-Bar Rehab Robot — Breton, Laliberté & Campeau-Lecours (2024)**, *"Development of a low-cost upper-body rehabilitation robot for home use"*, *J. Rehabil. Assist. Technol. Eng.*, DOI: [`10.1177/20556683241288226`](https://doi.org/10.1177/20556683241288226) — Directly comparable **2-DOF five-bar linkage** upper-body rehab robot using impedance control.
4. **Additional Upper-Limb Torque & Rehab Citations** (collected during torque-sizing study): `10.1109/TNSRE.2007.903899`, `10.1109/ICORR.2017.8009341`, `10.1109/LRA.2018.2809605`, `10.1080/17483107.2020.1785567`, `10.3390/robotics10040134`, `10.1310/6177-QDJJ-56DU-0NW0`.
5. **Cross-Check Against Lower-Limb / Torso Exoskeletons:** `$L_2$EXO-PE` (RWTH Aachen) used `36 A` (`1,728 W`) for **4 hip/knee motors lifting full human gait mass**; `Levio` (Univ. of Twente) used `30 A` fuses on a **`36–42 V` un-current-limited Li-ion battery** lifting an `80 kg` torso. Our horizontal 2-motor XY robot sits cleanly below both.

---

## Axis 9 — ESD & EMC Protection (`BAT54S` & `NUP2105L`)

| Rev 2.3 Decision | Implementation & Verified Numbers |
| :--- | :--- |
| **Patient-Side ESD (`GND_LOGIC`)** | `5× BAT54S` dual Schottky clamps on `SDA, SCL, RST, Grip, FS-1` (`~10 pF`, clamps `-0.3 V … +3.6 V`) + nylon standoffs & 3D-printed boxes around arm sensors. |
| **CAN Bus ESD/Surge (`GND_PWR`)** | **`onsemi NUP2105L`** (`SOT-23-3`, `±24 V` bidirectional, **`±30 kV` IEC 61000-4-2 ESD**, `350 W / 8 A` `8/20 µs` surge, **`≤ 30 pF`**). Strictly **rejects** direct `P6KE6.8CA` (`~3,500 pF` ruins `1 Mbps` CAN!). |

**Supporting References:**
1. **`onsemi NUP2105L / SZNUP2105L` Datasheet** — AEC-Q101 automotive dual-line CAN TVS; verified **`≤ 30 pF`** (`τ ≈ 1.8 ns` @ `60 Ω`), `±30 kV` air/contact (`IEC 61000-4-2` Level 4), `40 A` (`IEC 61000-4-4` EFT), `8 A` (`IEC 61000-4-5` surge), `ISO 7637-2/-3`.
2. **`IEC 61000-4-2`** (*Electrostatic Discharge Immunity Test*) & **`IEC 60601-1-2`** (*Medical Electrical Equipment — Electromagnetic Disturbances*) — Establish ESD contact/air discharge threat levels (`±8 kV` contact / `±15 kV` air baseline for medical devices; `NUP2105L` exceeds both at `±30 kV`).
3. **`ISO 11898-2`** (*High-Speed CAN Physical Layer*) — Limits total node/TVS capacitance to preserve `1 Mbps` bit edges (explaining why `3,500 pF` `P6KE6.8CA` is unusable).
4. **Semtech / TI High-Speed ESD Steering Notes** (`SRV05-4`, `SRDA05`, `RClamp`, `TPD2E001`) — Theoretical basis for low-capacitance rail-clamping diodes (`BAT54S` on `GND_LOGIC` lines).

---

## Axis 10 — Laptop USB-C, `PSU_5V`, `D_OR1`, Leakage Current & Egypt `2-Prong` Mains

| Rev 2.3 Decision | Implementation & Verified Numbers |
| :--- | :--- |
| **Single-Cord Isolated `5 V` Logic** | Zone A **`PSU_5V` (`5 V / 3 A` enclosed SMPS)** shares `J_IEC` with `PSU1` (zero `220 V` pins on Board 1!). Feeds `J_5VIN` → **`D_OR1 (1N5819)`** (blocks back-feed into laptop USB-C) → `SW_LOGIC` → `RUEF110` (`1.1 A / 30 V` PTC). |
| **Laptop Session Safety Rule** | **Operate laptop on battery (unplugged)** during patient sessions / defense demos → `0 µA` charger leakage & zero `50 Hz` common-mode noise. |

**Supporting References:**
1. **`IEC 60601-1` (`Type BF` Patient Leakage Limit)** — Caps **Normal Condition** patient leakage current at **`100 µA`** (`500 µA` Single Fault Condition) for Body-Floating (`BF`) applied parts.
2. **`IEC 62368-1` (Consumer Laptop Chargers & `Y-Capacitors`)** — Standard IT/laptop chargers are *not* medical-grade; internal EMI **Y-capacitors** create capacitive touch leakage (`~0.25–0.75 mA` max, producing the familiar "tingle" on metal laptop shells when used with a 2-prong adapter in Egypt!).
3. **Analog Devices `ADuM3160` USB Isolator Datasheet** — Documents the formal clinical-grade upgrade path (`2.5–4 kVrms` galvanic barrier, `~2.2 pF` barrier capacitance) for plugging a mains-powered non-medical PC into a `Type BF` patient system.
4. **`IEC 60364` / `IEC 61008` (`30 mA` `RCD / RCCB`)** — For temporary bench testing in Cairo rooms with **2-prong-only wall sockets** (no `PE` earth pin): **never** tie `PE` to Neutral (`N`) or water pipes; keep `PE` fully wired inside `ENC1` for true 3-prong lab outlets, and place a portable **`30 mA` RCD** upstream during non-patient 2-prong bench tests.

---

## Axis 11 — DC-Rated Ceramic HRC Fuses (`ETI 10×38 gG` vs. Glass Fuses)

| Rev 2.3 Decision | Implementation & Verified Numbers |
| :--- | :--- |
| **Zone A DIN Fuse Protection** | **`3× ETI EFD 10`** DIN holders (**PURCHASED**) with **`1× 16 A`** (`F1` trunk) and **`2× 10 A`** (`F2/F3` motor branches) **`ETI CH10×38 gG`** silica-sand ceramic HRC fuses (`500 V AC / 250 V DC`, `120 kA` AC breaking capacity). **Strictly rejects** hollow `250 V AC` glass fuses! |

**Supporting References:**
1. **`IEC 60269`** (*Low-Voltage Fuses — Class `gG` Full-Range Line/Cable Protection*) & **`UL 248`** — Defines breaking capacity and arc-quenching requirements; ceramic quartz-sand HRC fuses melt sand into insulating glass (*fulgurite*) to smother fault plasma.
2. **ETI `CH10×38 gG` & `EFD 10` Technical Datasheets** ([eti.si](https://www.eti.si)) — Confirm `10×38 mm` industrial HRC body, `120 kA` AC breaking capacity (`500 V AC`), and safe low-voltage DC derated capability on a `48 V` current-limited SMPS bus (whereas hollow glass fuses risk shattering or sustaining a DC plasma arc). *(Note: for future battery-backed or `> 100 V DC` designs, upgrade to `ETI CH gPV` / `CH BATTERY` dedicated DC links.)*

---

## Axis 12 — Shielding, Star Kelvin Ground, `I2C`/`CAN` & Stranded Flex Cable

| Rev 2.3 Decision | Implementation & Verified Numbers |
| :--- | :--- |
| **Noise & Flex Integrity** | `CAB_ARM` shield bonded at **`B1` ONLY** (single-ended); **`GND_SENSE`** Kelvin star isolated on `3B` & joined once at `C_BUS1-` on `3A`; `R17/R18 (100 Ω)` `I2C` series damping + `4.7 kΩ` pull-ups; `120 Ω` `CAN` termination (`JP1`); **multi-strand flexible cable** inside moving hollow arm (no solid-core CAT6!). |

**Supporting References:**
1. **Henry W. Ott, *Electromagnetic Compatibility Engineering*** (Wiley, 2009) — Canonical textbook establishing **single-point (star) grounding** for low-frequency analog/measurement returns (preventing common-impedance coupling) and **single-ended cable shield termination** at baseband frequencies to eliminate `50 Hz` ground loops.
2. **NXP `UM10204` (*I²C-bus Specification and User Manual*)** — Mandates the **`400 pF` max bus capacitance** limit for Fast-mode (`400 kHz`), justifying our arm-mounted `TCA9548A` mux (cutting 12 moving wires down to 5) and `~10 pF` `BAT54S` clamps.
3. **`ISO 11898-2` (`120 Ω` Differential Termination)** — Specifies twisted-pair characteristic impedance and termination to prevent reflections at `1 Mbps`.
4. **Industrial Robotics Flex-Cable Engineering** — Solid-core conductors (e.g., wall CAT6) work-harden and fracture under cyclic bending; multi-strand fine-copper cables are mandatory in moving joints.

---

## Axis 13 — Thermal Derating, Residual Voltage (`R_BLEED`), FMEA & Poka-Yoke

| Rev 2.3 Decision | Implementation & Verified Numbers |
| :--- | :--- |
| **Voltage/Temp Derating** | `C_BUS1/2`: **`100 V / 105 °C`** (`≥ 1.67×` @ `60 V` fault); `IRF540N`: **`100 V`** (vs. rejected `55 V` `IRFZ44N`); `XL7015`: **`80 V`** (vs. rejected `40–60 V` `LM2596`). |
| **Residual Energy Discharge** | `R_BLEED` (`10 kΩ / 2 W`) drains `4,400 µF` below `5 V` in `~100 s`, paired with hardwired **`LED_HV` (`48V LIVE`)** visible through clear lid window. |
| **Wire-Break Fail-Safe & Poka-Yoke** | Pull-downs on `GPIO14/7/18`, `Q_K1/K2`, and **`R_G2 (10 kΩ)` ON `Board 3A`** (forces `Q_CHOP` OFF if `3A↔3B` cable detaches); keyed mismatched connectors (`J6 10P ≠ J7 6P`, `J_3A_HV 2P ≠ J_3A_CTRL 3P`). |

**Supporting References:**
1. **Arrhenius Lifetime Law (Nichicon & Nippon Chemi-Con Technical Guides)** — $L_x = L_0 \cdot 2^{(T_0 - T_x)/10}$: every `10 °C` below rated max temperature **doubles** electrolytic capacitor life; choosing `105 °C` caps over `85 °C` gives **`~4×` thermal lifetime headroom** plus lower ESR.
2. **`IEC 60204-1`, Clause 6.2.4 (Residual Voltage)** — Requires live parts `> 60 V` to discharge within `5 s` — *or*, when slower discharge is required for functional/thermal reasons (our `48 V` bus stays below `60 V` normal), **permanent warning labeling & visual indication** (`LED_HV` `48V LIVE`!).
3. **`IEC 60812` (*Failure Modes and Effects Analysis — FMEA*)** — Grounds our wire-break fail-safe defaults, `KSD9700 130 °C NC` thermal cutoff (failed-shorted `Q_CHOP`), and **Poka-Yoke** mismatched connector strategy.

---

## Axis 14 — Dual-Tier Control Architecture (`Laptop + ESP32-S3`) & Watchdog

| Rev 2.3 Decision | Implementation & Verified Numbers |
| :--- | :--- |
| **UI / Real-Time Separation** | Windows Laptop (gamified UI, logging, friendly audio) ↔ USB heartbeat **`< 100 ms`** → **`ESP32-S3`** (`500 Hz` deterministic safety & torque loop, `1 Mbps CAN`) → `2× RS03`. Watchdog loss → instant `0 N·m` + `BZ1` safety chirp + `FAULT` LED. |

**Supporting References:**
1. **BLUE SABINO (Univ. of Idaho, 2024)**, DOI: [`10.3390/machines12090617`](https://doi.org/10.3390/machines12090617) — Separates non-RT **Host Computer** from deterministic **Real-Time Target PC** (`Speedgoat`).
2. **HandyBot (ETH Zurich, 2023)**, DOI: [`10.3389/fmech.2022.1075795`](https://doi.org/10.3389/fmech.2022.1075795) — Separates laptop therapy UI from `1 kHz` `NI myRIO-1900` real-time controller.
3. **ARM-01 (*HardwareX*, 2026)**, DOI: [`10.1016/j.ohx.2026.e00856`](https://doi.org/10.1016/j.ohx.2026.e00856) & **Levio (Univ. of Twente, 2026)**, `arXiv:2611.22767v1` — Deterministic embedded motor loop with timeout zero-torque fault fallback.
