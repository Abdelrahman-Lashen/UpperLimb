# Upper-Limb Rehabilitation Robot — Full Electrical Context, Settled Decisions & Open Items Ledger (Rev 2.3)

> **Purpose of This Document:** Complete, self-contained single-source-of-truth for the **Rev 2.3 (Locked)** electrical system design (supersedes `archive/Project_Context_and_Decisions_v2.2.md`). Use this file to onboard teammates, feed full context into future AI sessions, drive EasyEDA PCB generation, and prepare for your graduation defense.
>
> **Project:** 2D (XY-Plane) Gamified Upper-Limb Rehabilitation Robot  
> **Electrical Revision:** **Rev 2.3 (Locked & Audited)**  
> **Target Sourcing Market:** Cairo, Egypt (**Makers Electronics**, **Future Electronics Egypt**, **RAM Electronics**, **Ampere Electronics**, **Free Electronic**, **UGE Electronics**, **Flux Electronix**, **Micro Ohm**, **ToolTech / Gahzly**, **Bab El-Louq / El-Gomhoria / El-Sabtia / Solar Market Egypt**)  
> **Total Prototype Electronics Budget (incl. spares, excl. 2× RS03 — Live Cairo Audit):** **`10,668.53 EGP`** (**`1,165.00 EGP`** **PURCHASED** on El-Gomhoria across `3` items [`Xoren XMC 18A` `490` + `3× ETI EFD 10` `480` + `3× ETI 10×38 gG` `195`] + **`8,233.53 EGP`** Online-Verified across `97` items [incl. `K1_PILOT` & `MOV_K1`] + **`1,270.00 EGP`** remaining `STREET-MARKET ONLY` allowance across `12` items + `2` zero-cost tracked rows [`#111` Borrowed Lab Tools, `#112` Owned RS03 Actuators] — **`114` unique line items** 1-for-1 synchronized across `bom/Master_BOM.md`, `bom/Master_BOM.csv`, and `system/rehab_robot_studio.html`)

---

## 1. What Changed From Rev 2.2 → Rev 2.3 (Locked Additions)

1. **Enclosure Mounting Location LOCKED (Back of Aluminum Extrusion Backbone):**
   - `ENC1` (`~340 × 240 × 130 mm` ventilated ABS/PC 2-Zone box) bolts directly onto the **BACK of the vertical aluminum extrusion backbone** (opposite the front-facing coaxial `2× RS03` actuators & hollow-tube 5-bar arm).
   - Because both `RS03` motors sit stationary on the vertical tower, `16 AWG` motor power + `24 AWG` CAN + `16 AWG PE` travel only `~15–25 cm` with **zero bending flex**.
   - **Hollow Aluminum Arm Tubes & Anodized `PE` Rule:** Moving 5-bar links are hollow aluminum tubes carrying **`GND_LOGIC` (`3.3 V`) ONLY** (`CAB_ARM` + `J4` Velostat via rubber grommets around `AS5600` axial magnet joints — zero Deadman wires needed in the arm!). If extrusions arrive anodized, sand a `10×10 mm` bare shiny patch under the M4/M5 `PE` ring lug + star lock washer (if raw bare aluminum, bolt directly); verify `< 1.0 Ω` across vertical backbone & clamp rails.
