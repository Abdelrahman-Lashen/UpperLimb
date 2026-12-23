# Upper-Limb Rehabilitation Robot — Master PCB Layout Plan & Metanoia Non-PTH DFM Specification (Rev 2.3)

> **Purpose:** Complete physical PCB layout rulebook, floorplan blueprint, thermal/mechanical keepout specification, and pre-Gerber verification checklist for the **Rev 2.3 (Locked)** electrical architecture. Follow this document alongside [schematic-plan.md](schematic-plan.md) during EasyEDA Pro PCB layout across all 3 projects (`01_Board1_Control_Logic`, `02_Board2_Isolation_CAN`, `03_Board3_Power_Chopper`).
> **Interactive Companion Visual:** Open [pcb_layout_floorplan_visual.html](../visuals/pcb_layout_floorplan_visual.html) for the to-scale 1:1 mm interactive floorplan (layer toggles, Top-Only Pre-Gerber Audit mode, 120×90 mm acrylic window overlay, and clickable drill/pad/keepout inspector).
>
> **Primary Fabrication House (LOCKED):** **Metanoia Egypt (`metanoia-eg.com`)** — **2-Layer FR-4 (`1.6 mm`, `1 oz` Cu), Non-PTH** (manual top+bottom solder-segment vias; professional SMD soldering supported).
>
> **Workflow Order (LOCKED):** Lock PCB layouts & outlines first → export exact PCB dimensions & mounting-hole grids to mechanical CAD for `ENC1` sizing → only **`U_P1` (`XL7015_V2`, not purchased yet)** remains to measure on arrival (`5` of `6` footprint gates **100% VERIFIED & LOCKED**!).

---

## 1. Locked Layout Decisions & Metanoia Non-PTH Design Rules

### 1.1 Key Architecture & Assembly Locks
1. **Bottom-Layer Placement for All 7 SMD Parts (LOCKED):**
   - All resistors and capacitors remain **100% Through-Hole (THT)** per [Master_BOM.md](../bom/Master_BOM.md).
   - The **7 SMD components** across the entire system — Board 1 **`U4` (`GS6002-SR` `SOP-8`)**, **`D1–D5` (`5× BAT54S` `SOT-23-3`)**, and Board 2 **`D_TVS` (`NUP2105L` `SOT-23-3`)** — are placed on the **Bottom Copper Layer**.
   - **Why:** Eliminates **~18–22 manual solder vias**, keeps ESD clamping loops (`~1.7 nH` vs `~7.1 nH`, per TI `SLVA680A` & onsemi `AND8308/D`) directly inline with THT connector pads, and sits safely `> 10 mm` above the enclosure floor on `M3 × 12 mm` nylon standoffs.
   - **Mandatory Assembly Rule:** Have Metanoia (or a mobile repair shop) solder these **7 Bottom SMDs FIRST** on the bare, flat PCBs *before* inserting any THT components!
2. **Board 2 Galvanic Isolation Barrier (LOCKED & CONFIRMED BY METANOIA):**
   - **Mandatory Copper Keepout:** **`5.0 mm` copper-free strip** on BOTH Top and Bottom layers (`X = 42.5 mm` to `47.5 mm`, centered at `X = 45.0 mm`) directly under all 6 optocouplers. With `7.62 mm` DIP row spacing and `1.8 mm` pads, edge-to-edge copper gap is **`5.82 mm`** — already exceeding **medical `IEC 60601-1` (3rd Ed., Table 12) `2 MOPP` (`4.0 mm` creepage / `2.0 mm` clearance at `≤ 85 V DC`)** on solid FR-4!
   - **LOCKED 3-Segment `2.0 mm` Non-Plated Milled Air Slots (Confirmed Supported by Metanoia!):** Drawn on `Drill_NPTH_Through.DRL` (`G85`) along `X = 45.00 mm` on **`77.81 × 70.00 mm`** Board 2 — **Slot 1 (`Y = 44.0–64.0 mm`, `20.0 mm` under `2× 6N137` CAN)**, **Slot 2 (`Y = 25.0–37.5 mm`, `12.5 mm` under `U_B2 + U_B7` Outputs)**, and **Slot 3 (`Y = 6.0–18.5 mm`, `12.5 mm` under `U_B3 + U_B4` Safety Inputs)** — separated by **two `6.5 mm` solid FR-4 ribs** (`Y = 37.5–44.0 mm` & `Y = 18.5–25.0 mm`) plus `6.0 mm` top/bottom borders. Pad width stripped to `0.051 mm` (`Metallization: false`); pad-to-pad gap = **`5.62 mm`**, Bottom pour pullback = **`10.80 mm`**!
3. **PCB-First Sizing → Enclosure Second:**
   - Metanoia supports up to **`170 × 290 mm`** with no `100 × 100 mm` price cliff. Boards are sized generously for low-via routing and cool thermal margins, then handed directly to mechanical CAD to lock `ENC1`.

### 1.2 EasyEDA Pro Design Rule Table (Metanoia Capabilities + Safe Margin)

