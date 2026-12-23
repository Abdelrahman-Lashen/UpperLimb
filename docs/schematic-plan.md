# Upper-Limb Rehabilitation Robot — Master Schematic Plan, Pin-by-Pin Netlists & DFM Specification (Rev 2.3)

> **Purpose:** Complete, review-ready electrical schematic blueprint and pin-by-pin netlist for the **Rev 2.3 (Locked)** electrical architecture of the **2D (XY-Plane) Gamified Upper-Limb Rehabilitation Robot**. Review and sign off on this document before CAD capture in **EasyEDA Pro**.
>
> **Project Structure (Locked):** **4 Separate EasyEDA Pro PCB Projects / Boards** (`01_Board1_Control_Logic`, `02_Board2_Isolation_CAN`, **`03A_Board3A_Power_Busbar`**, **`03B_Board3B_Control_Chopper`**) + **1 System & Off-Board Reference Sheet** (`00_System_Wiring_and_Arm`, paired with a clean 2D interactive wiring visualization). Board 3 is split into **`3A` (High-Current Power Busbar & Chopper Power Stage)** and **`3B` (Low-Current `12 V` Control & Chopper Brain)** for effortless Metanoia Non-PTH routing, thermal isolation of `TL431/LM393`, and standalone bench bring-up.
>
> **Manufacturing Compatibility (Locked — Egypt Local Fab + China PTH):** Engineered to succeed on **China 2-Layer PTH (`Nouri` / JLCPCB)** *and* includes strict **Local Non-PTH / 1-Layer Safeguards** (for `Metanoia` solder-filled vias or local 1-layer DIY etching/CNC on Boards 2 & 3).

---

## 1. Locked Pre-Schematic Decisions & Small Delta Tracker

All schematic-level interface ambiguities were resolved before CAD capture:

| # | Decision Item | Locked Resolution | Sync Impact on Rev 2.3 BOM / Docs *(Applied After Plan Sign-Off)* |
| :-: | :--- | :--- | :--- |
| **1** | **PCB Fabrication Path** | **Factory 2-Layer PTH (`Nouri` / JLCPCB)** recommended for all 3 boards (ideal for Board 1 `SOP-8`/`SOT-23` and Board 2 `SOT-23-3` `NUP2105L`). **Board 3 is 100% THT** and **Board 2 is THT + 1× `SOT-23-3` (`D_TVS`)**; both obey **Local Non-PTH / 1-Layer Safeguards** (Bottom-only entry on shrouded/socketed THT pins) so local prototyping remains safe if needed. | Documented in Section 7 (DFM & Via Rules). |
| **2** | **EasyEDA Organization** | **4 Separate EasyEDA Pro Projects** (`01_Board1`, `02_Board2`, **`03A_Board3A_Power_Busbar`**, **`03B_Board3B_Control_Chopper`**) + **`00_System_Wiring`** reference sheet. Prevents cross-project ground shorts, separates high-current busbar from low-level control, and enables parallel work. | Locked `schematics/` split (12/17). |
| **3** | **Board 1 Panel LEDs (`J_PANEL`)** | **Upgraded to `1× 8-Pin JST-XH` (`B8B-XH-A` + `30 cm` 8-pin cable)** — verified in stock at **RAM, Makers, & Micro Ohm**. Carries ALL 6 front-panel `GND_LOGIC` LEDs (White `LOGIC 5V` + 5 ESP32 state LEDs + `2× GND_LOGIC`) in one click-in plug! | Update BOM #29 (`6P → 8P JST-XH`), `Indicators_and_State_Machine_Plan.md`, `AGENTS.md`, `rehab_robot_studio.html`. |
| **4** | **`SW_LOGIC` Switch Wiring** | Wired **inline on the harness** between `PSU_5V (+V)` and Board 1 `J_5VIN` Pin 1. Zero extra PCB header; flipping `SW_LOGIC` OFF completely de-energizes `J_5VIN`. | Matches existing BOM (zero delta). |
| **5** | **Board 2 CAN Exit (`J_CAN1/2`)** | **`2× 3-Pin 5.0 mm` Green PCB Screw Terminals (`KF301-3P` / `KF128-5.0-3P`)** — verified in stock at **RAM, Makers, & Micro Ohm** (`~4–5 EGP` each). `RS03` `GH1.25` pigtails screw straight in (`CANH, CANL, GND_PWR`) with zero fragile SMD `1.25 mm` PCB soldering and instant wire-swap flexibility. | Add `2× KF301-3P` (`~10 EGP`) to Board 2 BOM (keep `GH1.25` pigtails for the motor ends). |
| **6** | **Board 3 Terminals & `F2/F3` Fuses** | Map `T1–T4` (`4× 2P` `HB9500SS` `30 A` = 8 poles) to `48 V` busbar edge; add **`J_K1_COIL` (`KF301-2P`)** & **`J_DUMP` (`KF301-2P`)** on Board 3; mount **`F2/F3` (`7.5–10 A` gPV) off-board** in `10×38` inline/DIN solar fuse holders beside `F1`. | Add `J_K1_COIL` & `J_DUMP` (`2× KF301-2P`, covered by BOM spares or `+6 EGP`); clarify `F2/F3` off-board DIN/inline mounting. |
| **7** | **TL431 Stability Audit Catch (`C_REF`)** | **Datasheet Catch:** A low-ESR `100 nF` MLCC directly across `TL431` at `2.0 mA` sits inside TI `TL431`'s oscillation region (`10 nF–2 µF`). **Fix:** Place `C_REF` footprint on Board 3 marked **`DNP` (Do Not Populate)** by default *(or populate with `22 Ω` series damping resistor if filtering is ever desired — `V_REF` already feeds only `25 nA` `LM393` inputs)*. | Zero cost; eliminates potential `~100 kHz` chopper threshold jitter! |

---

## 2. Non-Negotiable Global Net Naming & Isolation Rules

> [!CAUTION]
> **BAN GENERIC `GND`, `VCC`, AND `+5V` SYMBOLS IN EASYEDA PRO!**
> Dropping EasyEDA's default `GND` symbol on both sides of Board 2 silently shorts `GND_LOGIC` to `GND_PWR` across the isolation barrier. Every single power/ground symbol across all 3 projects MUST use the exact domain-prefixed net names below.

| Domain | Allowed Power & Reference Net Names | Voltage / Role | Where Permitted | Mandatory DMM Check |
| :--- | :--- | :--- | :--- | :--- |
| **Domain 1 (Safe Patient & Laptop Island)** | `GND_LOGIC`<br>`+5V_IN_RAW`, `+5V_OR`, `+5V_LOGIC`<br>`+3.3V_LOGIC` | `0 V` Safe Ref<br>`5.0 V → ~4.80 V`<br>`3.30 V` (from `U1` LDO) | Board 1 (all), Board 2 **Left of `4–6 mm` slot ONLY**, Hollow Arm, Foot Pedal, Panel LEDs | `GND_LOGIC ↔ GND_PWR = OL`<br>`GND_LOGIC ↔ PE = OL` |
| **Domain 2 (Floating `48 V` Power Island)** | `GND_PWR`<br>`+48V_PSU`, `+48V_RAW`, `+48V_PRE_K1`, `+48V_BUS`<br>`+12V_AUX`, `+12V_ESTOP_SAFE`<br>`+5V_PWR_BUS` | `0 V` Floating `48 V COM`<br>`48.0–56.1 V DC`<br>`12.0 V DC`<br>`5.0 V DC` (`LM7805`) | Board 2 **Right of `4–6 mm` slot ONLY**, Board 3 (all), `PSU1` DC out, `K1`, `R_DUMP`, `2× RS03` | `GND_PWR ↔ PE = OL` |
| **Domain 3 (Protective Earth)** | `PE` | Mains Earth (`⏚`) | Sheet 0 (`J_IEC ⏚`, `PSU1 ⏚`, `PSU_5V ⏚`, Vertical Al Extrusion Backbone) — **NEVER on Boards 1–3!** | `IEC ⏚ ↔ SMPS ⏚ ↔ Mast < 1.0 Ω` |

### System-Level Inter-Board Signal Flow

```mermaid
flowchart LR
  subgraph S0["Sheet 0 · Off-Board Enclosure & Arm"]
    PSU5["PSU_5V (5V/3A) → SW_LOGIC"]
    ARM["Hollow Arm: TCA9548A + 3× AS5600 + Velostat"]
    PEDAL["OUMIK FS-1 Foot Pedal"]
    PANEL["6× 5mm Panel LEDs (8-Pin)"]
    PSU48["PSU1 (48V/15-20A) → F1 (ETI 16A)"]
    K1["XMC 18A (3P Series, 220VAC) + MOV_K1<br/>Switched via K1_PILOT (MY4N-J 12VDC)"]
    RDUMP["R_DUMP (15Ω/100W) + KSD9700 130°C"]
    ESTOP["NC Mushroom SW_ESTOP"]
    MOT["F2/F3 (2× ETI 10A) → 2× RS03 Motors"]
  end

  subgraph B1["Project 01 · Board 1 (GND_LOGIC)"]
    B1_CORE["ESP32-S3 + D_OR1 + RUEF110<br/>GS6002-SR + 15.9Hz LPF + ADS1115<br/>5× BAT54S + BZ1"]
  end

  subgraph B2["Project 02 · Board 2 (4–6 mm Slot)"]
    B2_L["Left (GND_LOGIC)<br/>J6_IN + 6N137 + PC817C"]
    B2_R["Right (GND_PWR)<br/>LM7805 + MCP2551 + NUP2105L + J_CAN1/2"]
    B2_L -. "5 kVrms Optical Barrier" .- B2_R
  end

  subgraph B3A["Project 03A · Board 3A · Power Busbar & Dump (129.49×70.51 mm · GND_PWR)"]
    B3A_CORE["5.0 mm + 12 AWG Busbar: T1–T4, D_BLK, C_BUS1/2, R_BLEED, LED_HV<br/>Precharge: R_PRE + J_K2_SW · Chopper Power: Q_CHOP + R_G1/R_G2 + D_FW + J_DUMP"]
  end

  subgraph B3B["Project 03B · Board 3B · Control & Chopper Brain (118.89×56.00 mm · GND_PWR)"]
    B3B_CORE["0.5–1.5 mm Traces ONLY: XL7015 (Pre-Diode) + C_48IN + C_AUX1/2<br/>J_ESTOP, Q_K1 (TIP122), Q_K2 (BD139), J_K1/K2_COIL<br/>Kelvin Sense (TP_VSENSE) → TL431 (C_REF DNP) → Dual LM393P → BD139/140"]
  end

  PSU5 -->|"J_5VIN (2P)"| B1_CORE
  ARM <-->|"J1_ARM (5P) + J4 (2P)"| B1_CORE
  PEDAL -->|"J5 (2P)"| B1_CORE
  B1_CORE -->|"J_PANEL (8P)"| PANEL
  B1_CORE <==>|"J6 (10P JST-XH · GND_LOGIC)"| B2_L
  B2_R <==>|"J7 (6P JST-XH · GND_PWR)"| B3B_CORE
  B2_R <-->|"J_CAN1/2 (KF301-3P → GH1.25)"| MOT
  B3A_CORE <==>|"J_3A_HV (KF301-2P: +48V_RAW, +48V_BUS_SENSE)<br/>J_3A_CTRL (KF301-3P: TOTEM_OUT, GND_PWR, GND_SENSE)"| B3B_CORE
  PSU48 -->|"T1 (HB9500SS)"| B3A_CORE
  B3A_CORE <-->|"T2 + J_K2_SW"| K1
  B3B_CORE <-->|"J_K1_COIL + J_K2_COIL"| K1
  B3B_CORE <-->|"J_ESTOP (KF301-2P)"| ESTOP
  B3A_CORE <-->|"J_DUMP (KF301-2P)"| RDUMP
  B3A_CORE -->|"T3 & T4 (HB9500SS)"| MOT
```