2. **`K1` (`Xoren XMC 18A` `220 V AC` + `K1_PILOT` `12 V DC` + `MOV_K1`), Off-Board `K2` (`MY4N-J 12VDC`) & `Q_K1 = TIP122` LOCKED:**
   - **PURCHASED Off-Board 3-Pole Contactor (`K1 = Xoren Electric XMC 18A`, `490 EGP` El-Gomhoria):** Turkish `IEC 60947-4-1` 3-pole contactor (`40 A AC1 / 18 A AC3`, `220 V AC` coil). Wire **ALL 3 main poles in series** (`1/L1→2/T1 → 3/L2→4/T2 → 5/L3→6/T3` = **6 air gaps @ `8 V`/gap** on `48 V` bus).
   - **Off-Board DIN-Rail Interposing Pilot Relay (`K1_PILOT = MY4N-J 4PDT 12VDC + PYF14A` Socket, `95 EGP`, Makers Electronics):** Mounted on Zone A DIN rail beside `K1` and `K2` (identical to `K2` for 100% shared spares!). Board 3 `J_K1_COIL` (`+12V_ESTOP_SW` / `Q_K1 TIP122`, `~75 mA` — **zero PCB redesign**) drives `K1_PILOT`'s `12 V DC` coil (`P14+/P13-`); **2 NO poles switch BOTH `L` & `N`** (`220 V AC` tapped after `J_IEC` switch & `5 A` fuse) to `XMC 18A A1/A2`, keeping `220 V AC` 100% off all PCBs and dead on both coil pins when OFF.
   - **Mandatory AC Coil EMI Suppressor (`MOV_K1 = 10D471K` / `14D471K`, `275 V AC / 470 V` Varistor):** Heat-shrink insulated and wired in parallel directly across `XMC 18A A1–A2` to absorb `220 V AC` turn-off spikes (protects `K1_PILOT` contacts & `ESP32`/CAN; **NEVER put `1N4007` across an AC coil!**). Precharge handoff overlap bumped **`50 ms` → `100 ms`** (`K2 ON 1.1 s` → `K1_PILOT ON` → wait **`100 ms`** for `K1_PILOT + XMC 18A` pull-in → `K2 OFF`).
   - **Off-Board 4-Pole Series Precharge Relay (`K2 = MY4N-J 4PDT 5A 12VDC` + `PYF14A` Socket, Makers Electronics):** Mounted in Zone A beside `K1_PILOT`. All **4 NO poles wired in series** (`9→5→10→6→11→7→12→8` via 3 short `18 AWG` jumpers → **`12 V/gap`**, below the `~14 V` silver-contact DC arc threshold, arc-proof even on a dead-short E-Stop!). Coil `P14(+)/P13(-)` (`~75–80 mA`) fed from Board 3 `J_K2_COIL` (`Q_K2 = BD139` after NC E-Stop); switch loop `P9/P8` connects via Board 3 `J_K2_SW` to on-board `R_PRE (47 Ω / 10 W)`.
   - **`Q_K1 = TIP122` (`TO-220`, Darlington `h_FE ≥ 1,000`, pinout `1:B, 2:C, 3:E`) LOCKED as Default on Board 3:** Drives `K1_PILOT` (`~75 mA`, rated up to `3 A`) cold while eliminating the `BD139` (`1:E, 2:C, 3:B`) reversed-pinout swap trap. `BD139` (`TO-126`) remains on `Q_K2` and `Q_DRV1`.
   - **Strictly Rejected:** Single `JQX-15F (T90)` / `SLA-12VDC` (`28–30 V DC` — welds on `48 V` E-Stop), `24 V` coil powered on `12 V`, `SSR-40DD` alone for `K1`, and `SRD-12VDC` sugar-cubes (`30 V DC` single gap).