| Design Parameter | Metanoia Published Spec | **Locked EasyEDA Pro Rule** | Engineering Rationale |
| :--- | :--- | :--- | :--- |
| **Layers / Material** | 1–2 Layer FR-4 (`1.6 mm`, Non-PTH) | **2-Layer FR-4 (`1.6 mm`, `1 oz` Cu)** | Bottom = primary routing + GND pour; Top = minimal jumper bridges |
| **Max Board Dimensions** | `170 × 290 mm` | **`B1: 100.00×75.00`, `B2: 77.81×70.00`, `B3A: 129.49×70.51`, `B3B: 118.89×56.00 mm`** | Final Gerber-verified outlines (`M3` grids: `90.00×65.00`, `67.81×60.00`, `120.50×62.00`, `108.97×47.00 mm`) |
| **Signal Trace Width** | `0.4 mm` min | **`0.5 mm`** nominal (`0.4 mm` min ONLY at `SOP-8` neck) | Clean etching margin; handles all logic, I²C, and `1 Mbps` CAN |
| **Logic / `12 V` Power Traces** | `0.4 mm` min | **`1.0–1.5 mm`** (`+3.3V`, `+5V`, `+12V_AUX`); **`2.0 mm`** at `J_5VIN` & `K1/K2` coil feeds | Low voltage drop during contactor/buzzer actuation |
| **Board 3 `48 V / 20 A` Busbar** | Non-PTH (no plated vias!) | **`5.0 mm` Bottom copper ONLY + `4.6–5.0 mm` Bottom Solder Mask OPEN + continuous bare `12 AWG` (`4 mm²`) solid copper wire soldered flat** *(reject aluminum scraps & adhesive copper foil tape!)* | `30 A+` ampacity (`~95%` carried by `12 AWG` wire), `< 4 °C` rise @ `20 A`, `4.5 mm` gap at `T1–T4`, **ZERO high-current vias** |
| **Board 3 Chopper & Precharge** | Non-PTH (`1 oz` Cu) | **`CHOP_DRAIN` (`≤ 3.63 A`): `3.0 mm` solder-masked** (`5.28 A` IPC-2221 @ `+10 °C`, **no wire / no `L6` opening needed**) · **`PRE_RES_IN` (`≤ 1.02 A`): `1.5 mm` bare** (`3.20 A` @ `+10 °C`, **no wire needed**) | Green mask protects `CHOP_DRAIN` from solder-bridging during `12 AWG` busbar tinning |
| **Track-to-Track / Pad Clearance** | `0.4 mm` min (`0.3 mm` via-to-track) | **`0.5 mm`** (Logic / `12 V`); **`≥ 1.5–2.0 mm`** (`48 V` nets vs `GND_PWR` / other nets) | Prevents hand-solder bridges & exceeds IPC-2221 `60 V` spacing by `> 2.5×` |
| **Hole-to-Hole Clearance (Diff Net)** | `0.6 mm` min | **`≥ 0.8 mm`** | Safe drill breakout tolerance |
| **Manual Solder Vias** | `0.6 mm` drill / `1.2 mm` pad min (`0.25 mm` ring) | **`B1: 0.80/1.30 mm` (`0.25 mm` ring, `42` vias) · `B2: 0.81/2.03 mm` (`0.61 mm` ring, `14` vias) · `B3A/B3B: 0` vias!** | All vias untented on BOTH `GTS`/`GBS` for manual Non-PTH wire/rivet soldering |
| **THT Pads (`2.50 / 2.54 mm` Pitch)** | `≥ 0.3 mm` ring, `≥ 0.4 mm` gap | **`0.9–1.0 mm` drill / `1.7 × 2.4 mm` oval pad** (or `1.8 mm` round) | Guarantees **`0.70–0.80 mm` inter-pin gap** (`> 0.4 mm`) + large solder fillet |
| **THT Pads (`KF301` `5.0/5.08 mm`)** | `≥ 0.3 mm` ring | **`1.3 mm` drill / `2.8 mm` pad** | High mechanical strength for screw-terminal torque |
| **THT Pads (`HB9500SS` `9.5 mm`)** | `≥ 0.25 mm` ring | **`1.30 × 2.80 mm` oval slot / `4.20 × 2.60 mm` oval pad** *(verified `2.4 mm` flat tab)* | Fits `2.4 mm` flat brass tab cleanly w/ `0.65–0.70 mm` copper ring (`PCB_3A.zip` verified!) |
| **THT Pads (`C_BUS1/2` Snap-In)** | `≥ 0.25 mm` ring | **`2.00 mm` drill / `4.20 mm` pad** (`10.0 mm` pitch, `24.66 mm` ctr-to-ctr) | Verified `Ø 22×40 mm` body (`2.66 mm` air gap between cans!) |
| **THT Pads (`R_PRE` `10 W` Cement)** | `≥ 0.25 mm` ring | **`1.35 mm` drill / `2.80 mm` pad** (`52.0 mm` pitch) | Verified **`1.0 mm` round wire leads** (`+0.35 mm` clean insertion margin!) |
| **SMD Pitch Verification** | `0.4 mm` pad-to-pad min | `SOP-8` (`1.27 mm` pitch → `0.67 mm` gap ✅) · `SOT-23-3` (`1.90 mm` → `1.10 mm` gap ✅) | Both packages pass Metanoia's `0.4 mm` rule with wide margin |
| **Copper-to-Board-Edge** | `≥ 0.5 mm` | **`≥ 1.0 mm`** (`≥ 2.0 mm` along Board 3 `48 V` edge) | Clean V-cut/CNC edge safety |
| **3-Segment Air Slots (Board 2)** | `1.0 mm` min (`GKO`/`GML`) | **`3×` (`2.0 × 22 / 14.5 / 14.5 mm`) slots — LOCKED** | Inside `5.0 mm` keepout (`8.0 mm` pour pullback at `2× 4.5 mm` solid ribs + `5.0 mm` ends) |
| **Mounting Holes (All 3 Boards)** | Non-PTH | **`4× Ø 3.2 mm` NPTH**, **`6.5 mm` copper keepout** | **M3 × 12 mm Nylon Standoffs & Nylon Screws ONLY** |

### 1.3 The 5 Non-Negotiable Metanoia Non-PTH Routing Laws
1. **Bottom-Only THT Termination:** **100% of THT pins connect on Bottom copper ONLY.** NEVER connect a Top-layer trace directly to ANY THT pad (`JST-XH`, `KF301`, `HB9500SS`, `DIP` sockets, `1×22` headers, `C_BUS1/2`, `TO-220`, or axial parts).
2. **`≥ 3.0 mm` Open-Via Rule:** Whenever a signal must cross on the Top layer, exit the THT pad on **Bottom**, run **`≥ 3.0 mm` clear of the component's plastic courtyard**, drop an open **`0.8 / 2.0 mm` via**, cross on **Top**, and drop a second open via `≥ 3.0 mm` clear of the destination body back to **Bottom**.
3. **Bottom-Only Ground Pour (Zero Blind Top Pours):** Pour `GND_LOGIC` (B1, B2-Left) and `GND_PWR` (B2-Right, B3) on **Bottom copper ONLY** so every THT ground pin and Bottom SMD ground pad ties straight in with **zero vias**. Keep the Top layer clean for crossing bridges only (no Top ground islands needing manual stitching vias).
4. **Minimize Total Via Count:** Treat every via as a manual hand-soldered joint. Optimize part orientation and pin-matching first to hit our target via budgets (**Board 3: `≤ 4` vias**, **Board 2: `≤ 6` vias**, **Board 1: `≤ 18` vias**).
5. **Mandatory Top-Layer-Only Visual Audit:** EasyEDA Pro treats THT pads as multi-layer, so DRC will **NOT** flag a Top trace terminating on a THT hole. Before exporting Gerbers, hide Bottom copper and visually verify **every single Top trace starts and ends ONLY on an open `0.8/2.0 mm` via pad!**

---

## 2. System-Level Board Arrangement & Mechanical ICD Export

