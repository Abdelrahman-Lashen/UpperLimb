# Upper-Limb Rehabilitation Robot (Rev 2.3) — Electrical-to-Mechanical Interface Control Document (ICD)

> **Purpose:** Complete enclosure, mounting, thermal, and cable-routing ICD for the **Mechanical Engineering Team** — covering everything **NOT shown inside the 4 PCB STEP files** (`Board 1`, `Board 2`, `Board 3A`, `Board 3B`).
>
> **Mains Configuration (Rev 2.3 Bench/Egypt Update):** Uses a **2-wire mains cord (`L` & `N` only, no `PE` earth wire connected)**. Therefore, an **insulating plastic enclosure (ABS / Polycarbonate / PETG)** is mandatory, and the laptop runs on battery during patient sessions. **Never tie `PE` to Neutral.**
>
> **Companion Files:** `interfaces-with-other-teams/Electrical_to_Control_ICD_v2.3.pdf` · `testing/Master_Test_Plan_v2.3.pdf` · `enclosure-wiring/Enclosure_Design_Brief_and_Red_Lines.md`

---

## 1. The 4 PCB STEP Files — Mounting & Proximity Rules

| Board | Role | Mounting Hardware | Critical Proximity / Keepout Rule |
| :--- | :--- | :--- | :--- |
| **`01_Board1_Control_Logic`** | `ESP32-S3`, `GS6002-SR`, `ADS1115`, `BZ1` | **M3 nylon standoffs** (`≥ 10 mm`) | Zone B (`GND_LOGIC`); align USB-C side toward operator face. |
| **`02_Board2_Isolation_CAN`** | `2× 6N137`, `4× PC817C`, `MCP2551`, `NUP2105L` | **M3 nylon standoffs ONLY** | Bridges Zone A ↔ Zone B. **ZERO metal standoffs, plates, or cables beneath the `4–6 mm` isolation slot!** |
| **`03A_Board3A_Power_Busbar`** | `130 × 58 mm` — `T1–T4`, `D_BLK`, `C_BUS1/2`, `Q_CHOP`, `LED_HV` | **M3 nylon standoffs** (`≥ 10 mm`) | Zone A (`GND_PWR`); **`≥ 20 mm` overhead clearance** above `D_BLK` heatsink (`40×30×20 mm`); `LED_HV` visible under top window. |
| **`03B_Board3B_Control_Chopper`** | `130 × 45 mm` — `XL7015`, `Q_K1/K2`, `TL431`, `LM393P`, `BD139/140` | **M3 nylon standoffs** (`≥ 10 mm`) | Place adjacent to `Board 3A`: Poka-Yoke `3A ↔ 3B` harness must stay **`≤ 10 cm`**. |

---

## 2. Dimension-Driving Off-Board Parts (Search Exact Names Before Finalizing CAD)

Measure or pull CAD envelopes for these exact parts — they are **not** included in the PCB STEP files:

1. **`PSU1` (48 V SMPS):** `48 V / 15 A (720 W)` enclosed metal-case SMPS with built-in fan — BOM reference *S-720-48 15A* (20 A option from ToolTech). Its metal case is **not earthed** (no PE), so keep it inside the plastic box on insulating mounts.
2. **`PSU_5V` (Isolated 5 V SMPS):** `5 V / 3 A` enclosed screw-terminal mini SMPS (15 W class).
3. **`F1, F2, F3` Fuse Holders (×3):** **`ETI EFD 10`** `10×38 mm` DIN-rail cylindrical fuse disconnector *(purchased)*.
4. **`K1` Main Contactor:** **`Xoren Electric XMC 18A`** 3-pole DIN-rail contactor, `220 V AC` coil *(purchased)* — plus `MOV_K1` (`10D471K` varistor across `A1–A2`).
5. **`K1_PILOT` & `K2` Relays (×2):** **`Omron MY4N-J 12VDC`** 4PDT relay + **`PYF14A`** 14-pin DIN-rail socket.
6. **`R_DUMP` + Plate:** **`15 Ω / 100 W`** aluminum-housed wirewound resistor (RX24 / golden body) + **`KSD9700 130 °C NC`** thermal switch on **`150 × 100 × 3 mm`** aluminum plate.
7. **`J_IEC` Inlet:** Standard **`IEC C14`** fused rocker-switch power inlet (`5 A AC`).
8. **`SW_ESTOP`:** **`LA38` / `XB2`** `Ø 22 mm` industrial red NC latching mushroom E-Stop button (`40 mm` cap).
9. **`SW_LOGIC`:** **`MTS-101`** `Ø 6 mm` SPST miniature toggle switch.
10. **`SW_DEAD` (External Floor Pedal):** **`OUMIK FS-1`** momentary foot pedal (`~2 m` cable).
11. **`LED_PNL` (×6):** `5 mm` chrome/plastic panel-mount LED bezels.
12. **Cable Glands:** **`PG13.5`** (Zone A rear/mast) & **`PG9`** (Zone B front/arm) + rubber grommets for hollow arm tubes.