3. **Board 3 Split Hybrid Architecture LOCKED — `Board 3A` (`129.49 × 70.51 mm` Power Busbar & Dump) + `Board 3B` (`118.89 × 56.00 mm` Control & Chopper Brain):**
   - **On `Board 3A` PCB (`129.49 × 70.51 mm`, `5.0 mm` Bottom mask-open + continuous bare `12 AWG` solid copper wire):** Heavy `30 A` barrier screw terminals (`T1–T4`, `4× 2P` `HB9500SS`, `1.30×2.80 mm` oval slots / `4.20×2.60 mm` pads), `D_BLK` (`MBRF30100CT` `TO-220F` isolated, Pins `1+3` tied, `P2` staggered `+5 mm`, `21 mm` vertical space for tall/slim heatsink), `C_BUS1/2` (`2× 2200 µF / 100 V`, `Ø 22 mm / 10.0 mm` pitch, `24.66 mm` ctr, `2.00/4.20 mm`), `R_BLEED`, hardwired `LED_HV` (`48V LIVE` Zone A safety indicator under top acrylic window), `R_PRE (47 Ω / 10 W, 1.35/2.80 mm, 52 mm pitch)` + `J_K2_SW`, **`R_G1 (22 Ω / 0.5 W)` + `R_G2 (10 kΩ)`** *(fail-safe gate clamp & $\zeta=1.15$ damping ON `3A`!)*, `Q_CHOP` (`IRF540N` staggered `P2`, mica-insulated `HS_CHOP`), `D_FW` (`HER308` OR `SR3100`), `J_DUMP` (`CHOP_DRAIN = 3.0 mm`, **solder-masked**).
   - **On `Board 3B` PCB (`118.89 × 56.00 mm`, `0.5–1.2 mm` traces ONLY, `0` Top tracks, `0` vias):** `C_48IN (100 nF / 100 V)` harness snubber, `U_P1 (XL7015_V2, 41.02×12.95 mm THT)` + `C_AUX1/2`, `J7_B3`, `J_ESTOP`, `J_K1_COIL` (`+12V/-`), `J_K2_COIL` (`+12V/-`), `Q_K1 (TIP122)`, `Q_K2 (BD139)`, `D_FLY1/2`, `R_P1–P4`, `R_S1–S4`, `C_S1`, **`TP_VSENSE`** (`2.22 V @ 48 V` bring-up check), `U_P3 (TL431, 2.54 mm pitch, C_REF DNP)`, `U_P4 (LM393P)`, `Q_DRV1/2 (BD139/BD140)`, `C_DRV1/2`.
   - **Poka-Yoke Inter-Board Harness (`≤ 10 cm`, `~17 EGP` BOM delta):** **`J_3A_HV ↔ J_3B_HV` (`KF301-2P` — `48 V` ONLY, zero `GND`!):** `P1: +48V_RAW` (pre-diode at `T1 P1`), `P2: +48V_BUS_SENSE` (Kelvin at `C_BUS1+`); **`J_3A_CTRL ↔ J_3B_CTRL` (`KF301-3P`):** `P1: TOTEM_OUT` (twisted w/ `P2`), `P2: GND_PWR` (`Q_CHOP S/C_BUS2-`), `P3: GND_SENSE` (Kelvin star isolated on `3B`, joined at `C_BUS1-` on `3A`).
   - **Exact 6-Step Bus Order on Board 3A:** `PSU1 (+48V)` → Off-board `F1` (`ETI 16 A gG` in `EFD 10`) → `T1` *(pre-diode tap via `J_3A_HV P1` to `3B XL7015`)* → `D_BLK (P1+P3 → P2)` → `T2 P1 (TO_K1)` *(parallel `J_K2_SW` → off-board `MY4N-J` 4-pole series → on-board `R_PRE 47 Ω`)* → Off-board `K1` (`Xoren XMC 18A` 3 poles in series, switched via `K1_PILOT` + `MOV_K1`) → `T2 P2 (FROM_K1)` → `C_BUS1/2` + `R_BLEED` + `LED_HV` + `Q_CHOP/D_FW/J_DUMP` + `T3/T4` → Off-board `F2/F3` (`2× ETI 10 A gG` in `EFD 10`) + matching `GND_PWR` busbar.
   - **Off-Board Chassis-Bolted (Zone A — DIN Rail + Chassis):** `PSU1`, `PSU_5V`, `3× ETI EFD 10` (`F1 16A`, `F2/F3 10A` — **PURCHASED**), `K1` (`Xoren XMC 18A` `220 V AC` — **PURCHASED**) + `MOV_K1` (`10D471K`), `K1_PILOT` (`MY4N-J 12VDC + PYF14A`), `K2` (`MY4N-J 12VDC + PYF14A`), and `R_DUMP (15 Ω / 100 W)` on its `150×100×3 mm` aluminum plate (`≥ 25 mm` wall/wire clearance!).