All three boards mount horizontally in a clean left-to-right chain inside `ENC1`, aligning inter-board plugs (`J6`, `J7`) directly opposite each other with **zero wire crossovers** and keeping Zone B (`GND_LOGIC`) physically separated from Zone A (`GND_PWR` / `220 V AC`):

```mermaid
flowchart LR
  subgraph B1["BOARD 1 · 100 × 75 mm (Zone B · GND_LOGIC)"]
    direction TB
    B1_F["LEFT / FRONT EDGE (Operator & Arm)<br/>Dual USB-C (COM+USB) · J_PANEL (8P) · J1_ARM (5P) · J4 · J5"]
    B1_C["CENTER: YD-ESP32-23 (25.4mm Pitch, Antenna Over Bottom Edge)<br/>Bottom SMDs: U4 (GS6002-SR) + D1-D5 (BAT54S)<br/>ADS1115 · BZ1 · J_5VIN (Bottom Edge)"]
    B1_R["RIGHT EDGE: J6 (10P JST-XH)"]
  end

  subgraph B2["BOARD 2 · 77.81 × 70.00 mm (Straddles Zone B / Zone A)"]
    direction TB
    B2_L["LEFT (X=12.19..42.19mm · GND_LOGIC)<br/>J6_IN (10P) on Left Edge"]
    B2_S["CENTER SPINE (X=45.00mm)<br/>5.62 mm Pad Gap / 10.80 mm Pour Gap<br/>+ LOCKED 3-Segment 2.0 mm Air Slots<br/>CAN | Outputs | Safety Inputs"]
    B2_R["RIGHT (X=47.81..90.00mm · GND_PWR)<br/>J7 (6P) on Right Edge<br/>J_CAN1/2 + Bottom D_TVS on Top/Rear Edge"]
    B2_L -. "IEC 60601-1 2 MOPP" .- B2_S -. "5 kVrms" .- B2_R
  end

  subgraph B3A["BOARD 3A · 129.49 × 70.51 mm (Zone A · Power Busbar & Dump)"]
    direction TB
    B3A_TOP["TOP EDGE (Bottom 12 AWG Busbar)<br/>LED_HV (Zone A Safety!) · T1 → D_BLK → T2 → C_BUS1/2 → T3/T4"]
    B3A_BOT["BOTTOM EDGE (Precharge & Dump)<br/>J_K2_SW · R_PRE (47Ω/10W) · J_3A_HV · J_3A_CTRL · R_G1/R_G2 → Q_CHOP · D_FW · J_DUMP"]
  end

  subgraph B3B["BOARD 3B · 118.89 × 56.00 mm (Zone A · Control & Chopper Brain)"]
    direction TB
    B3B_TOP["TOP EDGE (Faces 3A · ≤10 cm harness)<br/>J_3B_HV (+C_48IN) · J_3B_CTRL"]
    B3B_BOT["LEFT/BOTTOM/RIGHT<br/>J7_B3 (6P) · XL7015_V2 · J_ESTOP/K1/K2 · Q_K1/K2 · TP_VSENSE → TL431/LM393 → BD139/140"]
  end

  B1_R <== "J6 (10P · ~8cm · GND_LOGIC)" ==> B2_L
  B2_R <== "J7 (6P · ~8cm · GND_PWR)" ==> B3B_BOT
  B3A_BOT <== "J_3A_HV (2P) + J_3A_CTRL (3P) · ≤10 cm" ==> B3B_TOP
```

### Mechanical Export Table (Hand Directly to Enclosure CAD Once Verified)

| Board | Outline (`W × H`) | Corner Radius | M3 NPTH Mounting Holes (`Ø 3.2 mm`, `6.5 mm` keepout) | Standoff Hardware | Acrylic Window Coverage |
| :--- | :---: | :---: | :--- | :--- | :--- |
| **`01_Board1_Control_Logic`** | **`100.00 × 75.00 mm`** | `2.0 mm` | `4× Ø 3.2 mm` NPTH — grid **`90.00 × 65.00 mm`** (`(5,5), (95,5), (5,70), (95,70)`) | `4× M3×12 mm` **Nylon** | Outside window (Zone B) |
| **`02_Board2_Isolation_CAN`** | **`77.81 × 70.00 mm`** | `2.0 mm` | `4× Ø 3.2 mm` NPTH — grid **`67.81 × 60.00 mm`** *(2 Left, 2 Right — ZERO near barrier!)* | `4× M3×12 mm` **Nylon** | **Centered under `120×90 mm` window** |
| **`03A_Board3A_Power_Busbar`** | **`129.49 × 70.51 mm`** | `2.0 mm` | `4× Ø 3.2 mm` NPTH — grid **`120.50 × 62.00 mm`** | `4× M3×12 mm` **Nylon** | **`LED_HV` `(85.5, 22.0 mm)` visible in same window** |
| **`03B_Board3B_Control_Chopper`** | **`118.89 × 56.00 mm`** | `2.0 mm` | `4× Ø 3.2 mm` NPTH — grid **`108.97 × 47.00 mm`** | `4× M3×12 mm` **Nylon** | Directly below `3A` in Zone A (`≤ 10 cm` harness) |

---

## 3. Project `01_Board1_Control_Logic` — Detailed Layout Blueprint (`100 × 75 mm`)

**Owner:** Engineer A · **Domain:** `GND_LOGIC` ONLY · **Bottom SMDs (`6` parts):** `U4` (`SOP-8`), `D1–D5` (`5× SOT-23-3`) · **Target Via Budget:** **`≤ 18` open `0.8/2.0 mm` vias**.

### 3.1 Edge-by-Edge Connector Lock (Origin `(0, 0)` = Bottom-Left)
- **Left Edge (`X = 0`, Operator & Arm Face — Zone B):**
  - Top-Left (`Y = 48–66 mm`): **`J1_ARM` (`KF301-5P`)** — arm `I2C0` + shield termination (`P2`).
  - Mid-Left (`Y = 32–42 mm`): **`J4` (`B2B-XH-A`)** — Velostat grip input (leads straight into quiet analog block!).
  - Lower-Left (`Y = 18–28 mm`): **`J5` (`B2B-XH-A`)** — Therapist Foot Pedal (`OUMIK FS-1`).
- **Top Edge (`Y = 75 mm`, Operator Panel & Dual USB-C Face):**
  - Top-Center (`X = 35–65 mm`): **`U1` (`YD-ESP32-23 2022-V1.3`, `ESP32-S3-N16R8`) Dual USB-C end (`COM` + `USB`)** oriented flush to the **Top edge** (leave clearance for BOTH USB-C plugs!), while the **PCB antenna end overhangs/faces the Bottom edge (`Y = 0`)** over a clean copper-free keepout!
  - Top-Right (`X = 68–92 mm`): **`J_PANEL` (`B8B-XH-A` 8-Pin JST-XH)** + resistors `R_PWR, R_L1, R_L2, R6, R_L4, R_L5` lined up right behind pins `P1–P6`.