---

## 3. Non-Negotiable Safety, Thermal & Routing Red Lines

- **Two-Zone Insulating Enclosure (`~340 × 240 × 130 mm` target):** Use **ABS, Polycarbonate, or PETG** (**no low-temp PLA**). Divide internally with an insulating rib: **Zone A** (`220 V AC / 48 V / GND_PWR`) vs. **Zone B** (`3.3 V / 5 V / GND_LOGIC`).
- **2-Wire Mains Safety Note (No `PE` Wire):** Because the mains cord is **2-wire (`L` & `N` only)**, keep ALL `220 V AC` wiring 100% inside Zone A with insulated crimp lugs and heat-shrink boots. **Do NOT connect `PE`, Neutral, `GND_LOGIC`, or `GND_PWR` to the aluminum frame.** Use an optional `30 mA` RCD plug adapter for bench testing and run the laptop on battery during patient sessions.
- **Thermal Clearances:**
  - **`R_DUMP` (`150 × 100 × 3 mm` Al plate):** `≥ 15 mm` off plastic floor (standoffs), **`≥ 25 mm`** air gap from enclosure walls & ALL wires, convection vent slots directly above.
  - **`PSU1`:** **`≥ 20 mm`** air gap aligned with side exhaust louvers (never block fan intake/exhaust!).
  - **`Board 3A` (`D_BLK` heatsink):** **`≥ 20 mm`** overhead clearance.
- **Opposite Cable Exit Faces (Zero Crosstalk):**
  - **Rear / Mast Face (Zone A):** `J_IEC`, `2× RS03` `16 AWG` motor power, and `24 AWG` CAN twisted pair (`< 15 cm` stubs to stationary coaxial motors).
  - **Front / Operator Face (Zone B):** `USB-C` pass-through, `J1_ARM` + `J4` Velostat bundle, `J5` Foot Pedal (`OUMIK FS-1`), `SW_LOGIC`, `6× 5 mm` LEDs, and unobstructed **`SW_ESTOP`**.
- **Hollow Aluminum Arm:** Carries **`GND_LOGIC` `3.3 V` ONLY** (zero `48 V`, zero Deadman wires). Deburred rubber grommets bypass `AS5600` axial magnets; all `AS5600` & `TCA9548A` PCBs sit in **3D-printed insulating boxes on nylon standoffs**.

---

## 4. Preliminary Panel Cutout Table & Designer Freedom

| Feature | Cutout / Hole Spec | Face / Zone | Key Constraint |
| :--- | :--- | :--- | :--- |
| **`J_IEC` Mains Inlet** | `~28 × 48 mm` *(verify actual part)* | Rear / Zone A | Bolt with M3 nuts; never hot-glue. |
| **`SW_ESTOP` Mushroom** | **`Ø 22.5 mm`** round hole | Top / Therapist Side | `≥ 55 mm` clear palm-strike zone; no raised lip. |
| **`SW_LOGIC` Toggle** | **`Ø 6.5 mm`** round hole | Front / Zone B | Label `LOGIC PWR`. |
| **Panel LEDs (`×6`)** | **`6× Ø 8.0 mm`** holes *(verify bezel)* | Front / Zone B | `LOGIC 5V`, `COMMS`, `READY`, `ARMED`, `CHOPPER`, `FAULT`. |
| **USB-C Pass-Through** | Aligned slot / bulkhead | Front / Zone B | Strain-relieved direct cable to `ESP32-S3`. |
| **Cable Exits** | `PG13.5` (Rear) + `PG9` (Front) | Opposite Faces | Separates `48 V` / `CAN` from `3.3 V` `I²C`. |
| **Top Service Lid & Window** | Removable lid + **`~120 × 90 × 3 mm`** clear PC/acrylic window | Top Lid | Shows `Board 2` `4–6 mm` slot + red `48V LIVE` LED. |