4. **Full 2-Layer Enclosure Indicator Panel & Safety-Backup Buzzer LOCKED:**
   - **Layer A (2 Hardwired Pilots — Zero MCU):** White `LOGIC 5V` (`R_PWR 1 kΩ` across `+5V_LOGIC`, carried on `J_PANEL Pin 1`) + Red `48V LIVE` (`LED_HV` + `R_HV 15 kΩ / 0.5 W` directly across `C_BUS1/2`, visible through clear acrylic lid window during the `~100 s` `R_BLEED` drain).
   - **Layer B (`J_PANEL` Upgraded to `8-Pin JST-XH`, All 6 Panel `GND_LOGIC` LEDs in 1 Plug, resistors on Board 1):**
     - `P1`: `LOGIC 5V` (White, hardwired via `R_PWR 1 kΩ` to `+5V_LOGIC` — zero MCU!).
     - `P2`: `COMMS` (Blue, **`GPIO39`, `100 Ω`** for `~2.9 V` blue $V_f$!) — monitors `< 100 ms` USB heartbeat + both `RS03` CAN frames.
     - `P3`: `READY` (Yellow, **`GPIO40`, `330 Ω`**) — `4 Hz` blink during `1.1 s` `K2` precharge, solid in standby.
     - `P4`: `ARMED` (Green `LED1`, **`GPIO17`, `330 Ω`**) — solid when `K1` closed + Deadman held + `500 Hz` torque active.
     - `P5`: `CHOPPER` (Orange, **`GPIO41`, `330 Ω`**) — mirrors `CHOP_IN` (`GPIO16`) with `150 ms` pulse-stretch.
     - `P6`: `FAULT` (Red, **`GPIO42`, `330 Ω`**) — solid on hardware E-Stop (`GPIO15`), `5 Hz` blink on soft/watchdog fault.
     - `P7–P8`: `GND_LOGIC` dual common cathode return. *(Free spare GPIOs remaining: `GPIO1, 2, 21`.)*
   - **`BZ1` Hybrid Buzzer Rule (`GPIO18`):** Windows laptop speakers handle friendly therapy/game audio; hardware `BZ1` stays on Board 1 strictly as a **critical safety backup** (silent during boot, normal therapy, and chopper dumps; `1× 600 ms` rising-edge tone then mute on hardware E-Stop; `2× 150 ms` chirps on watchdog/sensor/motor fault; optional `100 ms` chirp on precharge complete).
5. **External Cable Protection, Therapist Foot Pedal, Op-Amp `GS6002-SR` & `15.9 Hz` Filter Audit (Locked):**
   - **Therapist Foot Pedal Deadman (`OUMIK FS-1`, `85 EGP`, Makers Electronics):** Replaces the handle button (`PBS-110-NO`) so weak/stroke patients keep their hand relaxed on the Velostat handle and **zero Deadman wires enter the moving hollow arm**. Plugs directly into stationary `ENC1` (`J5` / `GPIO6`, extended from its `25 cm` pigtail to `~2 m` via `2× 22 AWG` flexible twisted cable). Wire `COM → GND_LOGIC`, `NO → GPIO6` (active-LOW fail-safe: foot lifted or cable unplugged → instant `0 Nm` pause), protected by `D5 (BAT54S)` + **`C_DEAD (100 nF)`** EMI filter cap + `20–30 ms` firmware debounce.
   - **Grip Op-Amp (`U4 = GS6002-SR`, `SOP-8`, UGE Electronics) & True `15.9 Hz` Anti-Aliasing Filter (`R4 = 10 kΩ`):** Verified `GS6002-SR` (`+1.8–6.0 V`, Rail-to-Rail I/O, `1 MHz`, `0.8 V/µs`, `1 pA` bias, `3.5 mV` max offset, embedded RF Anti-EMI filter; tie unused Ch B: `P5 INB+ → GND_LOGIC`, `P6 INB- → P7 OUTB`; grab a `SOP-8→DIP-8` adapter if breadboarding). Corrected `R4` from `1 kΩ` (`159 Hz`) to **`10 kΩ`** paired with `C6 = 1 µF` for true $f_c = 1 / (2\pi \cdot 10\,\text{k}\Omega \cdot 1\,\mu\text{F}) = \mathbf{15.9\text{ Hz}}$ (`-10.4 dB` @ `50 Hz` Egypt mains hum, `-18 dB` @ `125 Hz` Nyquist for `250 SPS` `ADS1115`).
   - **ESP32-S3 GPIO Audit & `R_BZ_PD`:** Full datasheet audit verified zero strapping pins (`0, 3, 45, 46`), zero Flash/Octal PSRAM (`26–37`), zero onboard RGB (`38, 48`), UART0 (`43, 44`) free; added **`R_BZ_PD (10 kΩ)`** pull-down on `GPIO18` (`BZ1`) to eliminate boot chirps.
   - **Cable Protection & Mounting:** `18 AWG` E-Stop + `22 AWG` foot pedal extension cable (`W_ESTOP`), braided PET wire sleeving (`SLV_PET`), PG cable glands + hollow-tube rubber grommets (`GLD_GRM`), and backbone T-slot mounting kit + clear acrylic inspection window (`HW_EXT`).

