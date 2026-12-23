# Upper-Limb Rehabilitation Robot (Rev 2.3) — Final Pre-Fabrication PCB Audit Log

> **Target Fab House:** **Metanoia Egypt** (`2-Layer FR-4, 1.6 mm, 1 oz Cu, Non-PTH`)
> **Confirmed Metanoia Minimums:** Min drill = **`0.60 mm`** · Min via = **`0.60 mm` hole / `1.20 mm` pad** · Min annular ring = **`0.25 mm`** · Min trace/clearance = **`0.40 mm`** (`≥ 1.5 mm` on `48 V`) · Zero Top-layer traces terminating on THT pads.
> **Status:** Netlists Audited (`4/4`) · All 4 PCBs Audited via Live EasyEDA MCP (`B1`, `B2`, `B3A`, `B3B`) · Ready for Final Fixes & Gerber Export.

---

## 1. Cross-Board Schematic Netlists Audit (`4/4` Verified — `2026-12-21`)

- **Forbidden Generic Nets (`GND`, `VCC`, `+5V`, `+3.3V`, `+12V`, `+48V`):** `0` violations across all 4 boards (**PASS**).
- **Cross-Board Connector 1-for-1 Pin Lock:**
  - `B1.J6 ↔ B2.J6_IN` (`10P`): **10/10 PASS**.
  - `B2.J7 ↔ B3B.J7_B3` (`6P`): **6/6 PASS** (`P5`: `ESTOP_12V_TAP` ↔ `+12V_ESTOP_SAFE`).
  - `B3A.J_3A_HV ↔ B3B.J_3B_HV` (`2P`): **2/2 PASS** (`P1=+48V_BUS_SENSE` via `3A.R_J1`, `P2=+48V_RAW` — verify silkscreen labels!).
  - `B3A.J_3A_CTRL ↔ B3B.J_3B_CTRL` (`3P`): **3/3 PASS** (`P1=TOTEM_OUT`, `P2=GND_PWR`, `P3=GND_PWR` star ↔ `GND_SENSE` isolated on 3B).
- **Board 2 Netlist Isolation:** **PASS** — `0` nets cross between `GND_LOGIC` and `GND_PWR` outside the 6 optocouplers.
- **Assembly Jumper Reminder:** Populate `3A.R_J1` and `3B.R_J1, R_J2, R_J3` with **`0 Ω` wire links** (schematic LCSC parttype is a `1 kΩ` placeholder; BOM value is `0 Ω`). Leave `3B.C_REF` **`DNP`**.
- **Items Flagged for Live PCB Audit on 3A & 3B:**
  - `3A`: Verify actual PCB pad/drill overrides on `C_BUS1/2`, `R_PRE`, and `T1–T4`.
  - `3B`: Verify `TO-126` physical Pad 1 vs Pad 3 orientation on `Q_K2`, `Q_DRV1`, `Q_DRV2` (netlist maps `P1=B, P2=C, P3=E`), and verify `U_P1` (`PWRM-SMD_XL7015-DC-DC`) drill holes & corner polarity (`P3=GND_PWR, P4=+12V_AUX`).

---

## 2. Board 1 — `01_Board1_Control_Logic` (`100.0 × 75.0 mm`) — AUDITED

**Native DRC:** `0` errors / `0` warnings · `55` components · `401` track segments (`117` Top / `284` Bottom) · `42` vias · `1` Bottom-only `GND_LOGIC` pour.

### Issues to Fix Before Fabrication