- **Bottom Edge (`Y = 0`, Power Entry & Bench Probes):**
  - Bottom-Left (`X = 12–26 mm`): **`J_5VIN` (`KF301-2P`)** → `D_OR1 (1N5819)` → `F_5V (RUEF110)` → `C_BULK5 (100 µF)`.
  - Bottom-Right (`X = 62–86 mm`): **`TP1–TP6`** test posts (`2.54 mm` row with silkscreen labels) + **`BZ1` / `Q1` / `D6`** safety buzzer corner.
- **Right Edge (`X = 100 mm`, Facing Board 2):**
  - Mid-Right (`Y = 22–52 mm`): **`J6` (`B10B-XH-A` 10-Pin JST-XH)** oriented with **Pin 1 at Top → Pin 10 at Bottom** (exact 1-for-1 mirror of Board 2 `J6_IN` so the `10-pin` ribbon runs straight with zero twist!). Place `R5` & `R19` (`10 kΩ` boot pull-downs) directly beside `J6` Pins `6 & 7`.

### 3.2 Zone Placement & Critical Routing Rules
1. **Zone 1C — ESD First-Hit (`J1_ARM`, `J4`, `J5`):**
   - Place Bottom-layer **`D1, D2, D3` (`BAT54S`)** within **`2–4 mm`** of `J1_ARM` Pins `3, 4, 5` on Bottom copper — **electrically BEFORE `R17/R18 (100 Ω)`**! Tie `D1–D3` Pin 1 straight into Bottom `GND_LOGIC` pour and Pin 2 via a thick `1.0 mm` rail directly to `C1 (10 µF)` / `+3.3V_LOGIC`.
   - Place Bottom-layer **`D4`** within `3 mm` of `J4 P2` and **`D5`** within `3 mm` of `J5 P1` (+ `C_DEAD 100 nF` & `R7 10 kΩ` right beside `J5`).
2. **Zone 1D — Quiet Velostat Analog Island (Middle-Left, `X = 10–36 mm, Y = 24–46 mm`):**
   - Compact linear flow on Bottom copper (zero vias inside the analog path!): `J4` → `D4` → `R3 (10 kΩ)` → **`U4` (`GS6002-SR` `SOP-8` on Bottom, `C4 100 nF < 3 mm` across `P8–P4`, unused Ch B `P5→GND_L, P6→P7` tied right at pads)** → `R4 (10 kΩ)` + `C6 (1 µF)` → `U3` (`ADS1115` `A0`).
   - Keep `BZ1`, `Q1`, and `J_PANEL` LED traces physically on the **opposite half** (`X > 60 mm`) away from `GRIP_RAW` / `GRIP_FILT`.
   - Ground `U3` unused inputs (`A1, A2, A3, ADDR`) directly into Bottom `GND_LOGIC` pour; place `C3 (100 nF) < 3 mm` from `U3 VDD–GND`.
3. **Zone 1B — `YD-ESP32-23 (2022-V1.3)` Verified Pin-Side Map (`2× 1×22`, `25.4 mm` Row Pitch):**
   - **Verified Hardware Layout (with Dual USB-C at TOP edge `Y = 75 mm`, Antenna at BOTTOM edge `Y = 0`):**
     - **Right Header Row (`H_U1A`, Top → Bottom):** `22:GND, 21:5Vin, 20:IO14(EN_K1), 19:IO13(ADS_RDY), 18:IO12(I2C1_SCL), 17:IO11(I2C1_SDA), 16:IO10(TCA_RST), 15:IO9(I2C0_SCL), 14:IO46(NC), 13:IO3(NC), 12:IO8(I2C0_SDA), 11:IO18(BZ_DRV), 10:IO17(LED_ARM), 9:IO16(CHOP_IN), 8:IO15(ESTOP_IN), 7:IO7(EN_K2), 6:IO6(SW_DEAD_IN), 5:IO5(CAN_RX), 4:IO4(CAN_TX), 3:RST(NC), 2:3V3, 1:3V3`.
     - **Left Header Row (`H_U1B`, Top → Bottom):** `22:GND, 21:GND, 20:IO19, 19:IO20, 18:IO21, 17:IO47, 16:IO48(RGB), 15:IO45, 14:IO0, 13:IO35, 12:IO36, 11:IO37, 10:IO38, 9:IO39(LED_COM), 8:IO40(LED_RDY), 7:IO41(LED_CHP), 6:IO42(LED_FLT), 5:IO2, 4:IO1, 3:RX(44), 2:TX(43), 1:GND`.
   - **Zero-Via Under-Board Routing Corridor:** Because `H_U1A` and `H_U1B` are **`25.4 mm`** apart, the entire `~23 mm`-wide zone directly underneath `U1` on Bottom copper is clear — route `IO6, 8, 9, 10, 11, 12, 13` straight left across this open corridor to `J1_ARM`, `U3`, and `J5` on Bottom copper, while `IO4, 5, 7, 14, 15, 16` exit straight right into `J6`!
   - **Factory `IN-OUT` Jumper (Already on `YD-ESP32-23`, Leave Untouched):** Ships open from factory to prevent USB→`5Vin` back-feed (USB already tested & Pin 20 = `GPIO14` confirmed!). Do not bridge it.
   - Place `C1 (10 µF)` and `C5 (100 nF)` **`< 3 mm`** from `U1` `3V3` & `GND` pins.
   - **Antenna Keepout:** Keep Bottom copper pour (`GND_LOGIC`) completely **pulled back `≥ 15 mm`** under the ESP32-S3 PCB antenna module (or let the antenna overhang the Bottom board edge by `~5 mm`).
4. **Routing Priority Order (Board 1):**
   1. Bottom ESD loops (`D1–D5` → `GND_LOGIC` & `C1`) and `U4/U3` quiet analog path (Bottom only, zero vias).
   2. Power backbone (`J_5VIN → D_OR1 → F_5V → C_BULK5 → U1 5V & J6 P1`, `1.5 mm` wide; `+3.3V_LOGIC` star branches `1.0 mm` wide).
   3. `I2C0` (`R17/R18`, `R1/R2`) and `I2C1` (`R14/R15`, `ADS_RDY`) on Bottom (`0.5 mm`).
   4. `J6` (`CAN_TX/RX`, `EN_K1/K2`, `ESTOP_IN`, `CHOP_IN`) and `J_PANEL` (`6×` LED resistors) — use Top-layer open-via bridges ONLY where tracks must cross.
   5. Pour **Bottom `GND_LOGIC` polygon** (`0.5 mm` clearance, thermal relief spokes `0.5 mm` on THT pins).