---

## 2. Non-Negotiable Architecture Invariants (Inherited from Rev 2.2 & Locked in Rev 2.3)

### 2.1 Three Strictly Separated Reference Domains
| Domain | Reference / Terminals | What Lives Here | Mandatory Multimeter Check |
| :--- | :--- | :--- | :--- |
| **`GND_LOGIC`** | Safe Patient & Laptop Island (`3.3 V / 5 V`) | Laptop USB-C, `PSU_5V (-V)`, Board 1, `J_PANEL` LEDs, Hollow Arm (`TCA9548A`, `3× AS5600`, Velostat, Deadman), Board 2 Left | **`GND_LOGIC ↔ GND_PWR = OL`**<br>**`GND_LOGIC ↔ PE = OL`** |
| **`GND_PWR`** | Floating `48 V` SMPS `COM (-V)` | `PSU1 (-V)`, Board 2 Right (`MCP2551`, `LM7805`), Board 3 (`XL7015`, `K1`/`K2` drivers, `4,400 µF`, `LED_HV`, Brake Chopper), `2× RS03 (-)` | **`GND_PWR ↔ PE = OL`** |
| **`PE` (`⏚`)** | Mains Protective Earth (`16 AWG` Grn/Yel) | `IEC C14 ⏚`, `PSU1 ⏚`, `PSU_5V ⏚`, vertical Aluminum Extrusion Backbone (sand if anodized + M4/M5 crimp ring + star lock washer) | **`IEC ⏚ ↔ PSU1 ⏚ ↔ PSU_5V ⏚ ↔ Backbone < 1.0 Ω`** |

### 2.2 All 6 Locked Egypt Substitutions (Live-Audited & Verified)
1. `ISO1042 / ADuM1201BR` → **`2× 6N137`** (cathode-driven non-inverting; **`U_B1B` RX Pin 8 & 7 → `+5V_LOGIC` (`J6 Pin 1`)**, Pin 6 pulls up to `+3.3V_LOGIC` via **`470 Ω`**; `R_6N3 = 470 Ω`; **reject `ADuM1200ARZ`**).
2. `MCP1407 / TC4420` → **`BD139 + BD140`** emitter-follower totem pole (`R_G1 = 22 Ω / 0.5 W`, `R_PU1 = 2.2 kΩ`, local `100 nF + 10 µF` across collectors).
3. `9.76 kΩ 1%` → **`8.2 kΩ 1% + 1.5 kΩ 1%` Fixed Series (`9.70 kΩ`)** — zero trimmer (`54.5 V ON / 52.1 V OFF`; `±3%` guaranteed `50.5–56.1 V`).
4. `USBLC6-2SC6` → **`BAT54S`** dual series Schottky ESD clamps (`D1–D5`) + nylon standoffs & 3D-printed boxes on arm sensors.
5. `PESD1CAN` → **`NUP2105L`** (`onsemi` `SOT-23-3` automotive CAN bus ESD TVS, in stock @ **UGE Electronics `17.96 EGP`** — `±24 V` bidirectional, `±30 kV` IEC 61000-4-2 ESD, `350 W / 8 A` surge, `≤ 30 pF`; `P1: CAN_H`, `P2: CAN_L`, `P3: GND_PWR`; replaces the 5-diode steering bridge & rejects direct `P6KE6.8CA`).
6. `SR5100` (OOS online) → **`HER308`** (`1000 V / 3 A / 70 ns / 150 A` surge, Makers `5 EGP`) **OR** **`SR3100`** (`100 V / 3 A` Schottky, FreeElec `6 EGP`) — exact `DO-201AD` THT drop-in across `R_DUMP` (`≤ 3.63 A` microsecond inductive clamp; reject `SR560`/`1N5822`/`1N5408`).

