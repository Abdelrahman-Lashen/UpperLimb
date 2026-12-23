# Upper-Limb Rehabilitation Robot (Rev 2.3) — Electrical-to-Mechanical Interface Control Document (ICD)

> **Purpose:** Complete enclosure, mounting, thermal, and cable-routing ICD for the **Mechanical Engineering Team** — covering everything **NOT shown inside the 4 PCB STEP files** (`Board 1`, `Board 2`, `Board 3A`, `Board 3B`).
>
> **Status Legend:** **`LOCKED`** = final / PCB-verified · **`REF (EST)`** = datasheet/typical reference only (leave margin in CAD!) · **`MEASURE NOW`** = physically in hand, pending Vernier check · **`TBD (NOT BOUGHT)`** = unpurchased; confirm exact holes on delivery before cutting final panels or 3D printing!
>
> **Mains Configuration (Rev 2.3 Egypt/Bench Update):** Uses a **2-wire mains cord (`L` & `N` only, NO `PE` earth wire connected)**. Therefore, an **insulating plastic enclosure (ABS / Polycarbonate / PETG)** is mandatory, and the laptop runs on battery during patient sessions. **Never tie `PE`, Neutral, `GND_LOGIC`, or `GND_PWR` to the aluminum frame.**
>
> **Companion Files:** `interfaces-with-other-teams/Electrical_to_Control_ICD_v2.3.pdf` · `testing/Master_Test_Plan_v2.3.pdf` · `enclosure-wiring/Enclosure_Design_Brief_and_Red_Lines.md` · `schematics/PreFab_Final_Audit_Log_v2.3.md`

---

## 1. The 4 PCB STEP Files — Exact Outlines, Z-Heights & Mounting Rules (`LOCKED`)

All 4 PCBs use **`1.6 mm` FR-4**, **`4× Ø 3.2 mm` NPTH corner holes** (`6.5 mm` copper keepout), and **M3 × 12 mm (or ≥ 10 mm) NYLON standoffs & screws ONLY**.

| Board / STEP | Outline (`W × H mm`) | M3 Hole Grid (`W × H mm`) | Tallest Component (Z Above PCB) | Bottom SMDs | Critical Mounting & Proximity Constraint |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **`01_Board1_Control_Logic`** | **`100.00 × 75.00`** | **`90.00 × 65.00`** | **`~15–18 mm`** (`ESP32-S3` on female headers; `BZ1` ~12 mm) — *verify* | **6 SMDs** (`U4`, `D1–D5`) | Zone B (`GND_LOGIC`). **`YD-ESP32-23` has DUAL USB-C (`COM` + `USB`) on top edge (`Y = 75 mm`, `X = 35–65 mm`)** — align toward operator face with plug clearance! Keep `≥ 10 mm` standoffs so Bottom SMDs never touch floor. |
| **`02_Board2_Isolation_CAN`** | **`77.81 × 70.00`** | **`67.81 × 60.00`** | **`~22 mm`** (`L7805CV` vertical) + wire bend room | **1 SMD** (`D_TVS`) | **Bridges Zone A ↔ Zone B. M3 nylon standoffs ONLY!** **ZERO metal standoffs, plates, or cables beneath the `5.62 mm` pad gap / `3× 2.0 mm` milled air slots (`10.6–10.8 mm` pour gap)!** `J_CAN1/2` face top edge (`Y = 70 mm`). |
| **`03A_Board3A_Power_Busbar`** | **`129.49 × 70.51`** | **`120.50 × 62.00`** | **`~42 mm`** (`D_BLK + HS_BLK`) · **`40 mm`** (`C_BUS1/2`) · `~22 mm` (`Q_CHOP`) · `~18 mm` (`R_PRE`, `T1–T4`) | `0` (`100%` THT) | Zone A (`GND_PWR`). Needs **`≥ 74 mm` internal vertical height** above enclosure floor (`12 mm` standoff + `1.6 mm` PCB + `42 mm` heatsink + `20 mm` airflow). **`D_BLK` has only `21 mm` vertical space between `T1` & `J_3A_HV` (`~17 mm` to left edge) — confirm `HS_BLK` fit!** `LED_HV` at **`(85.5, 22.0 mm)`** visible under top window. |
| **`03B_Board3B_Control_Chopper`** | **`118.89 × 56.00`** | **`108.97 × 47.00`** | **`~14 mm`** (`XL7015_V2` module) — *confirm trimpot access* | `0` (`100%` THT) | Zone A (`GND_PWR`). Place directly adjacent to `Board 3A` so Poka-Yoke `3A ↔ 3B` harness (`J_3A_HV/CTRL ↔ J_3B_HV/CTRL`) stays **`≤ 10 cm`**. |