---

## 3. Project `01_Board1_Control_Logic` — Complete Pin-by-Pin Netlist

**Domain:** `GND_LOGIC` (`+5V_LOGIC`, `+3.3V_LOGIC`) · **Owner:** Engineer A · **Target Fab:** 2-Layer PTH (`Nouri` / JLCPCB) recommended (`U4` `SOP-8` & `D1–D5` `SOT-23`).

### 3.1 Modular Schematic Blocks (Layout on EasyEDA Sheet 1)
1. **Block 1A (Top-Left):** Isolated `5 V` Power Entry (`J_5VIN`, `D_OR1`, `F_5V`, `C_BULK5`, `C1`, `C5`, `TP1–TP3`).
2. **Block 1B (Center):** `ESP32-S3 DevKitC-1` (`U1` in `2×22` headers `H_U1A/B`) with named net labels on all 22 used GPIOs + explicit `NC` flags on strapping/PSRAM/RGB pins.
3. **Block 1C (Top-Right):** Hollow Arm `I2C0` Interface (`J1_ARM`, `D1–D3` `BAT54S`, `R17/R18` `100 Ω`, `R1/R2` `4.7 kΩ`).
4. **Block 1D (Middle-Right):** Velostat Grip Analog Front-End (`J4`, `D4` `BAT54S`, `R3` `10 kΩ`, `U4` `GS6002-SR` w/ unused Ch B tied, `C4`, `R4` `10 kΩ` + `C6` `1 µF` `15.9 Hz` LPF, `U3` `ADS1115`, `C3`, `R14/R15` `4.7 kΩ`).
5. **Block 1E (Bottom-Left):** Therapist Foot Pedal (`J5`, `D5` `BAT54S`, `R7` `10 kΩ`, `C_DEAD` `100 nF`) & Safety Buzzer (`R_BZ_PD` `10 kΩ`, `R16` `1 kΩ`, `Q1` `2N2222A`, `D6` `1N4148`, `BZ1`).
6. **Block 1F (Bottom-Right):** `J_PANEL` (`8-Pin JST-XH`, `R_PWR`, `R_L1`, `R_L2`, `R6`, `R_L4`, `R_L5`) & `J6` (`10-Pin JST-XH` to Board 2, `R5`, `R19`, `TP4–TP6`).

### 3.2 Board 1 Complete Component & Pin-by-Pin Netlist