**Designer Freedom:** External styling, color scheme, chamfers, engraved labels, mounting bracket style onto the vertical T-slot backbone, and external cable combs.

---

## 5. Purpose & How to Use This ICD

The 4 STEP files only give board outlines. This ICD lists what is *around* them: off-board parts that set the enclosure size, safety spacing rules, heat sources, cable-exit faces and panel cutouts. Use it as the checklist for the enclosure CAD:
1. Place the 4 STEP boards in the two zones (Section 1).
2. Add the off-board parts by exact name (Section 2).
3. Apply clearance and cable-exit rules (Section 3) and cutouts (Section 4).
4. Check heat with the estimates below and decide on vents / optional fan.
5. Send the CAD back to Electrical for review before printing or buying.

## 6. What You May Change vs. What You May Not

| Status | Item | Reason |
| :--- | :--- | :--- |
| **FIXED** | Nylon standoffs only; nothing metal or any cable under Board 2's isolation slot | Keeps the 4–6 mm gap between `GND_LOGIC` and `GND_PWR` |
| **FIXED** | Insulating enclosure; nothing electrical bonded to the aluminum frame (no PE, N, GND_LOGIC, GND_PWR) | Mains cord has no earth wire |
| **FIXED** | Two zones (A mains/48 V, B 3.3 V/5 V) and opposite cable-exit faces | Keeps 48 V/CAN away from patient-side wiring |
| **FIXED** | ≥ 25 mm air gap and ≥ 15 mm floor lift around `R_DUMP`; no PLA near it or `PSU1` | Heat in regen bursts (peak ~198 W) |
| **FIXED** | `PSU1` vents unblocked; no exposed 220 V AC terminals | Cooling and shock protection |
| **FIXED** | `SW_ESTOP` on therapist side, Ø 22.5 mm, no raised rim | Must be hit quickly |
| **ASK FIRST** | Standoffs < 10 mm; 3A↔3B harness > 10 cm; enclosure smaller than ~340×240×130 mm; moving Board 2 off the zone line | Electrical re-checks |
| **FREE** | Look/colour, material (ABS/PC/PETG), lid style, vent shape, glands, bracket geometry, LED positions, cable combs, window yes/no | No electrical impact |

## 7. Heat Sources & Optional Fan (ESTIMATES ONLY)

> These are rough hand estimates with assumed efficiency and duty cycle. They were **not** produced with any thermal software and **not** measured. Use them only as a starting point for your own heat-transfer check.

| Source | Typical (est.) | Worst case (est.) | Basis |
| :--- | :--- | :--- | :--- |
| `PSU1` 48 V 15 A | ~10–20 W | up to ~70 W | ~90% efficiency; therapy ~110–190 W out; worst case 720 W |
| `D_BLK` | ~2–4 W | ~12 W | BOM heatsink note |
| `R_DUMP` | ~0–20 W avg | ~198 W short peaks | Duty unknown until control team's simulation |
| Other boards & `PSU_5V` | ~4–6 W | ~8 W | `XL7015`, `LM7805`, `Q_CHOP`, small SMPS |
| **Total (est.)** | **~20–50 W** | **~80 W+ (brief)** | Sum of rows |

**Optional fan:** only if your own heat-transfer check shows natural venting plus the `PSU1` fan is not enough, add one 12 V exhaust fan (60×60 or 80×80 mm) in Zone A with an opposite intake opening, powered from `+12V_AUX` (roughly 0.1–0.2 A, confirm with the fan datasheet). Tell Electrical first.

**Top-lid window (optional):** shows the `48V LIVE` LED and Board 2's slot. The bus caps need ~1–1.5 min to discharge after power-off. If skipped, mount `LED_HV` in a double-insulated panel holder on the Zone A side.