### 2.3 Locked Pinouts & Harnesses (Rev 2.3)
- **`J6` (`10-Pin JST-XH`, B1 ↔ B2, `GND_LOGIC`):** `1:+5V_LOGIC (REQ for U_B1B P8/P7)`, `2:+3.3V_LOGIC`, `3:GND_L`, `4:CAN_TX(GPIO4)`, `5:CAN_RX(GPIO5)`, `6:EN_K1(GPIO14, R5 10k PD)`, `7:EN_K2(GPIO7, R19 10k PD)`, `8:ESTOP_IN(GPIO15)`, `9:CHOP_IN(GPIO16)`, `10:GND_L`.
- **`J7` (`6-Pin JST-XH`, B2 ↔ B3, `GND_PWR`):** `1:+12V_AUX`, `2:GND_PWR`, `3:EN_K1(Q_K1)`, `4:EN_K2(Q_K2)`, `5:ESTOP_12V_TAP`, `6:CHOP_SINK(LM393 Ch B Pin 7)`.
- **`J1_ARM` (`5-Pin KF301`, B1 ↔ Hollow Arm `TCA9548A`):** `1:+3.3V_LOGIC`, `2:GND_L (+ Shield @ B1 ONLY)`, `3:SDA(R17 100Ω, GPIO8)`, `4:SCL(R18 100Ω, GPIO9)`, `5:RST(GPIO10)`.
- **`J_PANEL` (`8-Pin JST-XH`, B1 ↔ Therapist Side Panel, `GND_LOGIC`):** `1:LOGIC 5V White (+5V_L, 1 kΩ)`, `2:COMMS Blue (GPIO39, 100 Ω)`, `3:READY Yellow (GPIO40, 330 Ω)`, `4:ARMED Green (GPIO17, 330 Ω)`, `5:CHOPPER Orange (GPIO41, 330 Ω)`, `6:FAULT Red (GPIO42, 330 Ω)`, `7-8:GND_LOGIC`.
- **`J_CAN1, J_CAN2` (`2× KF301-3P`, B2 ↔ `RS03` `GH1.25` Pigtails, `GND_PWR`):** `1:CAN_H`, `2:CAN_L`, `3:GND_PWR`.
- **Grip, Therapist Foot Pedal & Buzzer:** `J4` = Future Electronics Velostat (`10×5 cm`) → `R3 (10 kΩ)` → `U4` (`GS6002-SR`, `SOP-8`, unused Ch B `P5→GND_L, P6→P7`) → **`R4 (10 kΩ) + C6 (1 µF)` (`15.9 Hz` LPF)** → `ADS1115 (0x48, I2C1 GPIO11/12/13)`; `J5` = Therapist Foot Pedal (`OUMIK FS-1` on `ENC1`, `COM→GND_L, NO→GPIO6`, `R7 10 kΩ PU`, `C_DEAD 100 nF` EMI cap); `BZ1` = `GPIO18` (`R_BZ_PD 10 kΩ` PD) → `1 kΩ → 2N2222A + 1N4148`.

---

## 3. Complete Workspace Deliverable Inventory (Rev 2.3 Synchronized)

### Core Specifications & BOM
1. `AGENTS.md` — Internal workspace rules & locked Rev 2.3 electrical invariants *(local engineering rulebook, excluded from repo)*.
2. [system-architecture.md](system-architecture.md) — This master Rev 2.3 context & decision ledger.
3. [Master_BOM.md](../bom/Master_BOM.md) & [Master_BOM.csv](../bom/Master_BOM.csv) — Live-audited **114-item / `10,668.53 EGP`** Cairo BOM (`1,165.00 EGP` PURCHASED on El-Gomhoria + `8,233.53 EGP` online-verified across `97` items + `1,270.00 EGP` remaining street-market allowance across `12` items + `2` zero-cost tracked rows; synced w/ `schematic-plan.md`: `XMC 18A` + `K1_PILOT` + `MOV_K1`, `3× ETI EFD 10` `16A/10A`, `J_PANEL` `8P`, `J_CAN1/2` `KF301-3P`, `D_TVS = NUP2105L`, `C_REF` `DNP`).
4. `BOM_Buy_First_Priority.md` — Internal Tier-1A/1B Cairo stock-risk purchasing run guide (`19` buy-first BOM rows / `4,900.72 EGP`; `20` Studio `TIER1_IDS` incl. `T1–T4` = `4,928.72 EGP`) *(local procurement checklist, excluded from repo)*.
5. [schematic-plan.md](schematic-plan.md) — Complete pin-by-pin netlist for all **4 EasyEDA Pro boards** (`01_Board1`, `02_Board2`, `03A_Board3A_Power_Busbar`, `03B_Board3B_Control_Chopper`) + `00_System_Wiring` reference sheet + Egypt fab DFM rules (`Nouri` 2-layer PTH & `Metanoia`/1-layer safeguards).
6. [pcb-layout-plan.md](pcb-layout-plan.md) & [prefab-final-audit-log.md](prefab-final-audit-log.md) — Complete PCB floorplan rulebook (`B1: 100.00×75.00`, `B2: 77.81×70.00`, `B3A: 129.49×70.51`, `B3B: 118.89×56.00 mm`) & 4/4 signed-off Gerber audit log.
7. [indicators-and-fsm.md](indicators-and-fsm.md) — Complete 2-layer indicator architecture, `J_PANEL` (`8P`) pinout, `BZ1` backup rules & 8-state (`S0–S7`) truth table.
8. [enclosure-and-wiring.md](enclosure-and-wiring.md) — Electrical-to-Mechanical ICD for the backbone-mounted 2-zone enclosure & hollow arm routing.

