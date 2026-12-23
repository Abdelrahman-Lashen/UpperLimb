# Upper-Limb Rehabilitation Robot — Enclosure Design Brief & Electrical Red Lines (ICD)

> **Purpose:** Electrical-to-Mechanical Interface Control Document (ICD) defining the **non-negotiable safety, isolation, thermal, and cable-routing red lines** for the electrical enclosure (`ENC1`) mounted on the **back of the vertical aluminum extrusion backbone** and the robot arm harness. Hand this document directly to the mechanical enclosure designer before modeling starts.
> **Interactive Companion Visuals:** Open [enclosure_floorplan_visual.html](../visuals/enclosure_floorplan_visual.html) for the 2D backbone-mounted cutaway layout, on-PCB vs. chassis-mounted split (bolted DC contactor `K1`), color-coded wire harness filters, and Red-Line clearance overlay, or open [wire_harness_3d.html](../visuals/wire_harness_3d.html) for the interactive 3D wire harness & routing visualizer.
> **Mounting Location (LOCKED):** Bolted directly onto the **BACK of the vertical aluminum extrusion backbone** (opposite the front-facing coaxial `2× RS03` motors & 5-bar arm). Target footprint: `~340 × 240 × 130 mm` ventilated ABS / Polycarbonate / PETG enclosure (lock exact SMPS/K1/DIN hole pattern once remaining `TBD` parts arrive — see [mechanical-team-icd.md](interfaces/mechanical-team-icd.md) for current `REF (EST)` vs `MEASURE NOW` vs `TBD` status).
> **Mains Configuration (Rev 2.3 Egypt/Bench Update):** Uses a **2-wire mains cord (`L` & `N` only — NO `PE` earth wire connected)**. Therefore, an **insulating ABS / Polycarbonate / PETG enclosure** is mandatory, the laptop runs on battery during patient sessions, and **nothing electrical (`PE`, `Neutral`, `GND_LOGIC`, or `GND_PWR`) may be bonded to the aluminum frame.** *(Earlier 3-prong `PE` notes below are superseded by this 2-wire update until a true earthed 3-prong outlet is available.)*

---

## 1. Non-Negotiable Electrical Red Lines (Zero Compromise)

The mechanical designer **MUST** satisfy all six constraints below without exception:

### Red Line 1 — Strict Two-Zone Galvanic Partitioning
- Internally divide `ENC1` into **two separated zones** (ideally with an insulating plastic partition rib):
  - **Zone A (Mains & `48 V` Power — `GND_PWR` / `220 V AC`):** Houses `J_IEC`, `PSU1 (48 V / 15–20 A)`, `PSU_5V (5 V / 3 A)`, **`3× ETI EFD 10`** DIN fuse holders (`F1 16 A`, `F2/F3 10 A`), **`K1` (`Xoren XMC 18A` `220 V AC` 3-pole contactor, 3 poles in series) + `MOV_K1` (`10D471K`)**, **`K1_PILOT` (`MY4N-J 12VDC` + `PYF14A`, double-pole `L/N` switch)**, **`K2` (`MY4N-J 12VDC` + `PYF14A`, 4 NO poles in series)**, `Board 3`, `R_DUMP` (`15 Ω / 100 W` on Al heatsink plate), and `LED_HV (48V LIVE)`.
  - **Zone B (Safe Patient & Laptop Island — `GND_LOGIC`):** Houses `Board 1 (ESP32-S3)`, `SW_LOGIC`, Front-Panel State LEDs (`J_PANEL`), USB-C port, `J1_ARM`, `J4 (Velostat)`, and `J5 (Therapist Foot Pedal OUMIK FS-1)`.
