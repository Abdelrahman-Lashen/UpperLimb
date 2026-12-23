# Robot Handle — Velostat Grip Sensor & TPU Cap Spec (Rev 2.3)

> **Purpose:** Ready-to-send CAD & assembly sheet for the mechanical/3D-printing designer.  
> **3D Visual Reference:** Open `enclosure-wiring/velostat_handle_3d.html` in any browser (works offline; includes interactive 3D stack, explode slider, squeeze simulator, and scaled `100 × 50 mm` cut sheet).

---

## 1. Orientation & Placement on Handle
- **Left side (4 wavy finger grooves):** Fingers curl here. **NO sensor on this side.**
- **Right side (smooth palm spine, directly opposite the 4 finger grooves):** **Mount the sensor + TPU cap here.**
- **Ergonomic Shape (NOT Flat in Hand!):** The **OUTER face of the TPU cap stays smoothly curved/rounded** to match your SolidWorks palm contour. **ONLY the internal pocket** under the Velostat is flat (or a very gentle **single-axis** cylindrical arc across the width — **never** compound double-curvature, which wrinkles Velostat). The TPU cap transitions from **`1.4 mm`** at the center pressing face to thicker rounded edges (`15–20%` gyroid infill where `> 2 mm`).
- When the patient squeezes, the 4 fingers pull from the left and the **palm presses straight onto the curved TPU cap** on the right.