### Interactive Offline HTML Engineering Tools
9. [rehab_robot_studio.html](../visuals/rehab_robot_studio.html) — Full matte-precision Engineering Workbench (Interactive System Map, 5 Block Diagrams, 4 EasyEDA-Style Schematics, 5 Live Labs, **114-item** BOM w/ Tier-1 Buy-First filter, Accordion Defense Q&As & 4-Phase Bring-Up).
10. [indicators_state_machine_visual.html](../visuals/indicators_state_machine_visual.html) — Tactile Front-Panel Hardware Simulator, Directed 8-State FSM Graph & Optional Real Web-Audio Piezo Tones.
11. [enclosure_floorplan_visual.html](../visuals/enclosure_floorplan_visual.html) — Backbone-Mounted Enclosure Cutaway Blueprint, On-PCB vs. Off-Board Hardware Split & Interactive Wire Harness Filters.
12. [wire_harness_3d.html](../visuals/wire_harness_3d.html) — Interactive 3D Wire Harness & Routing Visualizer (`GND_LOGIC` / `GND_PWR` / `CAN` / `PE`).
13. [pcb_layout_floorplan_visual.html](../visuals/pcb_layout_floorplan_visual.html) — Interactive PCB floorplan & routing visual companion.

---

## 4. Open / Next Workstreams (Final Pre-Gerber & Bring-Up)
- [x] **Interactive 3D HTML Wire Harness Viewer:** Completed as [wire_harness_3d.html](../visuals/wire_harness_3d.html) (update geometry further if multi-angle CAD photos arrive).
- [x] **All 4 Boards Pre-Gerber Vernier & Gerber Audit (`4/4` PASS — Fab-Ready for Metanoia Egypt):** Verified all 4 Gerber zips (`hardware/gerbers/`) — `board1_control_logic_gerbers.zip` (`100.00×75.00 mm`), `board2_isolation_can_gerbers.zip` (`77.81×70.00 mm`), `board3a_power_busbar_gerbers.zip` (`129.49×70.51 mm`), `board3b_control_chopper_gerbers.zip` (`118.89×56.00 mm`). See [prefab-final-audit-log.md](prefab-final-audit-log.md).
- [x] **Submit Fabrication Order to Metanoia Egypt (SENT 2026-12-22):** Attached all 4 verified Desktop zips (`PCB_LOGIC.zip`, `PCB_Isolation.zip`, `PCB_3A.zip`, `Board_3B.zip`) with exact drill-size, double-sided via soldering (`42` B1 / `14` B2), `B2` `3× 2.0 mm` NPTH isolation slot, and `B3A` `8× 1.30×2.80 mm` slot + `GBS` busbar opening notes.
- [ ] **Physical Delivery Checks:** Measure `XMC 18A` `220 V AC` coil (`400–1,500 Ω`) & unpowered `OL` on all 3 poles, verify `K1_PILOT` & `K2` (`MY4N-J`) are stamped **`12VDC`** (`~160 Ω`, LED polarity `P14+/P13-`) and beep-test `K2`'s 4-pole series path (`9→5→10→6→11→7→12→8` on `PYF14A`) + `K1_PILOT`'s double-pole `L/N` contacts, verify `OUMIK FS-1` foot pedal `COM`/`NO` wires with continuity mode, verify `RS03` `XT30`/`XT60` & `GH1.25` plugs, and verify `AS5600` magnets are **diametric** and check onboard pull-ups.