- **`Board 2` Bridges the Boundary:** Mount `Board 2` straddling the Zone A / Zone B line on **M3 nylon standoffs ONLY** (`≥ 10 mm` tall). **ZERO metal standoffs, metal mounting plates, or cross-zone wire bundles** may touch or bridge beneath `Board 2`'s `4–6 mm` no-copper isolation slot.
- **No Bare Metal Enclosure (Unless Fully Earthed + Lined):** Use an **insulating ABS, Polycarbonate, or PETG enclosure**. *(If metal is ever proposed, every removable panel must be `PE`-bonded `< 1.0 Ω` AND every PCB/SMPS base must sit on an insulating polycarbonate liner + nylon standoffs.)*

### Red Line 2 — Mandatory Thermal & Fire Clearances
- **`PSU1` (`48 V / 15–20 A`) Airflow:** Never block `PSU1`'s built-in fan intake or exhaust vents; align matching exhaust louvers directly on the enclosure side wall (`≥ 20 mm` air gap around vents).
- **`R_DUMP` (`15 Ω / 100 W`, up to `198 W` peak regen):** Bolt firmly with `HY510` thermal paste onto the **`150 × 100 × 3 mm` aluminum heatsink plate** (`HW_TH`) with `KSD9700 (130 °C NC)` clamped directly to the resistor housing. Mount the aluminum plate on **metal/ceramic standoffs ≥ 15 mm off the plastic floor**, maintain **`≥ 25 mm` air clearance from ABS/PETG walls and ALL wire looms**, and place convection vent slots directly above it.
- **`D_BLK` (`MBRF30100CT` `TO-220F` isolated, `6–12 W`):** Leave open overhead airflow (`≥ 20 mm`) above Board 3's large TO-220 heatsink (`40 × 30 × 20 mm`).

### Red Line 3 — Opposite / Separated Cable Exit Faces (Zero Crosstalk)
Never run `48 V` motor cables or `220 V AC` cords through the same wall opening or cable bundle as the `3.3 V` `I2C` arm sensors:
- **Rear / Mast Face (Zone A Power Exits):**
  1. `J_IEC` fused `220 V AC` inlet + rocker switch (**2-wire `L` & `N` only — NO `PE` earth connected!** Single AC cord for the entire robot).
  2. *(If a true 3-prong earthed outlet is used later: add `PE` `16 AWG` Green/Yellow bond to the mast. Under current 2-wire Rev 2.3 bench setup, leave aluminum mast **completely unbonded**!)*
  3. `2× RS03` `48 V` motor cables (`16 AWG` Red/Black, `XT30`/`XT60`) + `24 AWG` shielded twisted-pair CAN daisy-chain (`GH1.25`, stubs `< 15 cm`) → exits directly toward the **stationary vertical coaxial motor mast**.
- **Front / Operator Face (Zone B Safe Exits & Controls):**
  1. Direct Laptop **USB-C** strain-relieved port / panel bulkhead into `ESP32-S3`.
  2. Moving arm bundle (`J1_ARM` `5-core` stranded shielded cable + `J4` Velostat) via rubber grommet / PG cable gland — **zero Deadman wires in the arm!**
  3. **Therapist Foot Pedal (`J5` → `OUMIK FS-1`)** exits the bottom/operator side of Zone B via a strain-relieved gland (or optional `2-pin GX12-2` disconnect) down a `~2 m` `2× 22 AWG` flexible twisted cable to the floor.
  4. **`SW_LOGIC`** (`6 mm` SPST toggle switch) and the **`5 mm` Panel LEDs** (`LOGIC 5V` + 5 ESP32 state LEDs — all `3.3 V / 5 V GND_LOGIC` safe!).

### Red Line 4 — Zero Exposed `220 V AC` & Zero Bare Copper
- All `220 V AC` wiring (`J_IEC` → `PSU1` & `PSU_5V` `L / N / ⏚`) must stay **100% inside Zone A**, terminated with **insulated crimp ring/fork lugs** (`HW_CR`) and heat-shrink boots—zero exposed AC pins on any PCB.
- Every wire leaving `ENC1` must be wrapped in **braided PET sleeving / spiral wrap** and clamped with a **cable gland or strain-relief grommet** at the wall.