### Layer Order (Inside Handle → Patient Palm)
1. **Rigid Handle Body** (flat recessed pocket on the smooth palm spine)
2. **Bottom Copper Electrode** (`GRIP_RAW` → `J4` Pin 2)
3. **Velostat Sheet** (`S_GRIP`, `0.10 mm` thick)
4. **Top Copper Electrode** (`+3.3V_LOGIC` → `J4` Pin 1, outer AC shield against 50 Hz hum)
5. **Kapton Tape Seal** (`S_GRIP_INS`, sweat/moisture barrier)
6. **Air Gap** (`0.30 mm` resting clearance — zero preload!)
7. **3D-Printed TPU Palm Cap** (touched directly by the patient's palm)

---

## 2. SolidWorks Handle Body — Pocket & Wire Exit Dimensions

| Feature | Exact Value | Notes |
| :--- | :--- | :--- |
| **Pocket Height** | **`92.0 mm`** | Flat recessed floor (fits `90 mm` Velostat + `1 mm` end clearance) |
| **Pocket Width** | **`27.0 mm`** | Flat floor (fits `25 mm` Velostat + `1 mm` side clearance) |
| **Pocket Depth** | **`0.60 mm`** | Uncompressed sensor + Kapton stack is **`~0.41 mm`** (fits w/ zero pinching) |
| **Pocket Corner Radius** | **`R 2.0 mm`** *(optional)* | Avoid sharp stress corners |
| **Wire Exit Channel** | **`18.0 × 2.5 mm`** slot | At **bottom neck** going into hollow handle cavity *(or 2× `Ø 3 mm` holes, `12 mm` ctr-to-ctr)* |
| **TPU Cap Retention** | Slip-fit / side groove **or** end tabs | Mount screws/clips **OUTSIDE** the `92 × 27 mm` active pocket — **zero clamping preload on sensor!** |

---

## 3. Velostat Sheet Cutting Plan (`100 × 50 mm` Future Electronics Sheet)

Make **1 lengthwise cut at `25.0 mm`** (zero waste):

| Piece | Size | Purpose |
| :--- | :--- | :--- |
| **Strip 1 (Active)** | **`90.0 × 25.0 × 0.10 mm`** | Goes inside the handle pocket |
| **Test Coupon** | **`10.0 × 25.0 × 0.10 mm`** | Bench-test resistance before sealing |
| **Strip 2 (Spare)** | **`100.0 × 25.0 × 0.10 mm`** | Full backup sensor — store flat in anti-static bag |

---

## 4. Copper Foil & Kapton Tape Assembly Numbers

| Part / Feature | Exact Value | Rule |
| :--- | :--- | :--- |
| **Copper Tape Used (`S_GRIP_CU`)** | `5.0 mm × 15 m` roll | Total used per sensor: **`~0.81 m`** (~5.4% of roll) |
| **Bottom & Top Electrode Size** | **`82.0 × 18.5 mm`** each | Lay **4 parallel `5.0 mm` strips** with **`0.5 mm` overlap** (`4×5 − 3×0.5 = 18.5 mm`) |
| **Active Sensing Overlap Area** | **`1,517 mm²` (`15.2 cm²`)** | Keep both electrodes directly aligned over each other |
| **Velostat Overhang — L / R** | **`3.25 mm` each side** | `(25.0 − 18.5) / 2` — **mandatory** to prevent edge shorts |
| **Velostat Overhang — Top / Bot** | **`4.0 mm` each end** | `(90.0 − 82.0) / 2` — **mandatory** to prevent edge shorts |
| **Exit Tab Separation** | **`12.0 mm` ctr-to-ctr** | Stagger Bottom tab LEFT & Top tab RIGHT at bottom neck |
| **Solder Joint Keep-Out** | **`≥ 6.0 mm` outside overlap** | **NO solder lumps inside the squeeze zone** (solder cross-bus at exit end) |
| **Kapton Seal (`S_GRIP_INS`)** | `10 mm × 30 m` roll | 2 overlapping top layers (`3 mm` overlap), extend **`≥ 5.0 mm` past every Velostat edge** + 1 insulating strip between exit tabs |
| **Total Uncompressed Stack** | **`~0.41 mm`** | `0.065` Bot Cu + `0.10` Velostat + `0.065` Top Cu + `0.12` Top Kapton + `0.06` Bot seal |

---

## 5. 3D-Printed TPU Palm Cap — CAD Dimensions

| CAD Feature | Exact Value | Critical Reason |
| :--- | :--- | :--- |
| **Outer Cap Footprint & Shape** | **`~96.0 × 32.0 mm` (Curved)** | Smooth **ergonomic rounded outer profile** matching the SolidWorks palm spine (patient never feels a flat slab!) |
| **Inner Backing / Pocket Shape** | **Flat** *(or gentle 1-axis arc)* | Keeps Velostat crease-free. **NO compound double-curvature** (sphere/spoon). Thicker TPU edges use `15–20%` Gyroid |
| **Pressing Wall Thickness** | **`1.4 mm`** *(TPU `90A` / `85A`)*<br>**`1.0–1.2 mm`** *(if TPU `95A`)* | Too thick = stiff arch bridges force away from Velostat & kills weak-grip reading |
| **Inner Force-Concentrator Ridge** | **`80.0 × 15.0 × 0.60 mm`** proud | Flat smooth ridge **inside** the `82 × 18.5 mm` Cu overlap — funnels weak/off-center squeezes straight into the sensor |
| **Resting Air Gap (to Kapton)** | **`0.30 mm`** *(range `0.20–0.50 mm`)* | **Zero resting preload** — prevents false baseline reading when untouched |
| **Inner Face Surface** | **Flat & smooth** | No rough stair-step ridges digging into Velostat/Kapton |

---

## 6. TPU Filament Choice & Slicer Settings

**Hardness Priority (Best for Sensor Accuracy):**
1. **`TPU 90A` (BEST overall)** — minimal edge-bridging dead-zone + crisp snap-back + low creep.
2. **`TPU 85A`** — softest for very weak stroke grips (needs direct-drive extruder; slightly more slow creep).
3. **`TPU 95A` (easiest in Cairo — eSUN / Sunlu / Eryone)** — use **`1.0–1.2 mm`** pressing wall so it stays compliant.

| Slicer Setting | Recommended Value |
| :--- | :--- |
| **Nozzle / Layer Height** | `0.4 mm` / `0.16–0.20 mm` |
| **Perimeters / Walls** | `2` walls (`0.8 mm`) |
| **Infill (zones `> 2 mm` thick only)** | **`15–20%` Gyroid** |
| **Nozzle / Bed Temp** | `220–230 °C` / `40–50 °C` *(use glue stick / painter's tape release on PEI!)* |
| **Print Speed** | `25–35 mm/s` |
| **Cooling Fan** | `30–50%` |
| **Retraction** | `0.8 mm` (direct-drive) · `2–3 mm` slow (Bowden) |
| **Print Orientation** | **Flat inner pressing face DOWN** on a smooth build plate |
| **Filament Drying** | `50 °C × 4 hours` if stringy/popping |

---

## 7. Quick Electrical Wiring & Bench Check (Rev 2.3 Board 1)
- **Top Cu (Outer, palm-facing)** → **`J4 Pin 1` (`+3.3V_LOGIC`)**
- **Bottom Cu (Inner, handle-facing)** → **`J4 Pin 2` (`GRIP_RAW`)** → `R3 (10 kΩ 1%)` → `U4 (GS6002-SR)` → `R4 (10 kΩ) + C6 (1 µF)` (`15.9 Hz` LPF) → `ADS1115 (A0, 0x48)`
- **Before final closing/gluing:** Measure sensor resistance with the TPU cap fitted:
  - **Unpressed:** **`> 30–50 kΩ`** (if it drops sharply just from mounting the TPU cap, shave **`0.3 mm`** of resting preload!).
  - **Light → Hard squeeze:** Smooth drop down into **`~100 Ω – 5 kΩ`**.
  - **Before use:** Pre-squeeze **10–20×** to settle Velostat, and run a **1 s zero-tare** in firmware at session start.