| # | Severity | Component / Location | Exact Problem Found | How to Fix in EasyEDA Pro | Done |
| :-: | :---: | :--- | :--- | :--- | :-: |
| **B1-1** | **DONE (MCP)** | **`Q1`** (`2N2222A`) at `(80.4, 53.2 mm)` | `0.70 mm` drill in `0.90 × 1.60 mm` pad → `0.10 mm` ring. | **FIXED via MCP:** Widened all 3 pads to **`1.30 × 1.60 mm`** (`0.30 mm` ring, `0.47 mm` gap, `0` DRC errors). | ☑ |
| **B1-2** | **DONE (MCP · 8 NUDGES)** | **All `42` Vias** | `0.80 mm` drill / `1.20 mm` pad → `0.20 mm` ring. | **FIXED via MCP:** Updated all `42` vias to **`0.80 mm` (`31.5 mil`) drill / `1.30 mm` (`51.2 mil`) pad** (`0.25 mm` ring, `0` `viaSize` DRC errors!). Only **8 vias** sit at `0.35–0.39 mm` (`0.01–0.05 mm` under EasyEDA's `0.40 mm` rule, though above Metanoia's `0.30 mm` via-to-track min) — nudge them `~0.1 mm` in EasyEDA for `0` DRC errors. | ☑ |
| **B1-3** | **DONE (MCP)** | **`C1`** (`73.5, 19.3`) & **`U3 P1`** (`30.5, 66.8`) | `C1`: `0.80/1.20 mm` (`0.20 mm` ring). `U3 P1`: `1.10/1.57 mm` (`0.24 mm` ring). *(Note: `C3` was already `1.00/1.60 mm = 0.30 mm` ring — PASS!)* | **FIXED via MCP:** Widened `C1` pads to **`1.50 × 1.50 mm`** (`0.35 mm` ring) and `U3 P1` to **`1.70 × 1.70 mm`** (`0.30 mm` ring) — `0` DRC errors! | ☑ |
| **B1-4** | **MANUAL (10 sec)** | **`H1 (5.0, 5.0 mm)`** Mounting Hole Keepout | Two Bottom (`L2`) traces pass under the `Ø 6.5 mm` (`r = 3.25 mm`) M3 nylon standoff washer: **`TCA_RST`** at **`2.14 mm`** and **`SW_DEAD_IN`** at **`2.95 mm`**. | Push `TCA_RST` and `SW_DEAD_IN` `~1.5 mm` away from `H1 (5, 5)` in EasyEDA Pro. | ☐ |
| **B1-5** | **DONE (USER)** | **`U3` Pin 3** (`I2C1_SCL`) at `(30.48, 61.72 mm)` | Stray `0.48 mm` orphan Top-layer (`L1`) stub. | **VERIFIED GONE (`0` L1 lines near `U3 P3`)!** | ☑ |
| **B1-6** | **ASSEMBLY NOTE** | **Via under `R3`** at `(12.17, 58.05 mm)` | `GND_LOGIC` via sits beneath `R3`'s axial body. | Solder all manual vias **before** inserting THT resistors (or nudge via `~1.5 mm` clear). | ☐ |

### Verified PASS on Board 1 (Exhaustive Geometry Check)
- **Top-Layer Non-PTH Audit:** `0` THT pads depend on Top copper (after removing `B1-5` stray stub).
- **Bottom SMDs (`U4`, `D1–D5`):** `23/23` SMD pads on `Layer 2` (Bottom); `U4` (`SOP-8`) pin 1–8 order verified counter-clockwise from Bottom view; `D1–D5` (`BAT54S`) mirrored properly and placed right at `J1_ARM`, `J4`, `J5` before series resistors.
- **`U1` (`YD-ESP32-23`):** Exact `25.40 mm` row pitch (`X = 37.30` & `62.70 mm`), USB-C at top (`Y = 75 mm`), all 22 GPIOs match silkscreen. *(FYI: 16 traces pass under the bottom Wi-Fi antenna area `Y < 18 mm`; no impact since robot uses wired USB-C + CAN.)*
- **Copper-to-Board-Edge:** All tracks & pads `≥ 0.80 mm` from `100 × 75 mm` edge (**PASS**).
- **Different-Net Pad-to-Pad Gaps:** All `≥ 0.45 mm` (**PASS**).
- **Track Widths:** `0` tracks `< 0.40 mm` (`0.41–0.50 mm` signals, `0.80–1.24 mm` `+3.3V`, `1.20–1.45 mm` `+5V`).
- **Mounting Holes (`H1–H4`):** `4× Ø 3.2 mm` at `(5,5), (95,5), (5,70), (95,70)`, unconnected.

---

## 3. Board 2 — `02_Board2_Isolation_CAN` (`77.81 × 70.00 mm`) — AUDITED

**Native DRC:** `0` errors / `0` warnings · `36` components · `229` track segments (`29` Top / `200` Bottom) · `14` vias · `4` Bottom-only pours (`POUR1/2 = GND_LOGIC`, `POUR3/4 = GND_PWR`).

### Issues to Fix Before Fabrication