### Red Line 5 — Backbone Mounting & Unobstructed Ergonomic E-Stop Placement
- **Back-of-Backbone Mounting (LOCKED):** `ENC1` bolts directly onto the **back of the vertical aluminum extrusion backbone** via T-slot nuts and insulated mounting brackets—keeping `2× RS03` power + CAN runs ultra-short (`~15–25 cm`, zero flex!) and leaving the desk surface completely clear.
- **Therapist-Accessible Operator Panel:** Place `SW_ESTOP` (`40 mm` industrial red NC latching mushroom, `Ø 22.5 mm` hole), `SW_LOGIC`, and the `6× 5 mm` Panel LEDs on the **unobstructed therapist-facing side edge** of `ENC1` with **zero raised bezel, rim, or overhang** blocking a rapid open-palm strike.

### Red Line 6 — Removable Service Lid & Clear Safety Window
- Provide a **tool-accessible removable top lid** (captive M3/M4 screws or hinged latches) so the electrical team can probe `TP1–TP6`, run mandatory multimeter `OL` isolation checks, inspect `F1–F3` fuses, and unplug `J6`/`J7` without unbolting PCBs.
- **Highly Recommended Graduation Defense Feature:** Include a **clear polycarbonate/acrylic viewing window** over **Board 2's `4–6 mm` isolation barrier** and **Board 3's hardwired red `48V LIVE` LED** (`LED_HV`)—this both warns anyone before opening the lid AND lets professors see the galvanic isolation slot live!

---

## 2. Internal Two-Zone Floorplan Architecture

```mermaid
flowchart LR
  subgraph ZONE_A["ZONE A · MAINS & 48V POWER (GND_PWR · Rear / Mast Face)"]
    direction TB
    IEC["J_IEC (220V AC In)<br/>Single Cord + 5A Fuse"] --> PSU1["PSU1: 48V / 15-20A SMPS<br/>(Fan Exhaust → Side Vent)"]
    IEC --> PSU5["PSU_5V: 5V / 3A Mini SMPS<br/>(3kV Isolated → Zone B)"]
    PSU1 --> F1["Off-Board F1 (15A DC), K1 Bolted Contactor<br/>& K2 (MY4N-J 12VDC + PYF14A 4-Pole Series)"]
    F1 --> B3["BOARD 3 PCB<br/>Reinforced 12 AWG Busbar Edge<br/>D_BLK + C_BUS1/2 + R_PRE + Chopper<br/>+ Hardwired 48V LIVE Red LED"]
    B3 --> RDUMP["Off-Board R_DUMP (15Ω/100W)<br/>on 150×100×3mm Al Plate<br/>≥25mm Wall Clearance + Top Vents"]
    B3 --> MAST["Rear Exit → Stationary Mast<br/>2× RS03 (16 AWG) + PE Lug"]
  end

  subgraph BARRIER["BOARD 2 · 4–6 mm NO-COPPER SLOT (M3 Nylon Standoffs ONLY)"]
    direction TB
    B2["2× 6N137 (10 Mbps CAN)<br/>4× PC817C (K1/K2/ESTOP/CHOP)<br/>MCP2551 + NUP2105L CAN TVS → CAN Exit"]
  end

  subgraph ZONE_B["ZONE B · SAFE PATIENT & LOGIC ISLAND (GND_LOGIC · Front Face)"]
    direction TB
    PSU5 -. "Isolated 5V/3A (J_5VIN)" .-> B1["BOARD 1 PCB (ESP32-S3)<br/>D_OR1 + SW_LOGIC + RUEF110 PTC<br/>GS6002-SR + ADS1115 + BZ1"]
    B1 --> PANEL["Front Panel (3.3V/5V Safe)<br/>SW_LOGIC + 6× 5mm LEDs + USB-C"]
    B1 --> ARM["Safe Exit → Hollow Al Arm<br/>J1_ARM (5C Flex) + J4 (Velostat)"]
    B1 --> PEDAL["Floor Exit → Therapist Foot Pedal<br/>J5 (OUMIK FS-1 · 2m Flex Cable)"]
  end

  B3 <== "J7 (6-Pin JST-XH · GND_PWR)" ==> B2
  B2 <== "J6 (10-Pin JST-XH · GND_LOGIC)" ==> B1
```