---

## 4. Project `02_Board2_Isolation_CAN` — Detailed Layout Blueprint (`77.81 × 70.00 mm`)

**Owner:** Engineer A · **Domains:** Left `GND_LOGIC` (`X = 0–42.5 mm`) | Right `GND_PWR` (`X = 47.5–90.0 mm`) · **Bottom SMD (`1` part):** `D_TVS` (`NUP2105L` `SOT-23-3`) · **Target Via Budget:** **`≤ 4–6` open `0.8/2.0 mm` vias**.

### 4.1 Exact Galvanic Barrier & 3-Segment Slot Coordinate Geometry
- **Center Spine:** `X = 45.0 mm`.
- **Mandatory Copper Keepout (`5.0 mm` wide):** **`X = 42.5 mm` to `X = 47.5 mm`**, full height **`Y = 0.0` to `70.0 mm`**, on **BOTH Top & Bottom Copper** (`0` traces, `0` pours, `0` vias, `0` mounting holes).
- **DIP Optocoupler Pad Coordinates:** Every optocoupler (`DIP-8` & `DIP-4`, `7.62 mm` row pitch) sits centered on `X = 45.0 mm`:
  - Left pin column (`GND_LOGIC`): **`X = 41.19 mm`**
  - Right pin column (`GND_PWR`): **`X = 48.81 mm`**
  - With `1.8 mm` wide pads (`±0.9 mm`), actual bare fiberglass gap between Left and Right copper edges = **`5.82 mm`** (`> 5.0 mm` keepout & **`> 4.0 mm` `IEC 60601-1 2 MOPP`**!).
- **LOCKED 3-Segment `2.0 mm` Non-Plated Milled Air Slots (Confirmed Supported by Metanoia):**
  - Mechanical/Outline cutout rectangles (`BoardOutLine` / `GKO`, `X = 44.0` to `46.0 mm`):
    - **Slot 1 — Top (`1 Mbps` CAN: `U_B1A + U_B1B`):** `Y = 43.0` to `65.0 mm` (`22.0 mm` long; `5.0 mm` solid top border)
    - **Rib 1 (Upper Solid FR-4 Bridge):** `Y = 38.5` to `43.0 mm` (`4.5 mm` solid FR-4, `8.0 mm` pour pullback!)
    - **Slot 2 — Middle (Control Outputs: `U_B2 + U_B7`):** `Y = 24.0` to `38.5 mm` (`14.5 mm` long)
    - **Rib 2 (Lower Solid FR-4 Bridge):** `Y = 19.5` to `24.0 mm` (`4.5 mm` solid FR-4, `8.0 mm` pour pullback!)
    - **Slot 3 — Bottom (Safety Inputs: `U_B3 + U_B4`):** `Y = 5.0` to `19.5 mm` (`14.5 mm` long; `5.0 mm` solid bottom border)
  - Add bold white Top-silkscreen dashed border lines at `X = 42.5 mm` and `X = 47.5 mm` labeled **`5kVrms GALVANIC BARRIER (5mm)`**.

### 4.2 Zero-Crossover Optocoupler Stack Order (Top → Bottom Along `X = 45.0 mm`)
Arranging the 6 optocouplers in the **exact pin sequence of `J6_IN` (`P1→P10`) and `J7` (`P1→P6`)** grouped cleanly over the 3 slot segments turns Board 2 into straight horizontal Bottom traces with almost zero vias:

| Stack Pos (Top → Bottom) | RefDes | Part & Orientation | Left Pins (`X = 41.19 mm`, `GND_LOGIC`) | Right Pins (`X = 48.81 mm`, `GND_PWR`) | Critical Local Parts (`< 3–5 mm`) |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **1 (Slot 1, `Y = 55–65 mm`)** | **`U_B1A`** | `6N137` (`DIP-8`, **0° Normal**) | `P2(A)←R_6N1`, `P3(K)=CAN_TX` | `P8/P7=+5V_PWR_BUS`, `P6=ISO_CAN_TX`, `P5=GND_PWR` | **`C_B1 (100 nF) < 3 mm`** across `P8–P5` (Right); `R_6N3 (470 Ω)` |
| **2 (Slot 1, `Y = 43.5–53.5 mm`)** | **`U_B1B`** | `6N137` (`DIP-8`, **180° Rotated!**) | **`P8/P7=+5V_LOGIC (J6 P1!)`**, `P6=CAN_RX`, `P5=GND_LOGIC` | `P2(A)←R_6N2`, `P3(K)=ISO_CAN_RX` | **`C_B2 (100 nF) < 3 mm`** across `P8–P5` (Left); **`R_6N4 (470 Ω)` to `+3.3V_LOGIC`** |
| **3 (Slot 2, `Y = 32–37.2 mm`)** | **`U_B2`** | `PC817C` (`DIP-4`, **0° Normal**) | `P1(A)←R_B1←EN_K1`, `P2(K)=GND_LOGIC` | `P4(C)=+12V_AUX`, `P3(E)=ISO_EN_K1` | `R_B1 (220 Ω)` Left |
| **4 (Slot 2, `Y = 24.8–30 mm`)** | **`U_B7`** | `PC817C` (`DIP-4`, **0° Normal**) | `P1(A)←R_B7←EN_K2`, `P2(K)=GND_LOGIC` | `P4(C)=+12V_AUX`, `P3(E)=ISO_EN_K2` | `R_B7 (220 Ω)` Left |
| **5 (Slot 3, `Y = 13–18.2 mm`)** | **`U_B3`** | `PC817C` (`DIP-4`, **180° Rotated!**) | `P4(C)=ESTOP_IN`, `P3(E)=GND_LOGIC` | `P1(A)←R_B2←ESTOP_12V_TAP`, `P2(K)=GND_PWR` | `R_B4 (10 kΩ)` Left; `R_B2 (2.2 kΩ)` Right |
| **6 (Slot 3, `Y = 5.8–11 mm`)** | **`U_B4`** | `PC817C` (`DIP-4`, **180° Rotated!**) | `P4(C)=CHOP_IN`, `P3(E)=GND_LOGIC` | `P1(A)←R_B3←+12V_AUX`, `P2(K)=CHOP_SINK` | `R_B5 (10 kΩ)` Left; `R_B3 (2.2 kΩ)` Right |