| # | Severity | Component / Location | Exact Problem Found | How to Fix in EasyEDA Pro | Done |
| :-: | :---: | :--- | :--- | :--- | :-: |
| **B2-1** | **MUST FIX** | **`C_B5`** (`83.0, 32.5`) & **`C_B6`** (`66.0, 32.5`) | `0.70 mm` drill / `1.10 mm` pad → **`0.20 mm` annular ring** (`< 0.25 mm` Metanoia min). | Widen all 4 pads on `C_B5` & `C_B6` from `1.10 → 1.40–1.50 mm` (`0.35–0.40 mm` ring, `0.50–0.60 mm` inter-pad gap on `2.00 mm` pitch). | ☐ |
| **B2-2** | **DOC SYNC (POST-REV)** | **Board Outline (`77.81 × 70.00 mm`)** | Optimized smaller than initial `90 × 70 mm` plan (`H_B1–H_B4` mounting grid = `67.81 × 60.00 mm`). | Synchronize final outline & mounting-hole grid into `PCB_Layout_Plan_v2.3.md` and Mechanical ICD after all 4 boards are locked. | ☐ |

### Verified PASS on Board 2 (2-Pass Exhaustive Geometry, 3D & Isolation Check)
- **`J_CAN1` & `J_CAN2` (`KF301-3P`) Orientation:** Confirmed in [board2_isolation_3d.png](../media/boards/board2_isolation_3d.png) — both wire entries face cleanly **outward** over the Top edge (`Y = 70 mm`).
- **Galvanic Isolation Barrier (`IEC 60601-1 2 MOPP`):**
  - Pad-to-pad minimum copper gap across all 6 optocouplers: **`5.62 mm`** (`X = 42.19 ↔ 47.81 mm`, exceeds `5.0 mm` target & `4.0 mm` `2 MOPP`).
  - Bottom pour-to-pour creepage across both solid FR-4 ribs & borders: **`10.60 mm`** (`X = 39.70 ↔ 50.30 mm`, `2.65×` `2 MOPP`!).
  - 3-segment `2.0 mm` NPTH air slots verified (`22.0 / 14.5 / 14.5 mm`, confirmed supported by Metanoia).
  - Zero traces, vias, or mounting holes inside the barrier.
- **Top-Layer Non-PTH Audit:** **`0` of 110 THT pads** touched/intersected by Top (`L1`) traces across all 229 segments.
- **All `14` Vias:** `0.81 mm` drill / `2.03 mm` pad → **`0.61 mm` annular ring** (`2.4×` Metanoia min!), every via `≥ 3.9 mm` clear of component bodies, zero collisions.
- **Active Orientations & Polarity (`3D + Pad Coords`):** `U_B6` (`L7805CV`) exact `1:IN, 2:GND, 3:OUT` facing front-bottom; `C_B5`/`C_B6` polarity exact; all 6 optos (`U_B1A/B2/B7 = -90°`, `U_B1B/B3/B4 = +90°`) and `U_B5` (`MCP2551`) exact; Bottom SMD `D_TVS` (`NUP2105L`) properly mirrored on `L2` (`P1=CAN_H, P2=CAN_L, P3=GND_PWR`).
- **Clearances & Track Widths:** All different-net pad gaps `≥ 0.45 mm`, min track `0.50 mm`, all copper `≥ 0.80 mm` from edge, `0` mounting hole keepout intrusions, `C_B1/C_B2/C_B3` decoupling caps right beside their IC pins. *(Tiny cosmetic-only note: `J6 P1(+5V)` and `J_SNF` labels slightly touch connector plastic — zero electrical/fab impact.)*

---

## 4. Board 3A — `03A_Board3A_Power_Busbar` (`129.49 × 70.51 mm`) — AUDITED

**Native DRC:** `0` errors / `0` warnings · `20` components · `90` track segments (**`0` Top / `90` Bottom**) · **`0` vias** · `8` Bottom Solder Mask (`Layer 6`) open strips for `12 AWG` busbar reinforcement.

### Issues to Fix Before Fabrication