---

## 3. Split Board 3A + 3B Hybrid Layout: What Bolts to the Chassis vs. Lives on PCBs

To eliminate high-current solder-joint risk, remove thermal drift from `TL431/LM393`, and simplify Metanoia Non-PTH fabrication, Board 3 is split cleanly into **`Board 3A` (`129.49 × 70.51 mm`, M3 grid `120.50 × 62.00 mm`)** and **`Board 3B` (`118.89 × 56.00 mm`, M3 grid `108.97 × 47.00 mm`)** *(paired with `Board 1: 100.00 × 75.00 mm` [grid `90.00 × 65.00`] and `Board 2: 77.81 × 70.00 mm` [grid `67.81 × 60.00`])*:

- **Mounted Directly ON `Board 3A` PCB (`129.49 × 70.51 mm`, `4×` M3 Nylon Standoffs — Reinforced `12 AWG` Busbar & Dump Stage):**
  - **Reinforced Busbar Highway (`5.0 mm` Bottom mask-open + continuous bare `12 AWG` / `4 mm²` solid copper wire):** `T1–T4` (`4× 2P HB9500SS`, `1.30×2.80 mm` slots), `D_BLK` (`MBRF30100CT` staggered `P2`, `21 mm` vertical space for slim/tall heatsink), `C_BUS1/2` (`2× 2200 µF / 100 V`, `Ø 22 mm / 10.0 mm` pitch), `R_BLEED`, and hardwired `LED_HV` (`48V LIVE` Zone A safety indicator at `(85.5, 22.0 mm)` visible under clear viewing window).
  - **Precharge & Chopper Power Stage:** `R_PRE (47 Ω / 10 W)`, `J_K2_SW`, **`R_G1 (22 Ω / 0.5 W)` + `R_G2 (10 kΩ)`** *(fail-safe gate clamp ON `3A`!)*, `Q_CHOP` (`IRF540N` on mica-insulated `HS_CHOP`), `D_FW` (`HER308/SR3100`), `J_DUMP` (`3.0 mm` bare copper).
  - **Keyed Inter-Board Terminals (`≤ 10 cm` harness to `Board 3B`):** `J_3A_HV` (`KF301-2P`: `P1=+48V_RAW [pre-diode]`, `P2=+48V_BUS [C_BUS1+ Kelvin]`) & `J_3A_CTRL` (`KF301-3P`: `P1=TOTEM_OUT` twisted w/ `P2=GND_PWR`, `P3=GND_SENSE` star at `C_BUS1-`).
- **Mounted Directly ON `Board 3B` PCB (`118.89 × 56.00 mm`, `4×` M3 Nylon Standoffs — `0.5–1.2 mm` Control & Chopper Brain):**
  - `J_3B_HV` (`KF301-2P`) + `C_48IN (100 nF / 100 V)` + `J_3B_CTRL` (`KF301-3P`), `U_P1 (XL7015_V2)` + `C_AUX1/2`, `J7_B3` (facing Board 2), `J_ESTOP`, `J_K1_COIL`, `J_K2_COIL`, `Q_K1 (TIP122)`, `Q_K2 (BD139)`, `D_FLY1/2`, `R_P1–P4`, `R_S1–S4`, `C_S1`, **`TP_VSENSE`**, `U_P3 (TL431, C_REF DNP)`, `U_P4 (LM393P)`, `Q_DRV1/2 (BD139/BD140)`, `C_DRV1/2`.