| RefDes | Part / Value | Package / Footprint | Pin-by-Pin Net Connections | Critical Verification Notes |
| :--- | :--- | :--- | :--- | :--- |
| **`J_5VIN`** | `KF301-2P` (`5.08 mm`) | THT 2-Pin | `P1: +5V_IN_RAW` · `P2: GND_LOGIC` | Fed from `PSU_5V` via inline `SW_LOGIC` on harness. |
| **`D_OR1`** | `1N5819` (`40 V / 1 A` Schottky) | `DO-41` Axial THT | `A: +5V_IN_RAW` · `K (Band): +5V_OR` | Blocks USB-C ↔ `PSU_5V` back-feed; reject SMD `SOD-523`. |
| **`F_5V`** | `RUEF110` (`1.1 A / 30 V` PTC) | Radial THT (`5.1 mm` pitch) | `P1: +5V_OR` · `P2: +5V_LOGIC` | Resettable polyfuse; rail sits at `~4.80 V` under load. |
| **`C_BULK5`** | `100 µF / 25 V` `105 °C` Elec | Radial THT (`Ø 6.3 mm`, `2.5 mm` pitch) | `+: +5V_LOGIC` · `-: GND_LOGIC` | Bulk reservoir on `+5V_LOGIC`. |
| **`C1`** | `10 µF / 25 V` `105 °C` Elec | Radial THT (`Ø 5 mm`, `2.0 mm` pitch) | `+: +3.3V_LOGIC` · `-: GND_LOGIC` | Next to `U1` `3V3` pin; absorbs positive `BAT54S` ESD spikes (`+0.12 V` max). |
| **`C5`** | `100 nF / 50 V` X7R (`104`) | Radial THT (`5.08 mm` pitch) | `P1: +3.3V_LOGIC` · `P2: GND_LOGIC` | `< 3 mm` from `U1` `3V3` pin. |
| **`U1`** (`H_U1A/B`) | `ESP32-S3-DevKitC-1` (`N16R8`) | `2× 1×22` `2.54 mm` Female Headers | **`5V`:** `+5V_LOGIC` · **`3V3` (×2):** `+3.3V_LOGIC` · **`GND` (×3):** `GND_LOGIC`<br>**`IO4`:** `CAN_TX` · **`IO5`:** `CAN_RX` · **`IO6`:** `SW_DEAD_IN`<br>**`IO7`:** `EN_K2` · **`IO8`:** `I2C0_SDA` · **`IO9`:** `I2C0_SCL` · **`IO10`:** `TCA_RST`<br>**`IO11`:** `I2C1_SDA` · **`IO12`:** `I2C1_SCL` · **`IO13`:** `ADS_RDY`<br>**`IO14`:** `EN_K1` · **`IO15`:** `ESTOP_IN` · **`IO16`:** `CHOP_IN`<br>**`IO17`:** `LED_ARM_DRV` · **`IO18`:** `BZ_DRV`<br>**`IO39`:** `LED_COM_DRV` · **`IO40`:** `LED_RDY_DRV` · **`IO41`:** `LED_CHP_DRV` · **`IO42`:** `LED_FLT_DRV`<br>**All others (`EN, IO0, 1, 2, 3, 19, 20, 21, 35–38, 43–48`):** `NC` (Unconnected) | **CALIPER CHECK BEFORE PCB:** Measure exact row-to-row pitch (`22.86 mm` vs `25.4 mm`) & verify silkscreen on Future Electronics `N16R8` unit! Never solder dev board directly. |
| **`J1_ARM`** | `KF301-5P` (`2P + 3P` interlocked) | THT 5-Pin (`5.08 mm`) | `P1: +3.3V_LOGIC` · `P2: GND_LOGIC` (+ Cable Shield!) · `P3: ARM_SDA_EXT` · `P4: ARM_SCL_EXT` · `P5: ARM_RST_EXT` | Single-end shield termination on `P2` ONLY (float shield at arm end). |
| **`D1, D2, D3`** | `3× BAT54S` Dual Schottky ESD | `SOT-23-3` SMD *(THT alt: `2× BAT43`)* | **Pinout:** `P1 (A1): GND_LOGIC` · `P2 (K2): +3.3V_LOGIC`<br>`D1 P3: ARM_SDA_EXT` · `D2 P3: ARM_SCL_EXT` · `D3 P3: ARM_RST_EXT` | Place **immediately beside `J1_ARM`**, BEFORE `R17/R18`! |
| **`R17, R18`** | `2× 100 Ω` `1/4 W 1%` | Axial THT (`7.62 mm`) | `R17: ARM_SDA_EXT ↔ I2C0_SDA`<br>`R18: ARM_SCL_EXT ↔ I2C0_SCL` | Series I²C damping + secondary ESD current limiting. |
| **`R1, R2`** | `2× 4.7 kΩ` `1/4 W 1%` | Axial THT (`7.62 mm`) | `R1: I2C0_SDA ↔ +3.3V_LOGIC`<br>`R2: I2C0_SCL ↔ +3.3V_LOGIC` | Main `I2C0` bus pull-ups (`2.2 kΩ` spares if bus capacitance is high). |
| **`J4`** | `B2B-XH-A` (`2-Pin JST-XH`) | THT 2-Pin (`2.5 mm`) | `P1: +3.3V_LOGIC` · `P2: GRIP_RAW` | Velostat handle grip sandwich connector. |
| **`D4`** | `BAT54S` Dual Schottky ESD | `SOT-23-3` SMD | `P1: GND_LOGIC` · `P2: +3.3V_LOGIC` · `P3: GRIP_RAW` | Place right beside `J4`. |
| **`R3`** | `10 kΩ` `1/4 W 1%` | Axial THT (`7.62 mm`) | `P1: GRIP_RAW` · `P2: GND_LOGIC` | Bottom leg of Velostat divider *(tip: fit 2-pin socket pins for easy bench tuning!)*. |
| **`U4`** | `GS6002-SR` Dual R2R Op-Amp | `SOP-8` SMD *(or `DIP-8` w/ adapter)* | `P1 (OUTA): GRIP_BUF` · `P2 (INA-): GRIP_BUF` · `P3 (INA+): GRIP_RAW` · `P4 (VSS): GND_LOGIC`<br>`P5 (INB+): GND_LOGIC` · `P6 (INB-): U4_CHB_OUT` · `P7 (OUTB): U4_CHB_OUT` · `P8 (VDD): +3.3V_LOGIC` | **Unused Ch B MUST be tied (`P5→GND_L, P6→P7`)!** Reject `LM358`. |
| **`C4`** | `100 nF / 50 V` X7R (`104`) | Radial THT (`5.08 mm`) | `P1: +3.3V_LOGIC` · `P2: GND_LOGIC` | `< 3 mm` from `U4` `P8–P4`. |
| **`R4`** | `10 kΩ` `1/4 W 1%` | Axial THT (`7.62 mm`) | `P1: GRIP_BUF` · `P2: GRIP_FILT` | Forms `15.9 Hz` anti-aliasing LPF with `C6`. |
| **`C6`** | `1 µF / 50 V` Film or X7R (`105`) | Radial THT (`5.08 mm`) | `P1: GRIP_FILT` · `P2: GND_LOGIC` | `-10.4 dB` @ `50 Hz`, `-18 dB` @ `125 Hz` Nyquist (`250 SPS`). |
| **`U3`** | `ADS1115` 16-Bit ADC Module | `1×10` `2.54 mm` Female Header | `P1 (VDD): +3.3V_LOGIC` · `P2 (GND): GND_LOGIC` · `P3 (SCL): I2C1_SCL` · `P4 (SDA): I2C1_SDA`<br>`P5 (ADDR): GND_LOGIC` (`0x48`) · `P6 (ALRT): ADS_RDY`<br>`P7 (A0): GRIP_FILT` · `P8 (A1): GND_LOGIC` · `P9 (A2): GND_LOGIC` · `P10 (A3): GND_LOGIC` | **CALIPER/PIN CHECK:** Confirm pin order on Flux/Ampere module before soldering! Ground unused `A1–A3`. |
| **`C3`** | `100 nF / 50 V` X7R (`104`) | Radial THT (`5.08 mm`) | `P1: +3.3V_LOGIC` · `P2: GND_LOGIC` | `< 3 mm` from `U3` `VDD–GND`. |
| **`R14, R15`** | `2× 4.7 kΩ` `1/4 W 1%` | Axial THT (`7.62 mm`) | `R14: I2C1_SDA ↔ +3.3V_LOGIC`<br>`R15: I2C1_SCL ↔ +3.3V_LOGIC` | `I2C1` pull-ups (with `ADS1115` onboard `10 kΩ` → `3.2 kΩ` parallel — OK). |
| **`J5`** | `B2B-XH-A` (`2-Pin JST-XH`) | THT 2-Pin (`2.5 mm`) | `P1: SW_DEAD_IN` · `P2: GND_LOGIC` | Therapist Foot Pedal (`OUMIK FS-1`: `NO→P1`, `COM→P2`). |
| **`D5`** | `BAT54S` Dual Schottky ESD | `SOT-23-3` SMD | `P1: GND_LOGIC` · `P2: +3.3V_LOGIC` · `P3: SW_DEAD_IN` | Place right beside `J5`. |
| **`R7`** | `10 kΩ` `1/4 W 1%` | Axial THT (`7.62 mm`) | `P1: SW_DEAD_IN` · `P2: +3.3V_LOGIC` | Active-LOW fail-safe pull-up (`HIGH` = pedal lifted/unplugged → `0 Nm`!). |
| **`C_DEAD`** | `100 nF / 50 V` X7R (`104`) | Radial THT (`5.08 mm`) | `P1: SW_DEAD_IN` · `P2: GND_LOGIC` | `1 ms` EMI filter across `~2 m` floor pedal cable (+ `20–30 ms` FW debounce). |
| **`R_BZ_PD`** | `10 kΩ` `1/4 W 1%` | Axial THT (`7.62 mm`) | `P1: BZ_DRV` · `P2: GND_LOGIC` | Boot/reset pull-down preventing flash chirps on `GPIO18`. |
| **`R16`** | `1 kΩ` `1/4 W 1%` | Axial THT (`7.62 mm`) | `P1: BZ_DRV` · `P2: Q1_BASE` | Base limiter (`~2.6 mA` base current into `2N2222A`). |
| **`Q1`** | `2N2222A` NPN BJT (`40 V / 600 mA`) | `TO-92` THT | `E: GND_LOGIC` · `B: Q1_BASE` · `C: BZ_LOW` | **VERIFY PINOUT ON PART:** `2N2222A` (`1:E, 2:B, 3:C`) vs `P2N2222A` (`1:C, 2:B, 3:E`)! |
| **`D6`** | `1N4148` Fast Diode | `DO-35` Axial THT | `A: BZ_LOW` · `K (Band): +5V_LOGIC` | Inductive kick clamp across `BZ1`. |
| **`BZ1`** | `5 V` Active Piezo Buzzer | THT `Ø 12 mm` (`7.62 mm` pitch) | `+: +5V_LOGIC` · `-: BZ_LOW` | Safety-backup alarm only (verify `+` leg polarity). |
| **`R_PWR`** | `1 kΩ` `1/4 W 1%` | Axial THT (`7.62 mm`) | `P1: +5V_LOGIC` · `P2: PNL_PWR_5V` | Hardwired White `LOGIC 5V` LED limiter (`~2.0 mA`). |
| **`R_L1`** | `100 Ω` `1/4 W 1%` | Axial THT (`7.62 mm`) | `P1: LED_COM_DRV` (`IO39`) · `P2: PNL_COMMS` | Blue `COMMS` LED (`V_f ≈ 2.9 V` → `~4 mA`). |
| **`R_L2, R6, R_L4, R_L5`** | `4× 330 Ω` `1/4 W 1%` | Axial THT (`7.62 mm`) | `R_L2: LED_RDY_DRV → PNL_READY` · `R6: LED_ARM_DRV → PNL_ARMED`<br>`R_L4: LED_CHP_DRV → PNL_CHOP` · `R_L5: LED_FLT_DRV → PNL_FAULT` | All current-limiting resistors stay ON Board 1 so pinched panel cables cannot fry ESP32 GPIOs! |
| **`J_PANEL`** | **`B8B-XH-A` (`8-Pin JST-XH` — Rev 2.3 Upgrade)** | THT 8-Pin (`2.5 mm`) | `P1: PNL_PWR_5V` (Wht) · `P2: PNL_COMMS` (Blu) · `P3: PNL_READY` (Yel) · `P4: PNL_ARMED` (Grn)<br>`P5: PNL_CHOP` (Org) · `P6: PNL_FAULT` (Red) · `P7: GND_LOGIC` · `P8: GND_LOGIC` | Single plug drives all 6 front-panel `5 mm` bezel LEDs (`LED_PWR`, `LED_PNL`, `LED1`). |
| **`R5, R19`** | `2× 10 kΩ` `1/4 W 1%` | Axial THT (`7.62 mm`) | `R5: EN_K1 ↔ GND_LOGIC`<br>`R19: EN_K2 ↔ GND_LOGIC` | Hardware boot/reset pull-downs guaranteeing `K1` & `K2` stay OFF until firmware actively arms. |
| **`J6`** | `B10B-XH-A` (`10-Pin JST-XH`) | THT 10-Pin (`2.5 mm`) | `P1: +5V_LOGIC` · `P2: +3.3V_LOGIC` · `P3: GND_LOGIC` · `P4: CAN_TX` · `P5: CAN_RX`<br>`P6: EN_K1` · `P7: EN_K2` · `P8: ESTOP_IN` · `P9: CHOP_IN` · `P10: GND_LOGIC` | **LOCKED 1-for-1 with Board 2 `J6_IN`!** `P1 (+5V_LOGIC)` is MANDATORY for `6N137` RX Pin 8. |
| **`TP1–TP6`** | `6× 2.54 mm` Male Test Posts | THT `1×1` (`2.54 mm`) | `TP1: +5V_LOGIC` · `TP2: +3.3V_LOGIC` · `TP3: GND_LOGIC` · `TP4: GRIP_FILT` · `TP5: CAN_TX` · `TP6: EN_K1` | Accessible bench probe posts with silkscreen labels. |
| **`H1–H4`** | `4×` M3 Mounting Holes | `Ø 3.2 mm` NPTH (`6.5 mm` keepout) | Mechanical — **UNCONNECTED** | Mount with **M3×12 mm Nylon Standoffs ONLY**. |

---

## 4. Project `02_Board2_Isolation_CAN` — Complete Pin-by-Pin Netlist

**Domains:** Left = `GND_LOGIC`, Right = `GND_PWR`, split by **`4–6 mm` No-Copper Creepage Slot** (Top + Bottom + optional milled routing slot) · **Owner:** Engineer A · **THT + 1× `SOT-23-3` (`D_TVS = NUP2105L`) — China 2-Layer PTH Recommended (Local 1-Layer Compatible w/ Bottom `SOT-23` Pads)**.

### 4.1 Modular Schematic Blocks (Layout on EasyEDA Sheet 2)
Draw a bold dashed vertical isolation line down the exact center of the schematic sheet labeled **`4–6 mm GALVANIC ISOLATION BARRIER (5 kVrms)`**:
- **Left Column (`GND_LOGIC`):** `J6_IN`, `R_6N1`, `R_6N4`, `C_B2`, `R_B1`, `R_B7`, `R_B4`, `R_B5`.
- **Center Straddling Barrier (`IC_SKT` — `3× DIP-8` + `4× DIP-4` IC Sockets):** `U_B1A (6N137 TX)`, `U_B1B (6N137 RX, rotated 180°)`, `U_B2 (PC817 #1 K1)`, `U_B7 (PC817 #4 K2)`, `U_B3 (PC817 #2 E-Stop, rotated 180°)`, `U_B4 (PC817 #3 Chopper, rotated 180°)`.
- **Right Column (`GND_PWR`):** `J7`, `U_B6 (LM7805)` + `C_B5/C_B6/C_B4`, `R_6N2`, `R_6N3`, `C_B1`, `R_B2`, `R_B3`, `U_B5 (MCP2551)` + `C_B3`, **`D_TVS (NUP2105L SOT-23-3)`**, `JP1 + R_B6 (120 Ω)`, `J_SNF`, `J_CAN1`, `J_CAN2`.

### 4.2 Board 2 Complete Component & Pin-by-Pin Netlist