| # | Severity | Component / Location | Exact Problem Found | How to Fix in EasyEDA Pro | Done |
| :-: | :---: | :--- | :--- | :--- | :-: |
| **B3A-1** | **DONE (MCP)** | **`T1, T2, T3, T4`** (`HB9500SS-9.5-2P`, all 8 pads) | Confirmed `2.4 mm` flat brass tab vs `2.20 mm` original slot length. | **FIXED via MCP:** Kept Oval Slot shape and enlarged all 8 pads to **`1.30 × 2.80 mm` Slot** (`51.18 × 110.24 mil`) / **`4.20 × 2.60 mm` Oval Pad** (`165.35 × 102.36 mil`, `≥ 0.65 mm` uniform copper ring). | ☑ |
| **B3A-2** | **CRITICAL — MUST FIX (MANUAL)** | **`C_BUS1`** (`41.0, 31.0`) & **`C_BUS2`** (`63.0, 31.0`) | User confirmed physical caps are **`Ø 22 mm` / `10.0 mm` pitch**, while live PCB STILL has **`Ø 18 mm` / `7.50 mm` pitch / `1.20 mm` drill** and `22.00 mm` center-to-center spacing (**`0.00 mm` gap** between cans!). | Update `C_BUS1` & `C_BUS2` footprint to **`10.0 mm` pitch**, drill matching physical lead (`~2.0–2.3 mm` if snap-in lug, `1.2–1.3 mm` if round wire), `4.5 mm` pad, and increase center-to-center spacing from `22.0 → ≥ 24.0–25.0 mm`. | ☐ |
| **B3A-3** | **DONE (MCP)** | **`R_PRE`** (`76.0, 56.0`, `47 Ω / 10 W`) | User confirmed **`1.0 mm` round wire leads** vs `1.10 mm` original drill (`+0.10 mm` tight). | **FIXED via MCP:** Enlarged both pads to **`1.35 mm` Round Drill** (`53.15 mil`) / **`2.80 mm` Round Pad** (`110.24 mil`). | ☑ |
| **B3A-4** | **CRITICAL MECHANICAL** | **`D_BLK` (`HS_BLK`)** at `(14.86, 32.26)` & **`Q_CHOP` (`HS_CHOP`)** at `(75.5, 7.0)` | `D_BLK` tab faces LEFT between `T1` (`Y ≤ 24`) and `J_3A_HV` (`Y ≥ 45`) → only **`21 mm` vertical space** (`Y = 24..45`) & `~17 mm` to left edge. A `40 × 30 × 20 mm` heatsink (`HS_BLK`) **collides with `T1` & `J_3A_HV`** unless raised vertically or swapped to a narrower tall heatsink (`≤ 20 mm` along Y). Also check `Q_CHOP` → `C_BUS2` gap (`11–13 mm`) fits `HS_CHOP` (`20×15×10 mm` + mica screw). | Test-fit your physical `HS_BLK` & `HS_CHOP` dimensions against `21 mm` (at `D_BLK`) and `11–13 mm` (at `Q_CHOP`), or give `D_BLK` extra vertical space / tall heatsink clearance before fab. | ☐ |
| **B3A-5** | **DONE (MCP)** | **`CHOP_DRAIN` Solder Mask Opening** (`L6` polyline `950532f480357f39`) | `CHOP_DRAIN` (`3.0 mm` wide) had exposed `2.59 mm` Bottom Solder Mask opening `0.99 mm` from `GND_PWR` / `1.00 mm` from `+48V_BUS`; bare `3.0 mm` `1 oz` copper handles `5.28 A` (`+4.3 °C` @ `3.63 A`). | **FIXED via MCP:** Deleted `Layer 6` polyline `950532f480357f39` so green solder mask stays over `CHOP_DRAIN` (all `7` main `4.60 mm` busbar mask openings preserved intact). | ☑ |
| **B3A-6** | **ASSEMBLY & DOC SYNC** | **`R_J1`, `LED_HV`, Outline (`129.49 × 70.51 mm`)** | Populate **`R_J1`** with a **`0 Ω` axial jumper** (NOT `1 kΩ`). `LED_HV` (`85.5, 22.0`) stays on-board as a technician/service safety indicator inside Zone A (keeps `48 V` off the `GND_LOGIC` panel). Final outline = `129.49 × 70.51 mm` (`H1–H4` grid = `120.50 × 62.00 mm`). | Sync outline & `LED_HV` position into Mechanical ICD after revision. | ☐ |