- **Bolted / DIN-Mounted Off-Board in Enclosure Zone A Chassis (6 Mechanical/Thermal Items):**
  1. **`F1` (`ETI 16 A gG` in `ETI EFD 10` DIN Holder — PURCHASED)** — short `12 AWG` wire from `PSU1 (+V)` to Board 3 `T1`.
  2. **`F2 & F3` (`2× ETI 10 A gG` in `2× ETI EFD 10` DIN Holders — PURCHASED)** — clipped right beside `F1` on Zone A DIN rail between Board 3 `T3/T4` and `J_MOT1/2` (`XT30`).
  3. **`K1` (`Xoren Electric XMC 18A` 3-Pole `220 V AC` Contactor — PURCHASED) + `MOV_K1` (`10D471K`)** — clipped on Zone A DIN rail; wire all **3 main poles in series** (`1/L1→2/T1 → 3/L2→4/T2 → 5/L3→6/T3` = `8 V`/gap) with `12 AWG` loop between Board 3 `T2 P1 (TO_K1)` and `T2 P2 (FROM_K1)`, and heat-shrink insulated `10D471K` MOV across `A1–A2`.
  4. **`K1_PILOT` (`MY4N-J 4PDT 12VDC` + `PYF14A` Socket)** — clipped beside `K1` on Zone A DIN rail; `12 V DC` coil (`P14+/P13-`) wired via `22 AWG` to Board 3 `J_K1_COIL` (after NC E-Stop via `Q_K1 TIP122`), and **2 NO poles switch BOTH `L` & `N` (`220 V AC` after `J_IEC` `5 A` fuse)** to `XMC 18A A1/A2` (zero `220 V AC` on any PCB!).
  5. **`K2` (`MY4N-J 4PDT 5A 12VDC` + `PYF14A` Socket)** — clipped on Zone A DIN rail beside `K1_PILOT`; wire all **4 NO poles in series** (`9→5→10→6→11→7→12→8` = `12 V/gap` arc-proof!), `P9/P8` via `18 AWG` to Board 3 `J_K2_SW` → `R_PRE`, and coil `P14(+)/P13(-)` via `22 AWG` to Board 3 `J_K2_COIL`.
  6. **`R_DUMP` (`15 Ω / 100 W`) + `KSD9700 (130 °C NC)` on `150 × 100 × 3 mm` Al Plate** — `16 AWG` silicone pair to Board 3 `J_DUMP`.

---

## 4. Robot Frame & Hollow Aluminum Arm Routing ICD (From Mechanical CAD)

Based on the mechanical CAD render (table-clamped T-slot aluminum extrusion base + vertical coaxial dual-`RS03` tower + hollow tubular 5-bar planar linkage + vertical handle & forearm cradle):

1. **Stationary Coaxial Motor Mast (`GND_PWR` — Zero Flex!):**
   - Both `RS03` motors sit stationary on the vertical aluminum extrusion tower. Route the `2× 16 AWG` power pairs and `24 AWG` CAN twisted-pair daisy-chain (`M1 → M2`, stubs `< 15 cm`) cleanly inside/along the **vertical T-slot extrusion channel** using T-slot zip-tie clips and braided PET sleeving.
2. **Hollow Aluminum Moving Tubes (`GND_LOGIC` `3.3 V` ONLY!):**
   - Route ONLY the `5-core` **stranded** shielded cable (`CAB_ARM`) + `J4` (Velostat) inside the hollow cylindrical tubes where straight runs permit (`SW_DEAD` is now the stationary `OUMIK FS-1` Therapist Foot Pedal plugged directly into `ENC1 J5` — zero Deadman wires move inside the arm!).
   - **Joint Axis Clearance Rule:** Because the `3× AS5600` diametric magnets sit axially on the joint shafts, provide **deburred rubber-grommet exit/re-entry ports** beside each pivot so cables bypass the magnet axis in a gentle strain-relieved flex loop without rubbing sharp aluminum edges or pinching at full joint travel!
   - **ESD Isolation at Arm Sensors:** Every `AS5600` PCB and the arm-mounted `TCA9548A` PCB **MUST** sit inside **3D-printed insulating housings on nylon standoffs** — zero PCB copper touching aluminum tubes!
   - **Single-End Shield Grounding:** Terminate the `CAB_ARM` shield drain wire at **Board 1 `J1_ARM Pin 2` ONLY** (leave floating/heat-shrunk at the arm end).