| RefDes | Part / Value | Package / Footprint | Pin-by-Pin Net Connections | Critical Verification Notes |
| :--- | :--- | :--- | :--- | :--- |
| **`J6_IN`** | `B10B-XH-A` (`10-Pin JST-XH`) | THT 10-Pin (`2.5 mm`) | `P1: +5V_LOGIC` · `P2: +3.3V_LOGIC` · `P3: GND_LOGIC` · `P4: CAN_TX` · `P5: CAN_RX`<br>`P6: EN_K1` · `P7: EN_K2` · `P8: ESTOP_IN` · `P9: CHOP_IN` · `P10: GND_LOGIC` | Safe Left Side (`GND_LOGIC`). Matches Board 1 `J6` 1-for-1. |
| **`U_B1A`** | `6N137` (`10 Mbps` Opto — **CAN TX**) | `DIP-8` in Socket *(Straddles Slot!)* | **Left (`GND_LOGIC`):** `P1: NC` · `P2 (A): B2_TX_LED_A` · `P3 (K): CAN_TX` · `P4: NC`<br>**Right (`GND_PWR`):** `P5 (GND): GND_PWR` · `P6 (VO): ISO_CAN_TX` · `P7 (VE): +5V_PWR_BUS` · `P8 (VCC): +5V_PWR_BUS` | Cathode-driven = **non-inverting** CAN! Tie `P7` to `P8`. Verify DIP-8 (reject SMD). |
| **`R_6N1`** | `220 Ω` `1/4 W 1%` | Axial THT (`7.62 mm`) | `P1: +3.3V_LOGIC` · `P2: B2_TX_LED_A` | TX LED current `≈ 8.6 mA` (`3.3 V` side). |
| **`R_6N3`** | `470 Ω` `1/4 W 1%` | Axial THT (`7.62 mm`) | `P1: +5V_PWR_BUS` · `P2: ISO_CAN_TX` | Fast open-collector pull-up (`t_r ≈ 26 ns` for `1 Mbps` CAN!). |
| **`C_B1`** | `100 nF / 50 V` X7R (`104`) | Radial THT (`5.08 mm`) | `P1: +5V_PWR_BUS` · `P2: GND_PWR` | **`< 3 mm`** across `U_B1A` `P8–P5` (Right side!). |
| **`U_B1B`** | `6N137` (`10 Mbps` Opto — **CAN RX**) | `DIP-8` in Socket *(Rotated 180°, Straddles Slot!)* | **Right (`GND_PWR`):** `P1: NC` · `P2 (A): B2_RX_LED_A` · `P3 (K): ISO_CAN_RX` · `P4: NC`<br>**Left (`GND_LOGIC`):** `P5 (GND): GND_LOGIC` · `P6 (VO): CAN_RX` · **`P7 (VE): +5V_LOGIC`** · **`P8 (VCC): +5V_LOGIC`** | **CRITICAL REV 2.3 RULE:** `P8` & `P7` MUST connect to **`+5V_LOGIC`** (`J6_IN P1`), while `P6` pulls up to **`+3.3V_LOGIC`**! |
| **`R_6N2`** | `330 Ω` `1/4 W 1%` | Axial THT (`7.62 mm`) | `P1: +5V_PWR_BUS` · `P2: B2_RX_LED_A` | RX LED current `≈ 10.9 mA` (`5 V` side). |
| **`R_6N4`** | `470 Ω` `1/4 W 1%` | Axial THT (`7.62 mm`) | `P1: +3.3V_LOGIC` · `P2: CAN_RX` | Fast open-collector pull-up to `3.3 V` (safe for `GPIO5`, `t_r ≈ 26 ns`). |
| **`C_B2`** | `100 nF / 50 V` X7R (`104`) | Radial THT (`5.08 mm`) | `P1: +5V_LOGIC` · `P2: GND_LOGIC` | **`< 3 mm`** across `U_B1B` `P8–P5` (Left side!). |
| **`U_B2`** | `PC817C` (**Opto #1 — `EN_K1`**) | `DIP-4` in Socket *(Straddles Slot!)* | **Left:** `P1 (A): B2_K1_A` · `P2 (K): GND_LOGIC`<br>**Right:** `P4 (C): +12V_AUX` · `P3 (E): ISO_EN_K1` | High-CTR (`200–400%`) emitter-follower driving Board 3 `Q_K1`. |
| **`R_B1`** | `220 Ω` `1/4 W 1%` | Axial THT (`7.62 mm`) | `P1: EN_K1` · `P2: B2_K1_A` | `I_F ≈ 9.5 mA` from `GPIO14`. |
| **`U_B7`** | `PC817C` (**Opto #4 — `EN_K2`**) | `DIP-4` in Socket *(Straddles Slot!)* | **Left:** `P1 (A): B2_K2_A` · `P2 (K): GND_LOGIC`<br>**Right:** `P4 (C): +12V_AUX` · `P3 (E): ISO_EN_K2` | Precharge relay `K2` command from `GPIO7`. |
| **`R_B7`** | `220 Ω` `1/4 W 1%` | Axial THT (`7.62 mm`) | `P1: EN_K2` · `P2: B2_K2_A` | `I_F ≈ 9.5 mA` from `GPIO7`. |
| **`U_B3`** | `PC817C` (**Opto #2 — `ESTOP_IN`**) | `DIP-4` in Socket *(Rotated 180°, Straddles Slot!)* | **Right:** `P1 (A): B2_ESTOP_A` · `P2 (K): GND_PWR`<br>**Left:** `P4 (C): ESTOP_IN` · `P3 (E): GND_LOGIC` | Fail-safe: E-Stop pressed or cable open → LED OFF → `GPIO15 == HIGH`. |
| **`R_B2`** | `2.2 kΩ` `1/4 W 1%` | Axial THT (`7.62 mm`) | `P1: ESTOP_12V_TAP` · `P2: B2_ESTOP_A` | `I_F ≈ 4.9 mA` from post-E-Stop `+12 V`. |
| **`R_B4`** | `10 kΩ` `1/4 W 1%` | Axial THT (`7.62 mm`) | `P1: +3.3V_LOGIC` · `P2: ESTOP_IN` | Left-side pull-up to `+3.3V_LOGIC`. |
| **`U_B4`** | `PC817C` (**Opto #3 — `CHOP_IN`**) | `DIP-4` in Socket *(Rotated 180°, Straddles Slot!)* | **Right:** `P1 (A): B2_CHOP_A` · `P2 (K): CHOP_SINK`<br>**Left:** `P4 (C): CHOP_IN` · `P3 (E): GND_LOGIC` | Chopper firing → `LM393` Ch B sinks `CHOP_SINK` LOW → `GPIO16 == LOW`. |
| **`R_B3`** | `2.2 kΩ` `1/4 W 1%` | Axial THT (`7.62 mm`) | `P1: +12V_AUX` · `P2: B2_CHOP_A` | `I_F ≈ 4.9 mA` when sunk by Board 3 `LM393P` Ch B. |
| **`R_B5`** | `10 kΩ` `1/4 W 1%` | Axial THT (`7.62 mm`) | `P1: +3.3V_LOGIC` · `P2: CHOP_IN` | Left-side pull-up to `+3.3V_LOGIC`. |
| **`U_B6`** | `L7805CV` (`5 V / 1–1.5 A` LDO) | `TO-220` Vertical THT | `P1 (IN): +12V_AUX` · `P2 (GND): GND_PWR` · `P3 (OUT): +5V_PWR_BUS` | Powers Side-2 (`~95 mA`, `~0.65 W`); reject `100 mA` `78L05`. |
| **`C_B5, C_B6`** | `2× 10 µF / 35 V` `105 °C` Elec | Radial THT (`Ø 5 mm`, `2.0 mm`) | `C_B5: +12V_AUX (+) ↔ GND_PWR (-)`<br>`C_B6: +5V_PWR_BUS (+) ↔ GND_PWR (-)` | `LM7805` input & output stability reservoirs. |
| **`C_B4`** | `100 nF / 50 V` X7R (`104`) | Radial THT (`5.08 mm`) | `P1: +5V_PWR_BUS` · `P2: GND_PWR` | High-frequency decoupling at `LM7805` output. |
| **`U_B5`** | `MCP2551-I/P` (`1 Mbps` CAN) | `DIP-8` in Socket | `P1 (TXD): ISO_CAN_TX` · `P2 (VSS): GND_PWR` · `P3 (VDD): +5V_PWR_BUS` · `P4 (RXD): ISO_CAN_RX`<br>`P5 (VREF): NC` · `P6 (CANL): CAN_L` · `P7 (CANH): CAN_H` · **`P8 (RS): GND_PWR`** | Tie `P8 (RS)` directly to `GND_PWR` for `1 Mbps` High-Speed mode! Never ground `P5 (VREF)`. |
| **`C_B3`** | `100 nF / 50 V` X7R (`104`) | Radial THT (`5.08 mm`) | `P1: +5V_PWR_BUS` · `P2: GND_PWR` | `< 3 mm` from `U_B5` `P3–P2`. |
| **`D_TVS`** | **`NUP2105L`** (`±24 V`, `±30 kV` ESD, `350 W / 8 A`, `≤ 30 pF` Automotive CAN TVS) | `SOT-23-3` SMD *(same pkg as Board 1 `BAT54S`)* | **`P1: CAN_H` · `P2: CAN_L` · `P3 (Top Single Pin): GND_PWR`** | **Replaces all 5 discrete bridge diodes!** Symmetric bidirectional `±24 V` (zero `-0.7 V` clipping, `τ ≈ 1.8 ns` @ `1 Mbps`). Place immediately beside `J_CAN1/2` before `MCP2551`. Reject direct `P6KE6.8CA`. |
| **`JP1, R_B6`** | `1×2` Header+Shunt + `120 Ω 1%` | THT `2.54 mm` + Axial `7.62 mm` | `JP1 P1: CAN_H` · `JP1 P2: CAN_TERM_MID`<br>`R_B6: CAN_TERM_MID ↔ CAN_L` | Install shunt on `JP1` to enable `120 Ω` bus termination. |
| **`J_SNF`** | `1×2` `2.54 mm` Male Header | THT `2.54 mm` | `P1: CAN_H` · `P2: CAN_L` | Bench USB-CAN sniffer tap (clip ground to `J_CAN P3`). |
| **`J_CAN1, J_CAN2`** | **`2× KF301-3P` / `KF128-5.0-3P`** | THT 3-Pin (`5.0 mm`) | `P1: CAN_H` · `P2: CAN_L` · `P3: GND_PWR` *(both parallel right beside `U_B5`)* | **LOCKED:** Screw `RS03` `GH1.25` pigtail wire ends straight in (`< 15 cm` stubs on stationary mast). |
| **`J7`** | `B6B-XH-A` (`6-Pin JST-XH`) | THT 6-Pin (`2.5 mm`) | `P1: +12V_AUX` · `P2: GND_PWR` · `P3: ISO_EN_K1` · `P4: ISO_EN_K2` · `P5: ESTOP_12V_TAP` · `P6: CHOP_SINK` | **LOCKED 1-for-1 with Board 3 `J7_B3`!** Right Side (`GND_PWR`). |
| **`H_B1–H_B4`** | `4×` M3 Mounting Holes | `Ø 3.2 mm` NPTH (`6.5 mm` keepout) | Mechanical — **UNCONNECTED** (`2` Left, `2` Right; zero holes in `4–6 mm` slot!) | **M3×12 mm Nylon Standoffs & Nylon Screws ONLY!** |

---

## 5. Split Power Subsystem: `03A_Board3A_Power_Busbar` & `03B_Board3B_Control_Chopper` — Complete Pin-by-Pin Netlists

**Domain:** `GND_PWR` ONLY (`+48V_RAW`, `+48V_PRE_K1`, `+48V_BUS`, `+48V_BUS_SENSE`, `GND_SENSE`, `+12V_AUX`, `+12V_ESTOP_SAFE`) · **Owner:** Engineer B · **100% Through-Hole (Metanoia 2-Layer Non-PTH Native!)**.

> [!IMPORTANT]
> **Locked 5 Inter-Board FMEA Safeguards (`Board 3A ↔ Board 3B`):**
> 1. **Poka-Yoke Keyed Screw Terminals (Zero Miswiring / Zero Vibration Pull-Out):** Use **`J_3A_HV ↔ J_3B_HV` (`KF301-2P`, `5.08 mm`)** for `48 V` ONLY (`P1: +48V_RAW`, `P2: +48V_BUS_SENSE` — **ZERO `GND` pin on `J_3A_HV`** so a probe slip cannot short `48 V → GND`!) and **`J_3A_CTRL ↔ J_3B_CTRL` (`KF301-3P`, `5.08 mm`)** for Gate & Ground (`P1: TOTEM_OUT`, `P2: GND_PWR`, `P3: GND_SENSE`). Different pin counts make reverse plugging physically impossible!
> 2. **Fail-Safe Gate Damping ON Board 3A:** **`R_G1 (22 Ω / 0.5 W)` AND `R_G2 (10 kΩ)` MUST stay on `Board 3A` directly beside `Q_CHOP`!** If the `3A ↔ 3B` cable ever unplugs, `R_G2` hard-clamps `Q_CHOP` OFF (`0 V`), and `R_G1 = 22 Ω` keeps a `≤ 10 cm` twisted `TOTEM_OUT / GND_PWR` pair strictly overdamped ($\zeta = 1.15 > 1.0$, zero ringing).
> 3. **True Star Kelvin Ground (`GND_SENSE`):** `GND_SENSE` (`R_S4`, `C_S1`, `U_P3`, `C_REF`, `U_P4`, `C_P2`) stays separate from `GND_PWR` (`U_P1`, `Q_K1/K2`, `Q_DRV2`, `J7_B3`) on `Board 3B` and meets `GND_PWR` at a **single star point directly on `Board 3A` `C_BUS1 (-)`**! *(For standalone `Board 3B` bench testing, jumper `J_3B_CTRL P2–P3` at the bench PSU `-` clip!)*
> 4. **Pre-Power Silent-Chopper-Blindness Gate:** Populate labeled **`TP_VSENSE`** test post on `Board 3B` (`V_SENSE` node) and verify **`2.22 V ± 0.05 V` at `48.0 V`** before arming `K1`.
> 5. **`XL7015` Harness Inductance Snubber:** Add **`C_48IN = 100 nF / 100 V`** ceramic/film cap on `Board 3B` directly across `J_3B_HV P1 (+48V_RAW)` and `GND_PWR` (`< 5 mm` from connector).

---

### 5A. Board `03A_Board3A_Power_Busbar` (`129.49 × 70.51 mm` — High-Current Busbar, Precharge & Chopper Power Stage)

**Modular Blocks on Sheet 3A:**
1. **Block 3A-1 (Main `5.0 mm` + `12 AWG` Busbar Highway):** `T1 (+48V_RAW)` → `D_BLK (P1+P3 → P2, staggered 5 mm)` → `T2 P1 (+48V_PRE_K1)` → *[Off-board `K1`]* → `T2 P2 (+48V_BUS)` → `C_BUS1/2` + `R_BLEED` + `R_HV/LED_HV` → `T3 (MOT1)` & `T4 (MOT2)` + matching `5.0 mm` + `12 AWG` `GND_PWR` trunk.
2. **Block 3A-2 (Precharge Power Path):** `J_K2_SW` (`KF301-2P` to off-board `MY4N-J` 4-pole series) + `R_PRE (47 Ω / 10 W)`.
3. **Block 3A-3 (Chopper Power Switch & Dump Stage):** `R_G1 (22 Ω / 0.5 W)` + `R_G2 (10 kΩ)` → `Q_CHOP (IRF540N, mica-insulated HS_CHOP)` → `D_FW (HER308/SR3100)` + `J_DUMP (KF301-2P)` (`3.0 mm` copper, zero vias!).
4. **Block 3A-4 (Inter-Board Exits to `3B`):** `J_3A_HV (KF301-2P)` & `J_3A_CTRL (KF301-3P)`.

| RefDes | Part / Value | Package / Footprint | Pin-by-Pin Net Connections | Critical Verification Notes |
| :--- | :--- | :--- | :--- | :--- |
| **`T1`** | `HB9500SS-9.5-2P` (`30 A / 300 V`) | THT 2-Pin (`9.5 mm`, `1.30×2.80 mm` slot) | `P1: +48V_RAW` · `P2: GND_PWR` | From `PSU1` via `XT60` & off-board `F1` (`ETI 16 A gG` — PURCHASED). `5.0 mm` + `12 AWG` busbar! |
| **`D_BLK`** | `MBRF30100CT` (`100 V / 30 A` Iso) | `TO-220F` Staggered (`P2 +5 mm` fwd) | **`P1 (A1) + P3 (A2) TIED`: `+48V_RAW`** · **`P2 (K): +48V_PRE_K1`** | Staggered `P2` `+5.0 mm` away from `HS_BLK` (`44×24 mm` keepout). Isolated plastic body (`HY510` paste, no mica). |
| **`T2`** | `HB9500SS-9.5-2P` (`30 A / 300 V`) | THT 2-Pin (`9.5 mm`, `1.30×2.80 mm` slot) | `P1: +48V_PRE_K1` (`TO_K1`) · `P2: +48V_BUS` (`FROM_K1`) | Short `12 AWG` loop to off-board `K1` (`Xoren XMC 18A` 3 poles in series). |
| **`C_BUS1, C_BUS2`** | `2× 2200 µF / 100 V 105 °C` SHDR | Radial (`Ø 22 mm`, `10.0 mm` pitch, `2.00/4.20 mm`) | `+: +48V_BUS` · `-: GND_PWR` | `5.0 mm` + `12 AWG` busbar across both caps (`24.66 mm` ctr-to-ctr). Reject `63 V` caps. |
| **`R_BLEED`** | `10 kΩ / 2 W` Metal Oxide | Axial THT (`15.24 mm` pitch) | `P1: +48V_BUS` · `P2: GND_PWR` | `0.29 W` @ `54 V`; drains `4,400 µF < 5 V` in `~100 s`. |
| **`R_HV`** | `15 kΩ / 0.5 W` | Axial THT (`10.16 mm` pitch) | `P1: +48V_BUS` · `P2: LED_HV_A` | `~3.1 mA` (`0.15 W` @ `48 V`, `0.21 W` @ `56 V`). |
| **`LED_HV`** | Red `5 mm` LED (`48V LIVE`) | THT `5 mm` (`2.54 mm` pitch) | `A: LED_HV_A` · `K (Flat): GND_PWR` | Top-Left of Board 3A — directly under top lid acrylic inspection window! |
| **`T3, T4`** | `2× HB9500SS-9.5-2P` (`30 A`) | THT 2-Pin (`9.5 mm`, `1.30×2.80 mm` slot) | `T3: P1=+48V_BUS (MOT1+), P2=GND_PWR`<br>`T4: P1=+48V_BUS (MOT2+), P2=GND_PWR` | Feeds off-board `F2/F3` (`2× ETI 10 A gG` — PURCHASED) → `J_MOT1/2` (`XT30`). |
| **`J_K2_SW`** | `KF301-2P` (`5.08 mm`, `300 V / 15 A`) | THT 2-Pin | `P1: +48V_PRE_K1` (`→ PYF14A P9`) · `P2: PRE_RES_IN` (`← PYF14A P8`) | `18 AWG` loop to off-board `K2` (`MY4N-J` 4 NO poles in series, `12 V/gap`, `≤ 1.02 A`). |
| **`R_PRE`** | `47 Ω / 10 W` Ceramic Cement | Axial Cement (`52.0 mm` pitch, `1.35/2.80 mm`) | `P1: PRE_RES_IN` · `P2: +48V_BUS` | `1.0 mm` round leads; mount raised `3–5 mm` off PCB, `≥ 10 mm` from `C_BUS1/2`. |
| **`R_G1`** | **`22 Ω / 0.5 W`** | Axial THT (`10.16 mm`) | `P1: TOTEM_OUT` · `P2: Q_CHOP_GATE` | **LOCKED ON `3A`!** Overdamps `≤ 10 cm` twisted gate cable ($\zeta = 1.15$). |
| **`R_G2`** | `10 kΩ / 0.25 W` | Axial THT (`7.62 mm`) | `P1: Q_CHOP_GATE` · `P2: GND_PWR` | **LOCKED ON `3A`!** Forces `Q_CHOP` safely OFF if `J_3A_CTRL` ever disconnects! |
| **`Q_CHOP`** | **`IRF540NPBF`** (`100 V / 33 A`) | `TO-220` Staggered (`P2 +5 mm` fwd) | **`P1 (G): Q_CHOP_GATE` · `P2 (D): CHOP_DRAIN` · `P3 (S): GND_PWR`** | **REJECT `IRFZ44N`/`IRF3205`!** Metal tab = Drain → **MUST use mica pad + nylon bushing** on `HS_CHOP` (`22×14 mm`)! |
| **`D_FW`** | **`HER308` OR `SR3100`** | `DO-201AD` Axial THT (`15.24 mm`) | `A: CHOP_DRAIN` · `K (Band): +48V_BUS` | Clamps `≤ 3.63 A` inductive kick across `J_DUMP`; `3.0 mm` copper. |
| **`J_DUMP`** | `KF301-2P` (`5.08 mm`, `15 A / 300 V`) | THT 2-Pin | `P1: +48V_BUS` · `P2: CHOP_DRAIN` | `16 AWG` loop to off-board `R_DUMP (15 Ω / 100 W)` + `TH_CUT (130 °C NC)`. |
| **`J_3A_HV`** | **`KF301-2P` (`5.08 mm` — `48 V` Link)** | THT 2-Pin | **`P1: +48V_RAW` (Pre-Diode at `T1 P1`!)**<br>**`P2: +48V_BUS` (Kelvin directly at `C_BUS1 +`!)** | **POKA-YOKE 2-PIN (`48 V` ONLY, ZERO `GND`!).** Mates `Board 3B J_3B_HV` via `≤ 10 cm` `20 AWG` wires. |
| **`J_3A_CTRL`** | **`KF301-3P` (`5.08 mm` — Gate & Star GND)** | THT 3-Pin | **`P1: TOTEM_OUT`** (to `R_G1`)<br>**`P2: GND_PWR`** (from `Q_CHOP S` / `C_BUS2 -`)<br>**`P3: GND_PWR`** *(Kelvin star trace directly to `C_BUS1 -`!)* | **POKA-YOKE 3-PIN.** Mates `Board 3B J_3B_CTRL` via `≤ 10 cm` `18–20 AWG` wires (`P1` twisted tightly with `P2`!). |
| **`H_3A1–H_3A4`** | `4×` M3 Mounting Holes | `Ø 3.2 mm` NPTH (`6.5 mm` keepout) | Mechanical — **UNCONNECTED** | **M3×12 mm Nylon Standoffs ONLY** (`GND_PWR ↔ PE = OL`!). |

---

### 5B. Board `03B_Board3B_Control_Chopper` (`118.89 × 56.00 mm` — `12 V` Aux, E-Stop, Relay Drivers & Chopper Comparator)

**Modular Blocks on Sheet 3B (All Traces `0.5 – 1.5 mm`, ZERO High-Current Busbars!):**
1. **Block 3B-1 (Inter-Board Inputs & Isolated `12 V` Aux Supply):** `J_3B_HV (KF301-2P)` + `C_48IN (100 nF / 100 V)` → `U_P1 (XL7015_V2, 40×12 mm THT)` → `C_AUX1 (100 µF)` + `C_AUX2 (100 nF)` + `J_3B_CTRL (KF301-3P)`.
2. **Block 3B-2 (Hardwired E-Stop, Board 2 Interface & Relay Drivers):** `J7_B3 (6-Pin JST-XH)`, `J_ESTOP (KF301-2P)`, `Q_K1 (TIP122)` + `R_P1/R_P2` + `D_FLY1` + `J_K1_COIL`, `Q_K2 (BD139)` + `R_P3/R_P4` + `D_FLY2` + `J_K2_COIL`.
3. **Block 3B-3 (Quiet Analog Kelvin Comparator & Totem-Pole Driver):** `R_S1/R_S2` (`2× 100 kΩ`) → `V_SENSE` (`TP_VSENSE`!) → `R_S3/R_S4` (`8.2 kΩ + 1.5 kΩ`) + `C_S1 (4.7 nF)`, `R_REF (4.7 kΩ)` → `U_P3 (TL431CLP, 2.54 mm pitch)` + `C_REF (DNP!)`, Dual `U_P4 (LM393P)` + `C_P2` + `R_HYS (1 MΩ)` + `R_PU1 (2.2 kΩ)`, Totem-pole `Q_DRV1 (BD139)` + `Q_DRV2 (BD140)` + `C_DRV1/2`.

| RefDes | Part / Value | Package / Footprint | Pin-by-Pin Net Connections | Critical Verification Notes |
| :--- | :--- | :--- | :--- | :--- |
| **`J_3B_HV`** | **`KF301-2P` (`5.08 mm` — `48 V` In)** | THT 2-Pin | **`P1: +48V_RAW` (to `U_P1 VIN`)**<br>**`P2: +48V_BUS_SENSE` (to `R_S1`)** | **POKA-YOKE 2-PIN.** Mates `Board 3A J_3A_HV` 1-for-1 (`≤ 10 cm` `20 AWG`). |
| **`J_3B_CTRL`** | **`KF301-3P` (`5.08 mm` — Gate & Star GND)** | THT 3-Pin | **`P1: TOTEM_OUT`** (from `Q_DRV1/2 E`)<br>**`P2: GND_PWR`** (Aux/Relay/Driver return)<br>**`P3: GND_SENSE`** (Dedicated Kelvin analog return!) | **POKA-YOKE 3-PIN.** Keep `GND_SENSE` separate from `GND_PWR` on `Board 3B` (they star-join at `C_BUS1 (-)` on `3A`; jumper `P2–P3` for standalone `3B` bench testing!). |
| **`C_48IN`** | **`100 nF / 100 V`** Ceramic/Film (`104`) | Radial THT (`5.08 mm`) | `P1: +48V_RAW` · `P2: GND_PWR` | **NEW FMEA ADDITION:** `< 5 mm` from `J_3B_HV P1`; damps `10 cm` harness inductance spikes into `XL7015`. |
| **`U_P1`** | `XL7015_V2` (`5–80 V → 12.00 V` Buck) | Custom THT `44×16 mm` (`40.0×12.0 mm` 4-corner holes) | **`P1 (VIN): +48V_RAW`** · `P2 (GND_IN): GND_PWR`<br>**`P3 (VOUT): +12V_AUX`** · `P4 (GND_OUT): GND_PWR` | **PRE-DIODE!** Pre-trim output to **`12.00 V`** on bench PSU before plugging `J7_B3`! |
| **`C_AUX1, C_AUX2`** | `100 µF / 25 V` + `100 nF / 50 V` | Radial THT | `C_AUX1: +12V_AUX (+) ↔ GND_PWR (-)`<br>`C_AUX2: +12V_AUX ↔ GND_PWR` | Smooths `+12V_AUX` during contactor pull-in. |
| **`J_ESTOP`** | `KF301-2P` (`5.08 mm`) | THT 2-Pin | `P1: +12V_AUX` · `P2: +12V_ESTOP_SAFE` | External NC mushroom `SW_ESTOP` breaks `+12V_AUX` before **BOTH** `K1` and `K2` coils! |
| **`J7_B3`** | `B6B-XH-A` (`6-Pin JST-XH`) | THT 6-Pin (`2.5 mm`) | `P1: +12V_AUX` · `P2: GND_PWR` · `P3: ISO_EN_K1` · `P4: ISO_EN_K2`<br>`P5: +12V_ESTOP_SAFE` (`ESTOP_12V_TAP`) · `P6: CHOP_SINK` | Mates Board 2 `J7` 1-for-1 (Left edge of `3B`). |
| **`R_P1, R_P2`** | `1 kΩ` + `10 kΩ` `1/4 W 1%` | Axial THT (`7.62 mm`) | `R_P1: ISO_EN_K1 ↔ QK1_BASE`<br>`R_P2: QK1_BASE ↔ GND_PWR` | `~10 mA` base drive into `TIP122`; guaranteed OFF if `J7` unplugs. |
| **`Q_K1`** | **`TIP122`** (`100 V / 5 A` Darlington) | `TO-220` Vertical THT | **`P1 (B): QK1_BASE` · `P2 (C): K1_COIL_LOW` · `P3 (E): GND_PWR`** | Drives off-board `K1_PILOT` (`MY4N-J 12VDC` `~75 mA` coil). |
| **`D_FLY1`** | `1N4007` (`1000 V / 1 A`) | `DO-41` Axial THT | `A: K1_COIL_LOW` · `K (Band): +12V_ESTOP_SAFE` | Clamps off-board `K1_PILOT` `12 V DC` coil flyback. |
| **`J_K1_COIL`** | `KF301-2P` (`5.08 mm`) | THT 2-Pin | `P1: +12V_ESTOP_SAFE` (`P14+`) · `P2: K1_COIL_LOW` (`P13-`) | Drives Zone A `K1_PILOT` (`MY4N-J 12VDC`), switching `220 V AC L/N` to `XMC 18A`. |
| **`R_P3, R_P4`** | `1 kΩ` + `10 kΩ` `1/4 W 1%` | Axial THT (`7.62 mm`) | `R_P3: ISO_EN_K2 ↔ QK2_BASE`<br>`R_P4: QK2_BASE ↔ GND_PWR` | `~11 mA` base drive into `BD139`. |
| **`Q_K2`** | `BD139` (`80 V / 1.5 A` NPN) | `TO-126` Vertical THT | **`P1 (E): GND_PWR` · `P2 (C): K2_COIL_LOW` · `P3 (B): QK2_BASE`** | **WATCH `TO-126` PINOUT (`1:E, 2:C, 3:B`)!** Drives `K2` (`MY4N-J 12VDC` `~75 mA`). |
| **`D_FLY2`** | `1N4007` (`1000 V / 1 A`) | `DO-41` Axial THT | `A: K2_COIL_LOW` · `K (Band): +12V_ESTOP_SAFE` | Clamps off-board `K2` `12 V DC` coil flyback. |
| **`J_K2_COIL`** | `KF301-2P` (`5.08 mm`) | THT 2-Pin | `P1: +12V_ESTOP_SAFE` (`P14+`) · `P2: K2_COIL_LOW` (`P13-`) | Drives Zone A `K2` (`MY4N-J 12VDC` 4-pole precharge relay coil). |
| **`R_S1, R_S2`** | `2× 100 kΩ` `1/4 W 1%` (DMM-Matched) | Axial THT (`7.62 mm`) | `R_S1: +48V_BUS_SENSE ↔ VS_MID`<br>`R_S2: VS_MID ↔ V_SENSE` | Series `200 kΩ` upper divider leg (`0.24 mA` from `J_3B_HV P2`). |
| **`R_S3, R_S4`** | `8.2 kΩ 1%` + `1.5 kΩ 1%` (Fixed E12) | Axial THT (`7.62 mm`) | `R_S3: V_SENSE ↔ VS_BOT_MID`<br>`R_S4: VS_BOT_MID ↔ GND_SENSE` | Exact `9.70 kΩ` fixed lower leg (zero trimmer!) returning to dedicated **`GND_SENSE`**. |
| **`C_S1`** | `4.7 nF / 50 V` Film/C0G (`472`) | Radial THT (`5.08 mm`) | `P1: V_SENSE` · `P2: GND_SENSE` | Filters motor PWM noise before `LM393P`. |
| **`TP_VSENSE`** | `1×1` `2.54 mm` Test Post | THT `1×1` (`2.54 mm`) | `P1: V_SENSE` | **NEW FMEA ADDITION:** Mandatory bring-up check: verify **`2.22 V ± 0.05 V` @ `48.0 V`** before arming `K1`! |
| **`R_REF`** | `4.7 kΩ` `1/4 W 1%` | Axial THT (`7.62 mm`) | `P1: +12V_AUX` · `P2: V_REF` | Feeds `2.02 mA` cathode bias (`≥ 1 mA` spec) to `TL431`. |
| **`U_P3`** | `TL431CLP` (`2.50 V 0.5%` Ref) | `TO-92` (`2.54 mm` wide pitch) | **`P1 (REF): V_REF` · `P2 (ANODE): GND_SENSE` · `P3 (CATHODE): V_REF`** | Wide `2.54 mm` (`100 mil`) pitch footprint (`0.74 mm` pad gap!). Verify `1:REF, 2:A, 3:K`. |
| **`C_REF`** | `100 nF / 50 V` *(Footprint **`DNP`**!)* | Radial THT (`5.08 mm`) | `P1: V_REF` · `P2: GND_SENSE` | **STABILITY CATCH:** Leave **unpopulated (`DNP`)** to avoid `TL431` oscillation zone! |
| **`U_P4`** | `LM393P` Dual Comparator | `DIP-8` in Socket | `P8 (VCC): +12V_AUX` · `P4 (GND): GND_SENSE`<br>**Ch A:** `P3(+): V_SENSE`, `P2(-): V_REF`, `P1(OUT): CHOP_GATE_CMD`<br>**Ch B:** `P5(+): V_REF`, `P6(-): V_SENSE`, `P7(OUT): CHOP_SINK` | Ch A drives totem-pole; Ch B sinks `PC817 #3` on Board 2 via `J7_B3 P6`. |
| **`C_P2`** | `100 nF / 50 V` X7R (`104`) | Radial THT (`5.08 mm`) | `P1: +12V_AUX` · `P2: GND_SENSE` | `< 5 mm` from `U_P4` `P8–P4`. |
| **`R_HYS`** | `1 MΩ` `1/4 W 1%` | Axial THT (`7.62 mm`) | `P1: CHOP_GATE_CMD` · `P2: V_SENSE` | Positive feedback: exact **`54.55 V ON / 52.15 V OFF`** (`2.40 V` hysteresis)! |
| **`R_PU1`** | `2.2 kΩ` `1/4 W 1%` | Axial THT (`7.62 mm`) | `P1: +12V_AUX` · `P2: CHOP_GATE_CMD` | `5.45 mA` max sink (`< 6 mA` guaranteed `LM393` worst-case spec). |
| **`Q_DRV1`** | `BD139` (`80 V / 1.5 A` NPN) | `TO-126` Vertical THT | **`P1 (E): TOTEM_OUT` · `P2 (C): +12V_AUX` · `P3 (B): CHOP_GATE_CMD`** | Upper emitter-follower (`11.3 V` drive). |
| **`Q_DRV2`** | `BD140` (`80 V / 1.5 A` PNP) | `TO-126` Vertical THT | **`P1 (E): TOTEM_OUT` · `P2 (C): GND_PWR` · `P3 (B): CHOP_GATE_CMD`** | Lower emitter-follower (`0.7 V` sink; `500 mA` pulse returns via `GND_PWR`, NOT `GND_SENSE`!). |
| **`C_DRV1, C_DRV2`** | `100 nF / 50 V` + `10 µF / 25 V` | Radial THT | Across `Q_DRV1 P2 (+12V_AUX)` ↔ `Q_DRV2 P2 (GND_PWR)` | `< 5 mm` from totem-pole collectors! |
| **`H_3B1–H_3B4`** | `4×` M3 Mounting Holes | `Ø 3.2 mm` NPTH (`6.5 mm` keepout) | Mechanical — **UNCONNECTED** | **M3×12 mm Nylon Standoffs ONLY** (`GND_PWR ↔ PE = OL`!). |

---

## 6. Sheet `00_System_Wiring_and_Arm` — Off-Board Reference Schematic & 2D Visual Spec

Because these parts bolt to `ENC1`, the aluminum backbone, or the hollow 5-bar arm (not on PCBs 1–3), they live in a dedicated **non-PCB Reference Sheet** (`00_System_Wiring_and_Arm`) paired with a clean **2D Interactive Wiring Visualizer** (built in the next step alongside EasyEDA):

1. **Mains & Protective Earth (`Zone A` — `220 V AC` & `PE`):**
   - `J_IEC` (Fused `5 A AC` C14 + 3-prong earthed cord) → insulated fork/ring crimps (`HW_CR`) to `PSU1` (`L, N, ⏚`), `PSU_5V` (`L, N, ⏚`), AND **`K1_PILOT`** (`PYF14A` `COM1 P9 ← L`, `COM2 P10 ← N`, tapped **after** `J_IEC` switch & `5 A` fuse!).
   - **`K1_PILOT` → `K1` (`Xoren XMC 18A` `220 V AC` Coil):** `K1_PILOT` `NO1 (P5) → XMC 18A A1` and `NO2 (P6) → XMC 18A A2` (`18 AWG` insulated wire w/ ferrules, zero `220 V AC` on any PCB!). Wire heat-shrink insulated **`MOV_K1` (`10D471K` `275 V AC`)** in parallel directly across `XMC 18A A1–A2`!
   - `16 AWG` Grn/Yel `PE` (`W_SIG`) star-bonded: `J_IEC ⏚` → `PSU1 ⏚` → `PSU_5V ⏚` → vertical aluminum extrusion backbone (`10×10 mm` sanded bare patch if anodized + M4/M5 crimp ring + serrated star lock washer → verify **`< 1.0 Ω`**).
2. **`48 V` Off-Board Power Path (`Zone A` — `GND_PWR`):**
   - `PSU1 (+48V / -V)` → `12 AWG` (`W_TRK`) → `J_48IN` (`Amass XT60`) → off-board **`F1`** (`ETI 16 A gG` in `EFD 10` DIN holder — PURCHASED) → Board 3 `T1`.
   - Board 3 `T2 P1` → `12 AWG` → off-board **`K1`** (**`Xoren XMC 18A`** 3 poles wired in series: `1/L1 → 2/T1` → jumper → `3/L2 → 4/T2` → jumper → `5/L3 → 6/T3` = `8 V`/gap!) → `12 AWG` → Board 3 `T2 P2`.
   - Board 3 `J_K1_COIL` → `22 AWG` → off-board **`K1_PILOT`** (`MY4N-J 4PDT 12VDC` in `PYF14A` DIN socket: `P14 +`, `P13 -` — verify coil polarity!).
   - Board 3 `J_K2_COIL` → `22 AWG` → off-board **`K2`** (`MY4N-J 4PDT 5A 12VDC` in **`PYF14A`** DIN socket beside `K1_PILOT`: `P14 +`, `P13 -` — verify coil polarity on casing!).
   - Board 3 `J_K2_SW` (`P1: +48V_PRE_K1`, `P2: PRE_RES_IN`) → `18 AWG` → `PYF14A` **4 NO poles wired in series** (`P1 → 9[COM1] → 5[NO1]` → jumper → `10[COM2] → 6[NO2]` → jumper → `11[COM3] → 7[NO3]` → jumper → `12[COM4] → 8[NO4] → P2` → on-board `R_PRE 47 Ω / 10 W` → `+48V_BUS`; `12 V/gap` arc-proof!). Leave `NC 1–4` open.
   - Board 3 `J_ESTOP` → `18 AWG 2C` (`W_ESTOP`) → panel-mounted **`SW_ESTOP`** (`LA38`/`XB2` 22 mm NC latching mushroom).
   - Board 3 `J_DUMP` → `16 AWG` (`W_MOT`) → **`TH_CUT`** (`KSD9700 130 °C NC` clamped to resistor body) → **`R_DUMP`** (`15 Ω / 100 W` bolted w/ `HY510` onto `150×100×3 mm` Al plate `HW_TH`, `≥ 25 mm` air clearance!).
   - Board 3 `T3 / T4` → `16 AWG` (`W_MOT`) → off-board **`F2` & `F3`** (`2× ETI 10 A gG` in `2× EFD 10` DIN holders — PURCHASED) → `J_MOT1 / J_MOT2` (`Amass XT30`) → **`M1, M2`** (`2× RS03`).
   - Board 2 `J_CAN1 / J_CAN2` (`KF301-3P`) → **`W_CAN`** (`24 AWG` shielded twisted pair) + `GH1.25` pigtails → **`M1, M2`** (`2× RS03` CAN ports, stubs `< 15 cm`).
   - Enclosure `ENC1` mounts to the back of the vertical aluminum extrusion backbone via **`HW_EXT`** (T-slot mounting kit + `120×90×3 mm` clear acrylic inspection window over Board 2's `4–6 mm` slot and Board 3's `LED_HV`).
3. **Isolated Logic, Panel & Floor Pedal (`Zone B` — `GND_LOGIC`):**
   - `PSU_5V (+5V)` → `18 AWG` (`W_ESTOP`) → panel-mounted **`SW_LOGIC`** (`MTS-101` SPST) → Board 1 `J_5VIN P1`; `PSU_5V (-V)` → Board 1 `J_5VIN P2`.
   - Laptop **USB-C** → direct plug into `ESP32-S3 DevKitC-1`.
   - Board 1 `J_PANEL` (`8-Pin JST-XH`) → `6× 5 mm` LEDs (`LED_PWR` White, `LED_PNL` Blue/Yellow/Orange/Red, `LED1` Green) in `6×` chrome bezels (`BZL_LED`).
   - Board 1 `J5` (`2-Pin JST-XH`) → `~2 m` `2× 22 AWG` flex twisted pair (`W_ESTOP`) → **`SW_DEAD`** (`OUMIK FS-1` Therapist Foot Pedal: `COM → P2 GND_L`, `NO → P1 GPIO6`).
4. **Hollow Aluminum Arm (`GND_LOGIC` `3.3 V` ONLY):**
   - Board 1 `J1_ARM` (`KF301-5P`) → `CAB_ARM` (`5-core` stranded shielded flex cable, routed via rubber grommets `GLD_GRM` + braided PET sleeve `SLV_PET`, shield grounded at **B1 `J1_ARM P2` ONLY!**) → Arm-mounted **`U2` (`TCA9548A`, `0x70`)** + `C2 (100 nF)`.
   - `U2` Ch0 (`SD0/SC0`), Ch1 (`SD1/SC1`), Ch2 (`SD2/SC2`) + `R8–R13` (`4.7 kΩ`, populate ONLY if onboard pull-ups leave parallel `≥ 2 kΩ`!) → **`S1–S3` (`3× AS5600`, `0x36`)** + `C_S1–3 (100 nF)` + **`MAG1–3`** (`6×2.5 mm` **diametric** magnets). All arm PCBs mounted inside 3D-printed insulating boxes on nylon standoffs!
   - Board 1 `J4` (`2-Pin JST-XH`) → **`S_GRIP`** (`Velostat` `10×5 cm` + `S_GRIP_CU` copper foil electrodes + `S_GRIP_INS` Kapton/PU wrap on patient handle).

---

## 7. Manufacturing & DFM Safeguards (China 2-Layer PTH `Nouri` vs. Local Non-PTH `Metanoia` / 1-Layer)

Because we have **two real fabrication options in Egypt**, all 3 PCB layouts will obey a unified DFM rulebook so we never get burned by non-plated vias or local tolerances:

| Design Rule | **Path A: China 2-Layer PTH (`Nouri` / JLCPCB) — Recommended** | **Path B: Local Non-PTH (`Metanoia`) or 1-Layer DIY Shop** |
| :--- | :--- | :--- |
| **Best Fit Per Board** | **All 3 boards** (`5` copies each = instant spares, true plated barrels, crisp solder mask, exact milled `4–6 mm` slot on Board 2). **Strongly recommended for Boards 1 & 2** (Board 1 has `SOP-8` + `5× SOT-23`; Board 2 has `1× SOT-23-3` `NUP2105L`). | **Viable for Board 3** (100% THT) & **Board 2** (THT + `1× SOT-23-3` on Bottom copper or `SOT-23→DIP` adapter). **NOT recommended for Board 1** unless `U4` switches to `SOP-8→DIP-8` adapter and `D1–D5` switch to THT Schottkys. |
| **Golden Non-PTH Pad Rule (Applied to ALL Boards!)** | Even on China PTH, keeping shrouded THT connections on Bottom makes rework effortless. | **NEVER route a Top-layer trace into ANY covered THT pad** (`JST-XH`, `KF301`, `HB9500SS`, `DIP` sockets, `1×22` headers, `C_BUS1/2`)! Enter **100% from Bottom copper** — or drop an open solder-wire via **at least `3 mm` outside** the plastic body! |
| **Board 3 `20 A` Busbar Edge** | `8–10 mm` **Top + Bottom** copper pours + stitching vias + **Top & Bottom solder-mask open** + bare `12 AWG` copper wire soldered flat (`+3 °C` rise @ `20 A`). | **DO NOT rely on `Metanoia` solder-filled vias for `20 A`!** Keep the entire `48 V` / `GND_PWR` main busbar on **Bottom copper ONLY** (**`5.0 mm` wide**, `4.60 mm` mask-open) with continuous bare **`12 AWG` (`4 mm²`) solid/tinned copper wire soldered flat along the full Bottom busbar length** (`30 A+`, `< 4 °C` rise @ `20 A`, zero high-current vias!). `CHOP_DRAIN` = `3.0 mm` **masked**; `PRE_RES_IN` = `1.5 mm` bare (no wire needed). |
| **Trace Width / Pad Size / Clearance** | Signal `0.3–0.5 mm`, Power `1.5–10 mm`, Annular ring `≥ 0.3 mm`, Clearance `≥ 0.25 mm` (`≥ 1.0 mm` on `48 V`). | Signal **`≥ 0.5 mm` (`20 mil`)**, Pads **`≥ 2.0 mm` (`80 mil`)** (`2.5 mm` on terminals), Clearance **`≥ 0.5 mm` (`20 mil`)** (`≥ 1.5 mm` on `48 V`), wire-via drill `0.9 mm` / pad `2.0 mm`. |
| **Board 2 Isolation Slot (`4–6 mm`)** | Full `5.0 mm` no-copper keepout on Top & Bottom + optional `2.0 mm` routed air slot down the center between `DIP-8`/`DIP-4` rows. | Full **`5.0 mm` no-copper strip** on copper layer(s) under all 6 optocouplers; zero traces, zero silkscreen copper, zero metal mounting holes inside the strip! |
| **Board 3 Kelvin Sense Routing** | Route `V_SENSE` (`R_S1/R_S2` top & `R_S4/C_S1` ground) as quiet dedicated traces directly to `C_BUS1` `+` and `-` pads — never tap mid-busbar where `20 A` drops `I·R` voltage! | Same rule — route `R_S1` & `R_S4` leads straight to `C_BUS1` `+` and `-` pads on Bottom copper, away from `Q_CHOP` drain switching loop. |

---

## 8. Mandatory Pre-PCB Caliper & Delivery Verification Gate

We can draw **100% of all EasyEDA Pro schematics right now** (electrical nets are completely locked). Before generating **final PCB Gerbers**, measure these **7 physical parts** with calipers / DMM upon delivery:

1. **`U1` (`ESP32-S3-DevKitC-1`, Future Electronics):** Confirm `2×22` (44-pin) count, exact row-to-row spacing (`22.86 mm` vs `25.4 mm`), and verify `5V / 3V3 / GND / GPIO` pin positions against silkscreen.
2. **`U3` (`ADS1115` Module, Flux/Ampere):** Confirm `1×10` pin order (`VDD, GND, SCL, SDA, ADDR, ALRT, A0–A3`) and verify `16-bit` LSBs on bench.
3. **`U_P1` (`XL7015` Module, Free Electronic):** Measure exact `IN+/IN-` to `OUT+/OUT-` pad X/Y spacing so Board 3's header footprint fits drop-in; pre-trim output to **`12.00 V`** on bench PSU before soldering!
4. **`C_BUS1/2` (`2200 µF / 100 V` SHDR, Makers):** Measure body diameter (`~22 mm`) and exact lead pitch (`10.0 mm` snap-in vs `7.5 mm` radial).
5. **`R_PRE` (`47 Ω / 10 W`, Ampere):** Measure `R_PRE` ceramic body length/lead pitch (zero PCB relay footprint needed since `K2 = MY4N-J 12VDC + PYF14A` mounts off-board!).
6. **`Q1` (`2N2222A`) & `U_P3` (`TL431CLP`):** Confirm exact TO-92 pin order (`2N2222A` `E-B-C` vs `P2N2222A` `C-B-E`) with DMM diode test before soldering.
7. **Off-Board Functional Checks:** Measure bolted `K1` coil resistance (`I = 12 V / R < 3 A` for `TIP122`), verify `K2` (`MY4N-J`) is stamped **`12VDC`** (`~160 Ω`, verify LED polarity `P14+/P13-` on casing and continuity across 4-pole series `9→5→10→6→11→7→12→8` when energized), verify `KSD9700` reads `0 Ω` at room temp (`NC`), verify `OUMIK FS-1` `COM`/`NO` wire colors, verify `RS03` `XT30`/`XT60` & `GH1.25` pinout, and verify `AS5600` magnets are **diametric** + check onboard pull-ups.

---

## 9. Schematic ERC & Review Sign-Off Checklist (Run Before PCB Layout)

- [ ] **Zero generic `GND` / `+5V` / `VCC` nets** anywhere across all 3 EasyEDA projects.
- [ ] **Board 2 Isolation Audit:** Confirm `0` nets cross from Left (`GND_LOGIC`, `+5V_LOGIC`, `+3.3V_LOGIC`) to Right (`GND_PWR`, `+12V_AUX`, `+5V_PWR_BUS`); only the 6 optocouplers (`U_B1A, U_B1B, U_B2, U_B3, U_B4, U_B7`) bridge the boundary.
- [ ] **`6N137` RX Supply Check:** `U_B1B` Pin 8 (`VCC`) and Pin 7 (`VE`) connect to **`+5V_LOGIC`** (`J6_IN P1`); Pin 6 (`VO`) pulls up via `R_6N4 (470 Ω)` to **`+3.3V_LOGIC`**.
- [ ] **`NUP2105L` CAN TVS Check:** `D_TVS` (`SOT-23-3`) placed immediately beside `J_CAN1/2` (before `MCP2551`) with `P1: CAN_H`, `P2: CAN_L`, `P3: GND_PWR`.
- [ ] **Pre-Diode `XL7015` Check:** `U_P1 IN+` connects to **`+48V_RAW`** (before `D_BLK` and `K1`), NOT `+48V_BUS`!
- [ ] **`D_BLK` Paralleling Check:** `MBRF30100CT` Pins `1` and `3` tied together on `+48V_RAW`; Pin `2` out to `+48V_PRE_K1`.
- [ ] **Hardwired E-Stop Check:** Both `K1` coil (`J_K1_COIL P1`) AND `K2` coil (`J_K2_COIL P1`) receive power ONLY from **`+12V_ESTOP_SAFE`** (after `J_ESTOP`).
- [ ] **Transistor Pinout Audit:** `Q_K1` (`TIP122`: `1:B, 2:C, 3:E`) vs `Q_K2 / Q_DRV1 / Q_DRV2` (`BD139/BD140`: `1:E, 2:C, 3:B`) vs `Q_CHOP` (`IRF540N`: `1:G, 2:D, 3:S`).
- [ ] **Dual `LM393P` Polarity Audit:** Ch A (`P3 = V_SENSE`, `P2 = V_REF`, `R_HYS` `P1↔P3`); Ch B (`P5 = V_REF`, `P6 = V_SENSE`, `P7 = CHOP_SINK`). `C_REF` marked **`DNP`**.
- [ ] **Grip Op-Amp & LPF Audit:** `U4` (`GS6002-SR`) Ch B tied (`P5→GND_L`, `P6→P7`); `R4 = 10 kΩ` + `C6 = 1 µF` (`15.9 Hz`); `ADS1115` `ADDR → GND_L` (`0x48`), unused `A1–A3 → GND_L`.
- [ ] **Cross-Board Pinout 1-for-1 Lock:** `B1 J6` Pins `1–10` == `B2 J6_IN` Pins `1–10`; `B2 J7` Pins `1–6` == `B3B J7_B3` Pins `1–6`; `B3A J_3A_HV` Pins `1–2` == `B3B J_3B_HV` Pins `1–2`; `B3A J_3A_CTRL` Pins `1–3` == `B3B J_3B_CTRL` Pins `1–3`.
- [ ] **Board 3A ↔ 3B FMEA Safeguards Verified:** `R_G1 (22 Ω)` & `R_G2 (10 kΩ)` live on **`3A`** right next to `Q_CHOP`; `C_48IN (100 nF / 100 V)` & `TP_VSENSE` live on **`3B`**; `GND_SENSE` isolated from `GND_PWR` on `3B` and star-tied at `C_BUS1 (-)` on `3A`.