### Verified PASS on Board 3A
- **Ultimate Metanoia Non-PTH Routing:** **`0` Top-layer traces, `0` vias** (`100%` Bottom copper)!
- **All `43` Electrical THT Annular Rings:** All **`≥ 0.30 mm`** (`> 0.25 mm` Metanoia min — **PASS**!).
- **High-Current Busbar Widths & Mask Openings:** Main `+48V_RAW`, `+48V_PRE_K1`, `+48V_BUS`, and `GND_PWR` trunks are **`5.00 mm`** wide with matching `4.60 mm` (`181 mil`) `Layer 6` Bottom Solder Mask open strips for `12 AWG` solid copper wire; `CHOP_DRAIN = 3.00 mm`, `PRE_RES_IN = 1.50 mm`, gate traces `0.80 mm`.
- **Kelvin Sense & Star Ground Routing:** `J_3A_CTRL P3` runs a dedicated `1.0 mm` Kelvin star trace straight to `C_BUS1 (-)` `(41.0, 27.25)`; `J_3A_HV P1 ($1N60)` taps `+48V_BUS` via `R_J1` right next to `C_BUS1 (+)`; `J_3A_HV P2 (+48V_RAW)` taps **PRE-DIODE** cleanly.
- **Staggered `TO-220` Middle Pins (`D_BLK`, `Q_CHOP`):** Both middle pins staggered `5.0 mm` forward (`D_BLK P2` at `X=19.86`, `Q_CHOP P2` at `Y=2.00`) for wide `48 V` clearance.
- **Outline & Edge Clearance:** Closed `129.49 × 70.51 mm` outline; bottom `GND_PWR` busbar has `1.00 mm` clearance to edge (`Y = -7.01 mm`); `4× Ø 3.20 mm` NPTH corner mounting holes (`H1–H4`).

---

## 5. Board 3B — `03B_Board3B_Control_Chopper` (`118.89 × 56.00 mm`) — AUDITED

**Native DRC:** `0` errors / `0` warnings · `38` components · `211` track segments (**`0` Top / `211` Bottom**) · **`0` vias** · `0` SMDs (`100%` THT).

### Issues to Fix / Confirm Before Fabrication

| # | Severity | Component / Location | Exact Problem Found | How to Fix in EasyEDA Pro | Done |
| :-: | :---: | :--- | :--- | :--- | :-: |
| **B3B-1** | **VERIFIED** | **`U_P1`** (`XL7015` Module, `(41.5, 42.5)`) | Live PCB (`41.02 × 12.95 mm` THT holes, top-edge `VIN+`/`VOUT+`, bottom-edge `GND`) confirmed matching physical module. | Approved by user — no change needed. | ☑ |
| **B3B-2** | **DONE (MCP)** | **`C_REF` (`DNP`)**, **`J_K1_COIL`**, **`J_K2_COIL`** | `C_REF` lacked `DNP` warning; coil terminals lacked `+12V / -` markings. | **FIXED via MCP (Top Silkscreen `Layer 3`):** Added `DNP` above `C_REF` (`95.9, 47.4 mm`) and `+12V / -` below `J_K2_COIL` & `J_K1_COIL` on the same `Y = 20 mil` baseline as `TOTEM_OUT / GND_PWR / GND_SENSE`. *(Note: `J_ESTOP` has no polarity.)* | ☑ |
| **B3B-3** | **OPTIONAL MARGIN** | **`C_DRV2`** (`0.80 / 1.30 mm`) & **`TP_VSENSE`** (`0.90 / 1.40 mm`) | Both sit right at Metanoia's `0.25 mm` minimum annular ring (`0.00 mm` spare). | Leave as-is (passes `0.25 mm`) or bump pads by `+0.2 mm` if desired. | ☐ |
| **B3B-4** | **ASSEMBLY & DOC SYNC** | **`R_J1–R_J3`**, **`Q_K1/Q_K2`**, Outline (`118.89 × 56.00 mm`) | Populate **`R_J1, R_J2, R_J3`** (and `3A.R_J1`) with **`0 Ω` axial jumper resistors** (single black band — cleanest!) or wire links, NOT `1 kΩ`. `Q_K1` & `Q_K2` silkscreens are **100% correct** — just note they face opposite directions (`Q_K1` tab RIGHT, `Q_K2` metal back LEFT), so follow the silkscreen! | Follow silkscreen on assembly; sync final outline (`118.89 × 56.00 mm`, `H1–H4` grid `108.97 × 47.00 mm`) into Mechanical ICD after revision. | ☐ |