### 4.3 Edge-by-Edge Connector & High-Speed CAN Layout
- **Left Edge (`X = 0`, `GND_LOGIC`):** **`J6_IN` (`B10B-XH-A`)** centered vertically (`Y = 21–48.5 mm`, `P1` Top → `P10` Bottom) directly aligned with `U_B1A → U_B4`.
- **Top-Right Edge (`Y = 70 mm`, `X = 50–80.5 mm`, `GND_PWR` — Rear/Mast Exit):**
  - **`J_CAN1` & `J_CAN2` (`2× KF301-3P`)** placed side-by-side right at the edge (`P1: CAN_H`, `P2: CAN_L`, `P3: GND_PWR`).
  - **Bottom-Layer `D_TVS` (`NUP2105L` `SOT-23-3`)** placed **within `2–3 mm` of `J_CAN1/2` pads** (`P1: CAN_H`, `P2: CAN_L`, `P3: GND_PWR` straight into Bottom `GND_PWR` pour — **zero vias**!).
  - Strict inline CAN chain (zero stubs!): `J_CAN1/2` → **`D_TVS`** → **`JP1 + R_B6 (120 Ω)`** + `J_SNF (1×2)` → **`U_B5` (`MCP2551` `DIP-8`, `P8 RS → GND_PWR`, `C_B3 100 nF < 3 mm` across `P3–P2`)** → `U_B1A / U_B1B`.
  - Route `CAN_H` & `CAN_L` as a tight parallel pair (`0.5 mm` width, `0.5 mm` spacing, matched length within `2 mm`).
- **Right Edge (`X = 90 mm`, `GND_PWR`, Facing Board 3):**
  - Lower-Right (`Y = 12–29.5 mm`): **`J7` (`B6B-XH-A`)** aligned directly across from Board 3 `J7_B3`.
  - Mid-Right (`X = 71–86 mm, Y = 33–45 mm`): **`U_B6` (`L7805CV` `TO-220` vertical)** + `C_B5 (10 µF)`, `C_B6 (10 µF)`, `C_B4 (100 nF)` right beside `J7 P1 (+12V_AUX)` — leaves free airflow around `TO-220` (`~0.65 W`, warm to touch, no heatsink required).
- **Split Ground Pours (Bottom Copper ONLY — `8.0 mm` Rib Creepage Pullback!):**
  - Left Pour (`GND_LOGIC`): Strictly bounded inside `X = 1.0–41.0 mm` (pulled back `1.5 mm` from the `X = 42.5 mm` keepout edge!).
  - Right Pour (`GND_PWR`): Strictly bounded inside `X = 49.0–89.0 mm` (pulled back `1.5 mm` from the `X = 47.5 mm` keepout edge!).
  - **VERIFY:** `0` copper overlap, **`8.0 mm` bare FR-4 creepage** across both internal ribs & borders (`2×` medical `IEC 60601-1 2 MOPP`!) and `5.82 mm` pad-to-pad across the DIP optos!

---

## 5. Split Power Subsystem: `03A_Board3A_Power_Busbar` (`129.49 × 70.51 mm`) & `03B_Board3B_Control_Chopper` (`118.89 × 56.00 mm`)

**Owner:** Engineer B · **Domain:** `GND_PWR` ONLY · **100% Through-Hole (`0` SMDs!)** · **Why Split (Locked):** Separates `5.0 mm` / `12 AWG` `20 A` busbars & hot power hardware (`3A`) from `0.5–1.5 mm` `12 V` relay drivers & `TL431/LM393` comparator (`3B`), eliminating Metanoia Non-PTH via congestion, removing thermal drift from `TL431`, and enabling standalone `3B` desk bring-up!

### 5.1 Board `03A_Board3A_Power_Busbar` (`129.49 × 70.51 mm`) — High-Current Busbar, Precharge & Dump Stage
- **Top Edge (`Y = 30–55 mm`): Bottom-Only Reinforced `12 AWG` Busbar Highway:**
  1. **`T1`** (`HB9500SS-2P`, `P1: +48V_RAW`, `P2: GND_PWR`) → tap `J_3A_HV P1 (+48V_RAW)` **PRE-DIODE** directly at `T1 P1`!
  2. **`D_BLK`** (`MBRF30100CT` staggered `P2 +5 mm` fwd away from `HS_BLK` `44 × 24 mm`): tie `P1 + P3` on `+48V_RAW`, exit `P2` on `+48V_PRE_K1` (`5.0 mm` + `12 AWG`) → **`T2 P1`**.
  3. **`T2 P2 (+48V_BUS)`** → **`C_BUS1` & `C_BUS2`** (`2× 2200 µF / 100 V`, `5.0 mm` + `12 AWG` Bottom-only, ZERO vias on `+48V_BUS`!) + **`R_BLEED`** + **`LED_HV` / `R_HV`** (Top-Left under clear viewing window!) → **`T3` & `T4`**.
  4. **`GND_PWR` Main Trunk (`5.0 mm` + `12 AWG`):** `C_BUS1 (-)` ↔ `C_BUS2 (-)` on Bottom + open-air Top `12 AWG` `T`-bar (`4× Ø 4.0 / 2.2 mm` staple posts `G1–G4` in open fiberglass, zero copper under caps/heatsinks!).
- **Bottom Half (`Y = 0–30 mm`) of Board 3A:**
  - **Bottom-Left:** **`J_K2_SW` (`KF301-2P`)** + **`R_PRE` (`47 Ω / 10 W`, `1.6 mm` drill, raised `3–5 mm`, `≥ 10 mm` from `C_BUS1/2`)** + **`J_3A_HV` (`KF301-2P`: `P1=+48V_RAW, P2=+48V_BUS` Kelvin at `C_BUS1+`)**.
  - **Bottom-Center:** **`J_3A_CTRL` (`KF301-3P`: `P1=TOTEM_OUT, P2=GND_PWR` from `Q_CHOP S/C_BUS2-`, `P3=GND_PWR` Kelvin star straight to `C_BUS1-`)**.
  - **Bottom-Right:** **`R_G1 (22 Ω / 0.5 W)`** + **`R_G2 (10 kΩ)`** (MUST stay on `3A` for fail-safe OFF & $\zeta = 1.15$ damping!) → **`Q_CHOP` (`IRF540N`, mica-insulated `HS_CHOP 22×14 mm`)** → **`D_FW` (`HER308/SR3100`)** + **`J_DUMP` (`KF301-2P`)** (`3.0 mm` bare Bottom copper, ZERO vias!).

