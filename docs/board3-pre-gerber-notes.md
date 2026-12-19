# Board 3A & 3B (`03A_Power_Busbar` + `03B_Control_Chopper`) — Pre-Gerber Digital Vernier Verification Notes

> **Status:** Active pre-Gerber checklist for the split Power Subsystem (**`Board 3A`: `130.0 × 58.0 mm` Power Busbar & Dump** + **`Board 3B`: `130.0 × 45.0 mm` Control & Chopper Brain**, Metanoia 2-Layer FR-4 Non-PTH).  
> **Rule:** Update the 3 pending `Board 3A` footprints below **before exporting final Gerbers** once measured with a digital vernier caliper (`Board 3B` `U_P1` and `U_P3` are already verified!).

---

## 1. Pending Digital Vernier Measurements (3 Items on `Board 3A`, 1 Ready on `Board 3B`)

| # | Board | RefDes | Part / Value | Current EasyEDA PCB Footprint | Target / Plan Spec to Verify with Vernier | Action Required Before Gerber Export | Status |
| :-: | :-: | :--- | :--- | :--- | :--- | :--- | :---: |
| **1** | **3A** | **`T1–T4`** | `HB9500SS-9.5-2P` (`30 A` barrier terminal, `4×`) | `CONN-TH_HB9500-9.5-2P`<br>Drill: **`2.00 mm`** · Pad: **`3.50 mm`** | `9.5 mm` pitch; `~2.4 × 0.8 mm` flat brass tab (`2.53 mm` diag) → **`2.8 mm` drill / `5.2 mm` pad** | Measure exact brass tab width & thickness on purchased parts; enlarge `T1–T4` drill (`2.0 → ~2.8 mm`) & pad (`3.5 → 5.2 mm`) so tabs drop in without forcing. | **`PENDING VERNIER`** |
| **2** | **3A** | **`R_PRE`** | `47 Ω / 10 W` Ceramic Cement (`RX27-10W`) | `RES-TH_L48.0-W9.5-P52.00-D0.8`<br>Drill: **`1.30 mm`** · Pad: **`2.00 mm`** · Pitch: **`52.0 mm`** | `48 mm` body; `1.0 × 1.0 mm` square lead (`1.41 mm` diag) → **`1.6 mm` drill / `3.2 mm` pad**; `56–58 mm` bent lead pitch | Measure square lead diagonal & bent-lead spacing on physical resistor; enlarge drill (`1.3 → 1.6 mm`), pad (`2.0 → 3.2 mm`), and adjust pitch (`52 → 56–58 mm`) if needed. | **`PENDING VERNIER`** |
| **3** | **3A** | **`C_BUS1, C_BUS2`** | `2200 µF / 100 V` `105 °C` SHDR (`2×`) | `CAP-TH_BD30.0-P10.00-D2.3-FD`<br>Silkscreen: **`Ø 30.0 mm`** · Drill: **`2.30 mm`** · Pad: **`3.50 mm`** · Pitch: **`10.0 mm`** | Physical Makers SHDR caps are **`Ø 22.0 × 40 mm`**, `10.0 mm` pitch, `~2.0 mm` leads (`2.2–2.3 mm` drill OK; optional `4.5 mm` pad for `12 AWG` busbar) | Confirm `Ø 22 mm` body & `10.0 mm` lead pitch with vernier; optionally shrink `Ø 30 mm` silkscreen circle to `Ø 22–24 mm` and widen pads (`3.5 → 4.5 mm`) on Bottom busbar. | **`PENDING VERNIER`** |
| **4** | **3B** | **`U_P1`** | `XL7015_V2` (`5–80 V → 12.0 V` Buck Module) | Custom THT `44.0 × 16.0 mm` (`40.0 × 12.0 mm` 4-corner holes) | **PINOUT & DIMS VERIFIED (from photo):** Outer PCB **`44.0 × 16.0 mm`**, 4 corner holes **`40.0 × 12.0 mm`** (`1.3 mm` drill / `2.8 mm` pad). Top view (`0°`, `VOUT` left / `VIN` right): **`P1 VIN (+20,-6)`**, **`P2 GND (+20,+6)`**, **`P3 VOUT (-20,+6)`**, **`P4 GND (-20,-6)`** mm. | Use custom THT footprint on `Board 3B`, pre-trim output to **`12.00 V`** standalone on bench PSU before connecting `J7_B3`. | **`VERIFIED`** |

---

## 2. Resolved Footprint Update (Completed Before Routing)

| RefDes | Part / Value | Change Applied in EasyEDA Pro | Resulting Clearance | Status |
| :--- | :--- | :--- | :--- | :---: |
| **`U_P3`** | `TL431CLP` (`2.50 V` Ref, `TO-92`) | Replaced natively in Schematic & PCB with **`TO-92-3_L4.9-W3.7-P2.54-L-A`** (`2.54 mm` / `100 mil` wide pitch) at `(74.0, 14.0 mm)`. | Inter-pad gap improved from `0.37 mm` → **`0.74 mm`** (`1.85×` Metanoia `0.40 mm` floor); DRC verified **`0` spacing errors**. | **`DONE`** |

---

## 3. Locked Board 3 Track Widths & Busbar Rules (Synchronized in EasyEDA Pro DRC)

| Net Group | Nets | Locked Width (`1 oz` Bottom) | Reinforcement / Solder Mask | IPC-2221 Thermal Verification |
| :--- | :--- | :---: | :--- | :--- |
| **`48 V` & `GND_PWR` Main Busbars** | `+48V_RAW`, `+48V_PRE_K1`, `+48V_BUS`, `GND_PWR` trunk (`T1 ↔ D_BLK ↔ T2 ↔ C_BUS1/2 ↔ T3/T4`) | **`5.0 mm`** | **Bottom Solder Mask OPEN** (`4.6–5.0 mm`) + **continuous bare `12 AWG` (`4 mm²`) solid copper wire** soldered flat *(reject aluminum scraps & adhesive copper foil tape!)* | `~95%` carried by `12 AWG` wire (`3.3–4.0 mm²`), `< 4 °C` rise @ `20 A`; `4.5 mm` gap at `T1–T4`, `5.16 mm` gap at `C_BUS1/2` |
| **Chopper Dump Loop** | `CHOP_DRAIN` (+ `C_BUS2` → `J_DUMP` branch) | **`3.0 mm`** | Bare `1 oz` copper (**NO wire needed**) | `5.28 A` continuous @ `+10 °C`; `+4.3 °C` @ `3.63 A` worst-case stuck-ON |
| **Precharge & `12 V` Drives** | `PRE_RES_IN`, `+12V_AUX`, `+12V_ESTOP_SAFE`, `K1/K2_COIL_LOW`, `TOTEM_OUT`, `Q_CHOP_GATE` | **`1.5 mm`** | Bare `1 oz` copper (**NO wire needed**) | `3.20 A` continuous @ `+10 °C`; `+0.8 °C` @ `1.02 A` precharge peak |
| **Signals & Kelvin Sense** | `V_SENSE`, `V_REF`, `VS_MID`, `VS_BOT_MID`, `CHOP_GATE_CMD`, `CHOP_SINK`, `ISO_EN_K1/2`, `QK1/2_BASE`, `LED_HV_A` | **`0.5 mm`** | Bare `1 oz` copper (Kelvin `R_S1` & `R_S4/C_S1` directly to `C_BUS1 +/-`) | Clean Metanoia Non-PTH etch margin |