> **Connector Clearance Rule:** Leave **`15–25 mm` bend clearance** in front of every PCB edge connector (`J6`, `J7`, `J_CAN1/2`, `J_3A_HV/CTRL`, `J1_ARM`, `J_PANEL`, and especially stiff **`12 AWG`** leads on `3A.T1–T4`).

---

## 2. Dimension-Driving Off-Board Parts — Reference Envelopes, Links & Confirmation Status

> **Important:** Dimensions marked **`REF (EST)`** come from standard manufacturer datasheets and **vary slightly across Egypt/generic batches**. Model them as **keepout placeholders** with margin until exact parts are physically measured with a Vernier caliper!

| # | Ref / Role | Exact Part Name / Equivalent | Approx. Reference Envelope (`L × W × H` mm) | Status | Official / Vendor Reference (Search Exact Term) |
| :-: | :--- | :--- | :--- | :---: | :--- |
| **01** | **`PSU1` (48 V SMPS)** | `S-720-48` (`48 V / 15 A / 720 W`, Makers) *or `20 A` ToolTech* | **`~242 × 124 × 65 mm`** *(some batches `240 × 125 × 65`; confirm fan side & hole pitch!)* | **`TBD (NOT BOUGHT)`** | [makerselectronics.com](https://makerselectronics.com) (`S-720-48`) · GrabCAD: `S-720-48 SMPS` |
| **02** | **`PSU_5V` (5 V SMPS)** | `5 V / 3 A (15 W)` enclosed mini SMPS (*Mean Well `RS-15-5` / `MS-15-5` class*) | **`~62.5 × 51.0 × 28.0 mm`** *(RS-15-5 datasheet)* | **`TBD (NOT BOUGHT)`** | [mouser.com](https://www.mouser.com) (`RS-15-5`) · GrabCAD: `RS-15-5` |
| **03** | **`F1, F2, F3` (×3)** | **`ETI EFD 10`** 1-pole `10×38 mm` DIN fuse holder + `gG` fuses | **`17.5 (W) × 82.9 (H) × 64.4 (D) mm` each** → **`52.5 mm` total width** for 3× | **`MEASURE NOW (PURCHASED)`** | [etigroup.eu](https://www.etigroup.eu) (`EFD 10 1p`) |
| **04** | **`K1` Contactor** | **`Xoren / XKoren XMC 18A`** 3-pole DIN contactor (`220 V AC` coil) + `MOV_K1 (10D471K)` | **`44 (W) × 86.8 (H) × TBD (D) mm`** *(catalog W×H; measure exact depth & lug overhang!)* | **`MEASURE NOW (PURCHASED)`** | [xkoren.com](https://www.xkoren.com) (`XMC-18`) · GrabCAD: `LC1D18 contactor` *(similar frame)* |
| **05** | **`K1_PILOT` & `K2` (×2)** | **`Omron MY4N-J 12VDC`** 4PDT relay + **`PYF14A`** 14-pin DIN socket | **Per unit plugged in:** **`~29.5 (W) × 66.5–73 (H) × 64–67 (D) mm`** → **`~59 mm` total width** for 2× | **`TBD (NOT BOUGHT)`** | [industrial.omron.eu](https://industrial.omron.eu) (`MY4N`, `PYF14A`) · [makerselectronics.com](https://makerselectronics.com) (`MY4N-J`) · GrabCAD: `MY4N PYF14A` |
| **06** | **`R_DUMP` + `TH_CUT` + Plate** | `RX24 15 Ω / 100 W` aluminum-housed resistor + `KSD9700 130 °C NC` on **`150 × 100 × 3 mm` Al plate** | **`RX24 100W`:** *standard `~60–65 × 21–27 × 15–16 mm` (`44–45 mm` hole pitch, M3) — verify vs large `~98 × 48 × 26 mm` batch!* **`KSD9700`:** `~20 × 7.5 × 3.8 mm` | **`TBD (NOT BOUGHT)`** | [ram-e-shop.com](https://ram-e-shop.com) (`KSD9700`) · GrabCAD: `RX24 100W resistor` |
| **07** | **`J_IEC` Inlet** | Standard `IEC C14` fused rocker-switch inlet (`5 A AC`) | **Cutout:** **`~47.2–48.0 × 27.2–28.5 mm`** (flange pitch `~39.5–40 mm`, *verify snap-in vs screw-mount & rear depth!*) | **`TBD (NOT BOUGHT)`** | GrabCAD: `IEC C14 fused switch` *(confirm actual part before cutting!)* |
| **08** | **`SW_ESTOP` Mushroom** | `LA38-11ZS` / `XB2-ES542` `Ø 22 mm` red NC latching mushroom (`40 mm` cap) | **Hole:** **`Ø 22.5 mm`** · **Behind-panel depth:** **`~40–46 mm`** · **Cap:** `Ø 40 mm` (`≥ 55 mm` clear strike zone) | **`TBD (NOT BOUGHT)`** | [makerselectronics.com](https://makerselectronics.com) (`LA38`) · GrabCAD: `XB2-ES542` |
| **09** | **`SW_LOGIC` Toggle** | `MTS-101` `Ø 6 mm` SPST miniature toggle switch | **Hole:** **`Ø 6.5 mm`** · behind-panel body *TBD* | **`TBD (NOT BOUGHT)`** | GrabCAD: `MTS-101 toggle switch` |
| **10** | **`SW_DEAD` Floor Pedal** | **`OUMIK FS-1`** momentary SPDT pedal (external floor, `~2 m` cable to `ENC1 J5`) | **Plastic FS-1:** **`~100 × 60 × 30–35 mm`** *(metal variant `~102 × 66–69 × 20–30 mm`)* | **`TBD (NOT BOUGHT)`** | [makerselectronics.com](https://makerselectronics.com) (`FS-1` foot switch) |
| **11** | **Panel LEDs (`×6`)** | `5 mm` chrome/plastic panel-mount LED bezels *(+ double-insulated `LED_HV` holder if top window skipped)* | **Hole:** **`6× Ø 8.0 mm`** *(verify bezel thread OD & rear depth!)* | **`TBD (NOT BOUGHT)`** | [ram-e-shop.com](https://ram-e-shop.com) (`LED holder 5mm`) |
| **12** | **Glands & Grommets** | `PG13.5` (Zone A rear/mast) & `PG9` (Zone B front/arm) + hollow-arm rubber grommets | **Mounting holes:** **`PG9 = Ø 15.2–15.4 mm`**, **`PG13.5 = Ø 20.4–20.6 mm`** | **`TBD (NOT BOUGHT)`** | GrabCAD: `PG9 gland`, `PG13.5 gland` |

> **DIN Rail Stack Estimate (`35 mm` standard top-hat rail):** `3× ETI EFD 10 (52.5 mm)` + `XMC 18A (44 mm)` + `2× PYF14A/MY4N-J (~59 mm)` ≈ **`156 mm` minimum component width** → plan **`~190–220 mm` rail length** (leaves end-stops & wire bending margin; confirm after measuring `XMC 18A` & `EFD 10`!).

---

## 3. Off-Enclosure Parts (Robot Arm, Handle & Mast CAD)

| Part | Approx. Reference Envelope (`REF / EST`) | Status | Mandatory Mechanical Rule |
| :--- | :--- | :---: | :--- |
| **`3× AS5600` Encoder Modules** | **`~23 × 23 mm`** square PCB (each) | **`TBD (NOT BOUGHT)`** | House each inside a **3D-printed insulating box on nylon standoffs** (zero copper touching aluminum arm!). Place `6 × 2.5 mm` **diametric** magnet **`1–3 mm` axially above IC**. |
| **`1× TCA9548A` I²C Mux** | **`~30.6 × 17.6 mm`** *(typical Adafruit-style breakout; some clones larger!)* | **`TBD (NOT BOUGHT)`** | House inside a **3D-printed insulating box on nylon standoffs** on arm. Deburred rubber grommets where `5-core` flex exits/re-enters hollow tubes. |
| **`J4` Velostat Grip Sensor** | Cut from **`100 × 50 mm`** flexible sheet | **`TBD (NOT BOUGHT)`** | Wrap handle electrode sandwich + Kapton insulation (`S_GRIP_INS`) + strain-relieved 2-wire exit back to `ENC1 J4`. |
| **`2× RS03` Motor Power/CAN** | Existing hardware (`XT30` power + `GH1.25` CAN pigtails) | **Existing** | Keep CAN stubs **`< 15 cm`**, route `16 AWG` + `24 AWG` TP along stationary vertical T-slot mast (`zero flex`). |
| **Backbone T-Slot Bracket** | Total `ENC1` loaded mass **`~3–4.5 kg` (EST)** | **`REF (EST)`** | Bolt onto back of vertical aluminum extrusion using `M4/M5` T-slot nuts. Leave stiff margin for `PSU1` + DIN stack + Al plate. |

---

## 4. Non-Negotiable Safety, Thermal & Routing Red Lines (`LOCKED`)

- **Two-Zone Insulating Enclosure (`~340 × 240 × 130 mm` starting target):** Use **ABS, Polycarbonate, or PETG** (**NO low-temp PLA**). Divide internally with an insulating plastic rib: **Zone A** (`220 V AC / 48 V / GND_PWR`) vs. **Zone B** (`3.3 V / 5 V / GND_LOGIC`). *(Confirm final height against `PSU1`, `DIN stack + ~70 mm depth`, and `Board 3A ≥ 74 mm`!)*
- **2-Wire Mains Safety Note (No `PE` Wire):** Because the mains cord is **2-wire (`L` & `N` only)**, keep ALL `220 V AC` wiring 100% inside Zone A with insulated crimp lugs and heat-shrink boots. **Do NOT connect `PE`, Neutral, `GND_LOGIC`, or `GND_PWR` to the aluminum frame.** Use an optional `30 mA` RCD plug adapter for bench testing and run the laptop on battery during patient sessions.
- **Thermal Clearances:**
  - **`R_DUMP` (`150 × 100 × 3 mm` Al plate):** **`≥ 15 mm`** off plastic floor (standoffs), **`≥ 25 mm`** air gap from enclosure walls & ALL wires, convection vent slots directly above.
  - **`PSU1`:** **`≥ 20 mm`** air gap aligned with side exhaust louvers (never block fan intake/exhaust!).
  - **`Board 3A` (`D_BLK` heatsink):** **`≥ 20 mm`** overhead clearance.
- **Opposite Cable Exit Faces (Zero Crosstalk):**
  - **Rear / Mast Face (Zone A):** `J_IEC`, `2× RS03` `16 AWG` motor power, and `24 AWG` CAN twisted pair (`< 15 cm` stubs to stationary coaxial motors).
  - **Front / Operator Face (Zone B):** Dual `USB-C` access, `J1_ARM` + `J4` Velostat bundle, `J5` Foot Pedal (`OUMIK FS-1`), `SW_LOGIC`, `6× 5 mm` LEDs, and unobstructed **`SW_ESTOP`**.
- **Safety Labels on `ENC1` Lid:** Print/engrave **`220V AC INSIDE — UNPLUG BEFORE OPENING`** and **`48V DC BUS — WAIT 2 MIN AFTER OFF (CHECK LED_HV)`**.

---

## 5. Preliminary Panel Cutout Table & Open Mechanical Decisions

| Feature | Cutout / Hole Spec | Face / Zone | Status / Constraint |
| :--- | :--- | :--- | :--- |
| **`J_IEC` Mains Inlet** | `~47.5 × 27.5 mm` *(verify actual part!)* | Rear / Zone A | **`TBD`** — Bolt with M3 nuts; never hot-glue. |
| **`SW_ESTOP` Mushroom** | **`Ø 22.5 mm`** round hole (`~40–46 mm` behind-panel depth) | Top / Therapist Side | **`LOCKED Ø`** (`TBD` exact depth) — `≥ 55 mm` clear strike zone; no raised lip. |
| **`SW_LOGIC` Toggle** | **`Ø 6.5 mm`** round hole | Front / Zone B | **`LOCKED Ø`** — Label `LOGIC PWR`. |
| **Panel LEDs (`×6`)** | **`6× Ø 8.0 mm`** holes *(verify bezel OD!)* | Front / Zone B | **`TBD` bezel OD** — `LOGIC 5V, COMMS, READY, ARMED, CHOPPER, FAULT`. |
| **USB-C Pass-Through** | Aligned slot / bulkhead for **`YD-ESP32-23`** (`COM` / `USB`) | Front / Zone B | **`TBD`** — Open decision: slot vs. panel-mount bulkhead. |
| **Cable Exits** | **`PG13.5` (`Ø 20.5 mm`)** Rear + **`PG9` (`Ø 15.3 mm`)** Front | Opposite Faces | **`TBD` count & connector style** — Open decision: `XT30` / `FS-1` panel-mount vs. gland pass-through. |
| **Top Service Lid & Window** | Removable lid + **`~120 × 90 × 3 mm`** clear PC/acrylic window | Top Lid | **Optional** — Must cover BOTH `Board 2` slot AND `Board 3A` `LED_HV (85.5, 22.0 mm)`. If skipped, use double-insulated `LED_HV` bezel on Zone A wall. |

---

## 6. Pending Verification & Measurement Checklist (Electrical Team → Mechanical)

- [ ] **`MEASURE NOW` (In Hand):** `Xoren XMC 18A` (`W × H × D` incl. DIN clip & terminal screw overhang) + mounting ear pitch.
- [ ] **`MEASURE NOW` (In Hand):** `ETI EFD 10` (1× unit `W × H × D`, flip-drawer swing-open height when replacing a fuse!).
- [ ] **`MEASURE ON HAND / CHECK`:** `HS_BLK` heatsink (`L × W × H`) vs. Board 3A `21 mm` vertical space at `D_BLK` (`B3A-4`). Also check `HS_CHOP` (`20 × 15 × 10 mm`) fit next to `C_BUS2`.
- [ ] **`MEASURE ON ARRIVAL (TBD)`:** `PSU1` exact dims, hole pattern, fan intake/exhaust face; `PSU_5V`; `MY4N-J + PYF14A`; `RX24 100W` (`44 mm` vs `70 mm` pitch); `J_IEC`; `SW_ESTOP` depth; `LED` bezels; `PG9/PG13.5`; `AS5600` & `TCA9548A` breakouts.
- [ ] **Open CAD Decisions:** (1) `RS03 XT30`, `FS-1` pedal & `USB-C`: **panel-mount vs. PG gland**? (2) **Top clear window vs. side `LED_HV` holder**? (3) Exact **`SW_ESTOP` mounting face**.

---

## 7. What You May Change vs. What You May Not (`FIXED / ASK FIRST / FREE`)

| Status | Item | Reason |
| :--- | :--- | :--- |
| **FIXED** | Nylon standoffs only (`≥ 10 mm`); nothing metal or any cable under Board 2's isolation slot | Keeps `5.62 mm` / `10.6 mm` creepage gap + protects Bottom SMDs (`B1`, `B2`) |
| **FIXED** | Insulating enclosure; nothing electrical bonded to aluminum frame (no PE, N, GND_LOGIC, GND_PWR) | 2-wire mains cord has no earth wire |
| **FIXED** | Two zones (A: mains/48 V, B: 3.3 V/5 V) and opposite cable-exit faces | Keeps 48 V/CAN away from patient-side wiring |
| **FIXED** | `≥ 25 mm` air gap and `≥ 15 mm` floor lift around `R_DUMP`; no PLA near it or `PSU1` | Heat in regen bursts (peak ~198 W) |
| **FIXED** | `PSU1` vents unblocked; no exposed 220 V AC terminals; `3A` overhead `≥ 20 mm` | Cooling and shock protection |
| **FIXED** | `SW_ESTOP` on therapist side, `Ø 22.5 mm`, no raised rim | Must be hit quickly with open palm |
| **ASK FIRST** | Standoffs `< 10 mm`; `3A↔3B` harness `> 10 cm`; enclosure smaller than `~340×240×130 mm` (or `< 74 mm` clear above `3A`); moving Board 2 off zone line | Electrical re-checks creepage, ringing, and clearance |
| **FREE** | Look/colour, material (ABS/PC/PETG), lid style, vent shape, glands, bracket geometry, LED positions, cable combs, window yes/no | No electrical impact |

---

## 8. Heat Sources & Optional Fan (`ESTIMATES ONLY`)

> Rough hand estimates with assumed efficiency and duty cycle — **not** simulated and **not** measured. Use only as a starting point for your own heat-transfer check.

| Source | Typical (est.) | Worst case (est.) | Basis |
| :--- | :---: | :---: | :--- |
| `PSU1` 48 V 15 A | ~10–20 W | up to ~70 W | ~90% efficiency; therapy ~110–190 W out; worst case 720 W |
| `D_BLK` | ~2–4 W | ~12 W | BOM heatsink note (~6 W @ 10 A, ~12 W @ 20 A) |
| `R_DUMP` | ~0–20 W avg | ~198 W short peaks | Duty unknown until control team's simulation |
| Other boards & `PSU_5V` | ~4–6 W | ~8 W | `XL7015`, `LM7805`, `Q_CHOP`, small SMPS |
| **Total (est.)** | **~20–50 W** | **~80 W+ (brief)** | Sum of rows |

**Optional fan:** Only if your heat-transfer check shows natural venting + `PSU1` internal fan is insufficient, add one `12 V` exhaust fan (`60×60` or `80×80 mm`) in Zone A with an opposite intake opening, powered from `+12V_AUX` (`~0.1–0.2 A` — confirm fan datasheet & notify Electrical first).