### 5.2 Board `03B_Board3B_Control_Chopper` (`118.89 × 56.00 mm`) — `12 V` Aux, E-Stop, Relay Drivers & Chopper Brain
- **All Traces `0.5 – 1.5 mm` ONLY (ZERO `5.0 mm` busbars, ZERO `20 A` currents!):**
  - **Top Edge (Faces Board 3A, `≤ 10 cm` harness):** **`J_3B_HV` (`KF301-2P`)** + **`C_48IN (100 nF / 100 V)`** (`< 5 mm` from `P1`) + **`J_3B_CTRL` (`KF301-3P`: `P1=TOTEM_OUT, P2=GND_PWR, P3=GND_SENSE`)** aligned 1-for-1 directly below Board 3A's `J_3A_HV` & `J_3A_CTRL`!
  - **Left Edge (Faces Board 2):** **`J7_B3` (`B6B-XH-A`)** aligned 1-for-1 with Board 2 `J7`.
  - **Left-Center:** **`U_P1` (`XL7015_V2`, verified `44.0 × 16.0 mm` / `40.0 × 12.0 mm` THT)** + `C_AUX1/2` (unobstructed trimpot for `12.00 V` adjustment).
  - **Bottom-Left Edge:** **`J_ESTOP`**, **`J_K1_COIL`**, **`J_K2_COIL`** (`3× KF301-2P`) + `Q_K1 (TIP122)`, `Q_K2 (BD139)`, `D_FLY1/2`, `R_P1–R_P4`.
  - **Right Half (Quiet Analog Kelvin Zone — `GND_SENSE` isolated from `GND_PWR` on `3B`!):** `R_S1/R_S2` (`2× 100 kΩ`) → `V_SENSE` (+ labeled **`TP_VSENSE`** test post!) → `R_S3/R_S4` (`8.2 kΩ + 1.5 kΩ`) + `C_S1 (4.7 nF)` → `U_P3` (`TL431CLP`, wide `2.54 mm` pitch) + `C_REF (DNP!)` → `U_P4` (`LM393P` DIP-8 socket) + `C_P2` + `R_HYS (1 MΩ)` + `R_PU1 (2.2 kΩ)` → `Q_DRV1/2 (BD139/BD140)` + `C_DRV1/2` → `J_3B_CTRL P1 (TOTEM_OUT)`.

*(Keep all `3A` and `3B` busbar solder-mask open strips, `12 AWG` solid copper wire rules, `≥ 1.5 mm` `48 V` spacing, `M3 × 12 mm` nylon standoffs, and `Q_CHOP` mica insulation rules identical to Section 1.2 & 5.4!)*

### 5.4 Board 3 Mandatory 3D Mechanical & Thermal Keepout Table

| RefDes | Component | Reserved PCB Keepout (`W × D`) | Height Above PCB | Thermal / Clear-Space Rule |
| :--- | :--- | :---: | :---: | :--- |
| **`D_BLK + HS_BLK`** | `MBRF30100CT` on **`40×30×20 mm`** large heatsink (`6.5–12 W` continuous!) | **`44 × 24 mm`** | `~42 mm` | `≥ 20 mm` open overhead airflow; isolated `TO-220F` body w/ `HY510` paste *(do NOT shrink to `20×15×10 mm`!)* |
| **`Q_CHOP + HS_CHOP`** | `IRF540NPBF` on **verified `20×15×10 mm`** heatsink (`~0.58 W` → `+15 °C`) | **`22 × 14 mm`** *(verified!)* | **`~22 mm`** | **Mica pad + nylon bushing mandatory**; `≥ 5 mm` clear of `D_FW` & `C_BUS2` |
| **`R_PRE`** | `47 Ω / 10 W` ceramic cement (`48 mm` body) | **`58 × 14 mm`** *(verified)* | `~18 mm` | **`1.35 mm` drill / `2.80 mm` pad** for **`1.0 mm` round leads** (`52 mm` pitch); raise `3–5 mm`, `≥ 10 mm` clear of `C_BUS1/2` |
| **`C_BUS1, C_BUS2`** | `2× 2200 µF / 100 V` SHDR radial cans | **`2× Ø 24 mm`** *(verified `Ø 22 mm`, `24.66 mm` ctr)* | **`40 mm`** *(verified)* | **`10.0 mm` pitch, `2.00 mm` drill / `4.20 mm` pad**; `2.66 mm` air gap between cans |
| **`U_P1`** | `XL7015_V2` `80 V` buck module (`41.02 × 12.95 mm` THT) | **`46 × 18 mm`** *(verified)* | `~14 mm` | Verified on live Board 3B (`VIN+/VOUT+` top edge, `GND` bottom edge); unobstructed trimpot access |
| **`T1–T4`** | `4× HB9500SS-2P` (`30 A`, `2.4 mm` flat brass tabs) | **`4× 22 × 16 mm`** | `~18 mm` | `9.5 mm` pitch; **`1.30 × 2.80 mm` oval slots / `4.20 × 2.60 mm` oval pads** (`0.65–0.70 mm` ring!) |

---

## 6. Footprint Verification Gate (`5` Locked · `1` Pending Purchase)

| # | Board | RefDes & Part | Locked Layout Footprint & Drill Spec | Remaining Check Before Final Gerbers | Status |
| :-: | :-: | :--- | :--- | :--- | :---: |
| **1** | **B1** | **`U1` (`YD-ESP32-23 2022-V1.3`, `N16R8`)** | `2× 1×22` (`2.54 mm`), **`25.4 mm` row pitch**, dual USB-C (`COM`+`USB`), Pin 20 = `GPIO14` confirmed, USB tested, `IN-OUT` left open | None — footprint 100% locked! | **`VERIFIED`** |
| **2** | **B1** | **`U3` (`ADS1115` Module)** | `1×10` (`2.54 mm` female header), verified standard pin order (`VDD, GND, SCL, SDA, ADDR, ALRT, A0–A3`) | None — footprint locked! | **`VERIFIED`** |
| **3** | **B3** | **`C_BUS1, C_BUS2` (`2200 µF / 100 V`)** | **`Ø 22 mm` × `40 mm` H**, **`10.0 mm` pitch**, **`2.2 mm` drill / `4.5 mm` pad** (`~2 mm` wide leads) | None — footprint locked! | **`VERIFIED`** |
| **4** | **B3** | **`R_PRE` (`47 Ω / 10 W` Ceramic)** | **`48 mm` body**, **`56–58 mm` bent pitch**, **`1.6 mm` drill / `3.2 mm` pad** (`1.0×1.0 mm` sq lead → `1.41 mm` diag) | None — footprint locked! | **`VERIFIED`** |
| **5** | **B3** | **`T1–T4` (`HB9500SS-9.5-2P`)** | **`9.5 mm` pitch**, **`~2.4 mm` flat brass tab**, **`2.8 mm` round drill / `5.2 mm` pad** (`4.3 mm` inter-pad gap!) | None — drill fits `2.4×0.8 mm` (`2.53 mm` diag) cleanly! | **`VERIFIED`** |
| **6** | **B3** | **`U_P1` (`XL7015_V2` Module)** | **`44.0 × 16.0 mm`** outer PCB (`46 × 18 mm` keepout), verified **`40.0 × 12.0 mm`** 4-corner hole centers | Confirm corner pin polarity (`IN+/IN-`, `OUT+/OUT-`) before swapping footprint & pre-trim to `12.00 V` | **`DIMS VERIFIED`** |