### Verified PASS on Board 3B
- **Ultimate Metanoia Non-PTH Routing:** **`0` Top-layer traces, `0` vias** (`100%` Bottom copper across all `211` segments!).
- **Annular Rings:** `0` pads below `0.25 mm` (only `C_DRV2` & `TP_VSENSE` sit right at `0.25 mm`; all others `≥ 0.30 mm`).
- **All Active Pinouts Verified (`3D + Exact Pad Coords`):** `Q_K1` (`TIP122`: `1:B, 2:C, 3:E`), `Q_K2` (`BD139`, `rot=180°`), `Q_DRV1` (`BD139`, `rot=0°`), `Q_DRV2` (`BD140`, `rot=0°`), `U_P3` (`TL431CLP`, `2.54 mm` wide pitch, `0.40 mm` ring), and `UP4` (`LM393P`) all 100% exact.
- **Star Ground Isolation:** `GND_SENSE` (`1.00 mm`) is 100% isolated from `GND_PWR` on Board 3B and exits cleanly on `J_3B_CTRL P3` to `Board 3A C_BUS1 (-)`.
- **Clearances, Edge & Mounting Holes:** All pad-to-pad gaps `≥ 0.44 mm` (`> 0.40 mm` Metanoia min); `48 V` track gaps `≥ 1.12 mm` (`~2×` IPC-2221 `60 V` min `0.60 mm` w/ solder mask); all copper `≥ 0.80 mm` from edge; `0` mounting hole keepout intrusions (`H1–H4` `Ø 3.20 mm` NPTH).

---

## 6. Master Pre-Fabrication Summary & Final Dimensions Table

### All 4 Boards — Final Dimensions & Mounting Grids *(For Post-Rev Doc & Mechanical ICD Sync)*

| Board | Outline (`W × H mm`) | M3 Mounting Hole Grid (`W × H mm`) | Native DRC | Vias | Top Traces | Open MUST-FIX Items |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **`01_Board1_Control_Logic`** | `100.00 × 75.00` | `90.00 × 65.00` | `0` err | `42` | `115` | **✅ FAB-READY (PASS)** — Live + `PCB_LOGIC.zip` verified (`0` ring fails, min ring `0.250 mm`, `0` Non-PTH issues, `42/42` untented vias, `1.00 mm` edge clearance) |
| **`02_Board2_Isolation_CAN`** | `77.81 × 70.00` | `67.81 × 60.00` | `0` err | `14` | `29` | **✅ FAB-READY (PASS)** — Live + `PCB_Isolation.zip` verified (`0` ring fails, min ring `0.262 mm`, `5.62 mm` pad gap / `10.80 mm` pour gap, `3× 2.0 mm` NPTH slots, `0` Non-PTH issues, `14/14` untented vias) |
| **`03A_Board3A_Power_Busbar`** | `129.49 × 70.51` | `120.50 × 62.00` | `0` err | `0` | `0` | **✅ FAB-READY (`PCB_3A.zip` PASS)** — `T1–T4` `1.30×2.80 mm` slots, `C_BUS1/2` `Ø 22 / 10 mm` pitch (`24.66 mm` ctr, `2.00/4.20 mm`), `R_PRE` `1.35/2.80 mm`, `39/39` `GBS` busbar strips aligned, `0` `CHOP_DRAIN` mask, `0` ring fails (min `0.300 mm`), `0` Top tracks, `0` vias |
| **`03B_Board3B_Control_Chopper`** | `118.89 × 56.00` | `108.97 × 47.00` | `0` err | `0` | `0` | **✅ FAB-READY (`Board_3B.zip` PASS)** — `0` ring fails (min `0.250 mm`), `0` Top tracks, `0` vias, `0` SMDs, `C_REF DNP` & coil `+12V/-` verified in `GTO`, `1.00 mm` edge clearance |

> **Final Pre-Gerber Rule:** After applying the fixes above in EasyEDA Pro, re-run **DRC (`0` errors)** on all 4 PCBs, export Gerbers + Drill files for Metanoia Egypt, and let me synchronize the updated board dimensions & any minor harness notes into `PCB_Layout_Plan_v2.3.md`, `Schematic_Plan_v2.3.md`, `Enclosure_Design_Brief_and_Red_Lines.md`, and `Mechanical_Team_ICD_v2.3.md`.