3. **Aluminum Extrusion Frame — 2-Wire Mains Update (No `PE` Connected):**
   - **Current Rev 2.3 Bench/Egypt Setup (2-Wire `L` & `N` Only):** Do **NOT** bond `PE`, `Neutral`, `GND_LOGIC`, or `GND_PWR` to the aluminum frame. Keep ALL `220 V AC` wiring & non-earthed SMPS cases (`PSU1`, `PSU_5V`) completely inside the insulating ABS/PC/PETG enclosure; run the laptop on battery during patient sessions and use an optional `30 mA` RCD plug adapter on the bench.
   - *(Future Upgrade Only — If Moved to a True Earthed 3-Prong Outlet):* Route `16 AWG` Green/Yellow `PE` from `IEC C14 ⏚` → `PSU1 ⏚` → `PSU_5V ⏚` → vertical mast via `M4/M5` ring lug + star lock washer (sand `10×10 mm` patch if anodized; verify `< 1.0 Ω` across frame and `OL` to both `GND_LOGIC` and `GND_PWR`).

---

## 5. Panel Cutout & Mechanical Designer Freedom Checklist

### Preliminary Cutout Table *(Finalize exact SMPS/K1 holes once Tier-1A parts arrive!)*

| Feature | Cutout / Mounting Spec | Enclosure Face | Notes |
| :--- | :--- | :--- | :--- |
| **`J_IEC` Mains Inlet** | Standard `IEC C14` fused rocker cutout (`~28 × 48 mm` — measure actual part) | Rear / Zone A | Bolt with M3 nuts; never hot-glue! |
| **`SW_ESTOP` Mushroom** | **`Ø 22.5 mm`** round panel hole (`≥ 55 mm` diameter clear landing zone) | Top / Front (or Desk Pod) | Zero raised lip blocking open-palm slap. |
| **`SW_LOGIC` Toggle** | **`Ø 6.5 mm`** round hole (`MTS-101` SPST) | Front / Zone B | Clearly labeled `LOGIC PWR`. |
| **Panel State LEDs (×6)** | **`6× Ø 8.0 mm`** holes (for `5 mm` chrome bezels — verify bezel thread OD) | Front / Zone B | `LOGIC 5V`, `COMMS`, `READY`, `ARMED`, `CHOPPER`, `FAULT`. |
| **`LED_HV` (`48V LIVE`)** | Visible through clear acrylic lid window *(or isolated bezel on Zone A)* | Top Window / Zone A | Must stay strictly isolated from Zone B. |
| **USB-C Pass-Through** | Strain-relieved slot or panel-mount USB-C coupler aligned to `ESP32-S3` | Front / Zone B | Direct data connection to Windows laptop. |
| **Cable Exits (×2 Groups)** | `PG13.5` / rubber grommet on Rear (Power/CAN/PE) + `PG9` on Front (Arm/Handle) | Opposite Faces | Keeps `48 V` completely separated from `I2C`. |
| **Clear Inspection Window** | `~120 × 90 mm` `3 mm` polycarbonate/acrylic bolted into top lid | Top Lid | Shows Board 2 `4–6 mm` isolation slot + `48V LIVE` LED. |

### Mechanical Designer's Freedom Zones (Full Creative Control)
- External industrial styling, color scheme, chamfers, and team branding/engraved labels.
- Choice of insulated material (off-the-shelf ABS/PC project box, custom laser-cut acrylic/PC panels, or 3D-printed PETG/ABS enclosure — **avoid low-temp PLA** near `R_DUMP`/`PSU1`!).
- Choice of desk mounting bracket (clamped next to the extrusion mast vs. bolted under the table + tethered Operator Pod).
- External cable-management combs and T-slot cover clips along the extrusion rails.