*(Also verify `HS_BLK` large `40×30×20 mm` heatsink fits our `44×24 mm` keepout for `D_BLK`, and DMM-check TO-92 pinouts on `Q1` `2N2222A` & `U_P3` `TL431CLP` before soldering!)*

---

## 7. Mandatory Metanoia Assembly Sequence & Pre-Gerber Sign-Off Checklist

### 7.1 Strict 6-Step Assembly Order (Bottom-SMD Non-PTH Boards)
1. **Step 1 — Bottom SMDs FIRST:** Deliver bare PCBs to Metanoia (or mobile shop) to solder the **7 Bottom SMDs** (`B1: U4, D1–D5`; `B2: D_TVS`) while the boards are completely flat with zero THT legs obstructing hot air.
2. **Step 2 — Mount `M3 × 12 mm` Nylon Standoffs Immediately:** Bolt all 4 nylon standoffs onto each board *before* bench handling so Bottom SMDs sit `> 10 mm` off the work surface.
3. **Step 3 — DMM Beep-Test Every Manual Via:** Confirm `0 Ω` Top-to-Bottom continuity on every Metanoia manual solder via before populating THT parts.
4. **Step 4 — Populate THT Parts & Board 3 Bare `12 AWG` Busbar:** Solder IC sockets, headers, resistors/caps, terminals, heatsinks (`HY510` paste on `D_BLK`, **mica + nylon bushing** on `Q_CHOP`), and flood-solder the bare **`12 AWG` copper wire** along Board 3's exposed Bottom busbar strips. Leave **`C_REF` UNPOPULATED (`DNP`)**!
5. **Step 5 — Mandatory IPA Flux Wash (Board 2):** Scrub both sides of Board 2's `5.0 mm` isolation strip thoroughly with `99%` isopropyl alcohol to remove all conductive flux residue.
6. **Step 6 — Pre-Power DMM Safety Gate:** Verify `GND_LOGIC ↔ GND_PWR = OL`, `Q_CHOP Tab ↔ Heatsink = OL`, and pre-trim `XL7015` to **`12.00 V`** standalone before plugging in `J6` or `J7`.

### 7.2 Pre-Gerber EasyEDA Pro DRC & Visual Audit Checklist
- [ ] **Metanoia DRC Pass:** `0` DRC errors with min trace `0.4 mm` (`0.5 mm` target), min clearance `0.4 mm` (`0.5 mm` target, `≥ 1.5–2.0 mm` on `48 V`), min via `0.8 / 2.0 mm`, hole-to-hole `≥ 0.6 mm`.
- [ ] **CRITICAL Top-Layer-Only Visual Check (All 3 Boards):** Hide Bottom copper; confirm **ZERO Top traces terminate on any THT component pad** — every Top trace starts and ends ONLY at an open `0.8/2.0 mm` via placed **`≥ 3.0 mm`** outside every plastic body!
- [ ] **Bottom-Only Ground Pours:** Confirm `GND_LOGIC` / `GND_PWR` pours exist on Bottom copper ONLY (zero orphaned Top copper islands).
- [ ] **Bottom SMD Footprint Mirror & Polarity Check:** Confirm `U4` (`GS6002-SR`), `D1–D5` (`BAT54S`), and `D_TVS` (`NUP2105L`) are flipped cleanly onto Bottom Layer with Pin-1 dots silkscreened on Bottom Silkscreen.
- [ ] **Board 1 `YD-ESP32-23` & Analog Audit:** `25.4 mm` row pitch verified; dual USB-C (`COM`+`USB`) edge clearance clear; **zero Top traces crossing `U1`** (use `23 mm` Bottom corridor!); copper-free keepout under antenna; `D1–D5` `< 4 mm` from `J1_ARM/J4/J5` before `R17/R18`; `U4` Ch B tied (`P5→GND_L, P6→P7`); factory `IN-OUT` jumper left untouched.
- [ ] **Board 2 Barrier & 3-Segment `2.0 mm` Slots Audit:** Zero copper between `X = 42.5–47.5 mm` on BOTH layers (`8.0 mm` pour pullback at `2× 4.5 mm` ribs + `5.0 mm` borders); **three `2.0 mm` non-plated milled air slots** on `BoardOutLine` (`Y = 43–65`, `24–38.5`, `5–19.5 mm`); `U_B1B` `P8/P7 → +5V_LOGIC` (`J6_IN P1`); `D_TVS` inline `< 3 mm` from `J_CAN1/2`.
- [ ] **Board 3 Busbar, Drills & Kelvin Audit:** `+48V` / `GND_PWR` main busbars 100% on Bottom copper (**`5.0 mm` wide**) with **Bottom Solder Mask OPEN** polygons + continuous bare **`12 AWG` (`4 mm²`) solid copper wire** and **ZERO vias** (`CHOP_DRAIN` = `3.0 mm` bare, `PRE_RES_IN` = `1.5 mm` bare, no wire needed); `C_BUS1/2` drill = `2.2 mm` (`4.5 mm` pad); `R_PRE` drill = `1.6 mm` (`3.2 mm` pad); `T1–T4` drill = **`2.8 mm` (`5.2 mm` pad)**; `D_BLK` `P1+P3` tied (`44×24 mm` large heatsink); `Q_CHOP` (`22×14 mm` verified `20×15×10 mm` mica heatsink); `XL7015 IN+` tapped pre-diode at `T1 P1`; `R_S1` & `R_S4/C_S1` dedicated Kelvin traces to `C_BUS1 + / -`; `C_REF` silkscreened **`DNP`**.
- [ ] **Final Purchase Check Closed (`XL7015_V2` 4-hole X/Y spacing once purchased)** before sending final Gerbers to Metanoia!
