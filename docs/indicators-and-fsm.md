# Upper-Limb Rehabilitation Robot — Indicators, Buzzer & State Machine Plan (Rev 2.3 Locked)

> **Purpose:** Complete electrical, mechanical, and firmware specification for the enclosure status panel, hardwired safety pilot indicators, `J_PANEL` harness, and `BZ1` safety-backup buzzer.
> **Interactive Companion Visual:** Open [indicators_state_machine_visual.html](file:///c:/Users/DELL/.gemini/antigravity/scratch/rehab-robot-electrical/indicators-fsm/indicators_state_machine_visual.html) in any browser to test the tactile front panel, live 8-state FSM graph, `48V LIVE` cap discharge window, and synthesized piezo buzzer tones.
> **Applies to:** Board 1 (`GND_LOGIC`) + Board 3 (`GND_PWR` `48V LIVE` pilot only).
> **Design Standard:** IEC 60073 medical/industrial indicator color coding; **zero `48 V` or `220 V` wires on the operator logic panel.**

---

## 1. Two-Layer Indicator Architecture

To guarantee truthful safety visibility even if firmware crashes or the ESP32-S3 is unpowered, indicators are split into **two strictly isolated layers**:

### Layer A — Hardwired Safety Pilot LEDs (Zero Software / Zero MCU Dependency)

| Ref | Panel Label | Color (Cairo Spec) | Domain | Exact Wiring | Current / Power | Why It Is Mandatory |
| :--- | :--- | :--- | :---: | :--- | :---: | :--- |
| **`LED_PWR`** | `LOGIC 5V` | **White** (or Blue) `5 mm` bezel | `GND_LOGIC` | Across `+5V_LOGIC` (after `SW_LOGIC` & `F_5V`) via **`1 kΩ` `1/4 W`** | `~2.0 mA` (`4 mW`) | Proves isolated `PSU_5V` is live even if ESP32-S3 is unplugged, bricked, or in boot loop. |
| **`LED_HV`** | `48V LIVE` | **Red** `5 mm` (behind clear acrylic window or double-insulated panel bezel) | `GND_PWR` | Directly across **`C_BUS1/2`** (`+48V_MOT` to `GND_PWR`, motor side of `K1`) via **`15 kΩ / 0.5 W`** | `~3.1 mA` (`0.15 W` @ `48 V`; `0.21 W` @ `56 V`) | `R_BLEED` (`10 kΩ / 2 W`) takes **`~100 s`** to drain `4,400 µF` below `5 V`. This LED stays lit after power-off or E-Stop until the bus capacitors are genuinely safe (`< 12 V`)! |

> [!IMPORTANT]
> **Isolation Rule for `LED_HV`:** Because `LED_HV` sits in **`GND_PWR`**, never wire it to the same PCB header as the `GND_LOGIC` LEDs! Either mount it directly on Board 3 visible through a **clear acrylic lid window**, or use a **double-insulated plastic `12 mm`/`16 mm` panel holder** located strictly on the **Zone A (Power)** side of the enclosure.

---

### Layer B — Unified Panel LED Harness (`J_PANEL`, Upgraded to `8-Pin JST-XH`, All `GND_LOGIC`)

All 6 front-panel `GND_LOGIC` LEDs (hardwired White `LOGIC 5V` + 5 ESP32-S3 state LEDs) mount via standard **`5 mm` chrome/plastic panel bezels** and plug into Board 1 through a single keyed **`8-Pin JST-XH` header (`J_PANEL`, `B8B-XH-A / XHP-8`, stocked at RAM/Makers/Micro Ohm)**:
- **Board 1 Current-Limiting Resistors:** Placed **on Board 1** (so a pinched panel wire shorting to `GND_LOGIC` never damages an ESP32 GPIO!).
- **Blue LED Resistor Fix:** Standard red/yellow/green/orange LEDs have $V_f \approx 1.9\text{–}2.1\,\text{V}$ → **`330 Ω`** gives **`~4 mA`**. Blue LEDs have $V_f \approx 2.9\text{–}3.0\,\text{V}$ → **`100 Ω`** is required to deliver **`~3.5–4.0 mA`** so the blue LED stays bright in daylight!

| `J_PANEL` Pin | Ref | Panel Label | Color (Cairo Part) | Source / GPIO | Series Resistor (on B1) | Electrical / Firmware Source |
| :-: | :--- | :--- | :--- | :---: | :---: | :--- |
| **1** | `LED_PWR` | `LOGIC 5V` | **White** `5 mm` | **`+5V_LOGIC`** *(Hardwired)* | **`1 kΩ` `1/4 W`** (`R_PWR`) | Hardwired zero-MCU power pilot across `+5V_LOGIC` (`~2.0 mA`) proving isolated `PSU_5V` is live. |
| **2** | `LED_COM`* | `COMMS` | **Blue** `5 mm` | **`GPIO39`** | **`100 Ω` `1/4 W`** (`R_L1`) | Monitors `< 100 ms` Laptop USB CRC16 heartbeat (`GPIO19/20`) + both `RS03 ID 1 & ID 2` CAN replies (`GPIO4/5`). |
| **3** | `LED_STBY` | `READY` | **Yellow** ("Amber") `5 mm` | **`GPIO40`** | **`330 Ω` `1/4 W`** (`R_L2`) | Indicates `1.1 s` `K2` precharge progress and `K1` closed / waiting for Therapist Foot Pedal (`OUMIK FS-1`). |
| **4** | `LED_ARM` (`LED1`) | `ARMED` | **Green** `5 mm` | **`GPIO17`** | **`330 Ω` `1/4 W`** (`R6`) | Indicates `K1` closed + Therapist Foot Pedal held (`GPIO6 == LOW`) + `500 Hz` torque control active. |
| **5** | `LED_CHOP` | `CHOPPER` | **Orange** `5 mm` | **`GPIO41`** | **`330 Ω` `1/4 W`** (`R_L4`) | Mirrors `CHOP_IN` (`GPIO16` active LOW) with a **`150 ms` software pulse-stretch** so fast regen bursts are visibly unmistakable during graduation defense! |
| **6** | `LED_FLT` | `FAULT` | **Red** `5 mm` | **`GPIO42`** | **`330 Ω` `1/4 W`** (`R_L5`) | Hardware E-Stop latched (`GPIO15`) or software fault (OV/OT, encoder dropout, watchdog). |
| **7–8** | — | `GND_LOGIC` | Dual Shared Return | `GND_LOGIC` | — | Dual common cathode return pins for all 6 front-panel LEDs (clean mechanical split). |

*\*Optional Trim: If the team prefers to read USB/CAN comms strictly on the Windows laptop UI, `LED_COM` (`GPIO39`) can be omitted and `J_PANEL` becomes a 5-pin header. Keeping it is strongly recommended for standalone bench debugging without a laptop.*

#### Complete ESP32-S3 DevKitC-1 (`N16R8` / `N8R2`) GPIO Safety & PWM Audit
Every assigned GPIO was verified against the **Espressif ESP32-S3 Datasheet** and **DevKitC-1 v1.0 / v1.1** schematic:
- **Zero Strapping Pins Used:** `GPIO0, 3, 45, 46` are completely avoided.
- **Zero Flash / Octal PSRAM Pins Used:** `GPIO26–37` (including Octal PSRAM `GPIO35–37` on `N16R8`) are completely avoided.
- **Zero Onboard RGB LED / UART0 Conflicts:** `GPIO38` (v1.1 RGB), `GPIO48` (v1.0 RGB), and `GPIO43/44` (UART0) are untouched.
- **Full Bidirectional & PWM (`LEDC`) Safety:** Unlike legacy ESP32 (`GPIO34–39` input-only), **all ESP32-S3 `GPIO0–48` are full bidirectional I/O**, and the GPIO Matrix routes **LEDC PWM**, **I²C**, and **TWAI (CAN)** to any assigned pin.
- **Still Completely Free:** **`GPIO1, GPIO2, GPIO21`** (reserved for future expansion).

| Pin(s) | Signal | ESP32-S3 Alternate Role | Output / PWM Safe? | Hardware Protection & Audit Verdict |
| :--- | :--- | :--- | :---: | :--- |
| `GPIO4, 5` | `CAN_TX / CAN_RX` | ADC1 / Touch | Yes | **100% Clean** (TWAI routed to `2× 6N137` via `J6`) |
| `GPIO6` | `SW_DEAD` (Foot Pedal) | ADC1 / Touch | Yes | **100% Clean** (`R7 10 kΩ PU` + `D5 BAT54S` + `C_DEAD 100 nF` EMI cap + `20–30 ms` debounce) |
| `GPIO7, 14` | `EN_K2, EN_K1` | ADC1 / ADC2 | Yes | **Clean** (strictly anchored LOW during boot/reset by `R19` & `R5` `10 kΩ PD`) |
| `GPIO8, 9, 10` | `I2C0` + `TCA_RST` | ADC1 | Yes | **100% Clean** (`R1/R2 4.7 kΩ PU` + `R17/R18 100 Ω` + `BAT54S`) |
| `GPIO11, 12, 13` | `I2C1` + `ADS_RDY` | ADC2 (digital I²C only) | Yes | **100% Clean** (digital I²C has zero ADC2/Wi-Fi conflict) |
| `GPIO15, 16` | `ESTOP_IN, CHOP_IN` | `XTAL_32K` (unpopulated on DevKitC-1) | Yes | **Clean** (isolated inputs from `PC817 #2/#3` + `10 kΩ PU`) |
| `GPIO17` | `LED_ARM` (Green) | ADC2 (digital/PWM) | Yes | **100% Clean** (`330 Ω` on Board 1) |
| `GPIO18` | `BZ1` Buzzer | ADC2 (digital/PWM) | Yes | **Clean** (**`R_BZ_PD 10 kΩ` boot pull-down** added to prevent reset/flash chirps!) |
| `GPIO19, 20` | Native USB-C | `USB_D- / USB_D+` | Dedicated | **100% Clean** (direct native USB-C to Windows laptop) |
| `GPIO39–42` | `J_PANEL` LEDs (`COMMS/RDY/CHOP/FLT`) | JTAG (`MTCK/MTDO/MTDI/MTMS`) | Yes | **Safe for Status LEDs** *(USB-JTAG is default; `GPIO39` weak pull-up may cause a harmless `~50–150 ms` faint boot lamp-check blink before `setup()`)* |

---

## 2. Audible Indicator Strategy (`BZ1` vs. Laptop Audio)

**Agreed Team Compromise (Pitch to Team Leader):**
- **Windows Laptop Speakers:** Handle all **patient-facing therapy audio** (friendly game cues, exercise prompts, completion chimes).
- **Hardware `BZ1` on Board 1 (`5 V` Active Piezo, `GPIO18` + `R_BZ_PD 10 kΩ` boot pull-down → `1 kΩ` → `2N2222A` + `1N4148` flyback, ~40 EGP total):** Kept strictly as a **critical safety backup alarm**.
  - **Why Laptop-Only Audio Is Unsafe:** A laptop can be left muted, Windows/app can freeze, or the USB-C cable can unplug — which is the exact failure scenario where an audible watchdog alarm matters most. Hardware `BZ1` also works standalone during bench bring-up without a laptop connected.
  - **Clinical UX Rule:** `BZ1` stays **completely silent** during boot, normal therapy, and brake chopper dumps (never startle a patient simply for pushing hard against a virtual wall!).

---

## 3. Complete 8-State System Indicator Truth Table (`S0–S7`)

| State | Trigger / Condition | `LOGIC 5V` (HW White) | `48V LIVE` (HW Red) | `COMMS` (`GPIO39` Blue) | `READY` (`GPIO40` Yellow) | `ARMED` (`GPIO17` Green) | `CHOPPER` (`GPIO41` Orange) | `FAULT` (`GPIO42` Red) | `BZ1` (`GPIO18` Buzzer) |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **`S0` Off / Discharging** | `SW_LOGIC` OFF; `C_BUS1/2` still `> 12 V` | OFF | **LIT → FADES** (~100 s) | OFF | OFF | OFF | OFF | OFF | Silent |
| **`S1` Boot / Wait Link** | `PSU_5V` ON; waiting for USB heartbeat & both `RS03` CAN frames | **SOLID** | OFF | **Slow Blink (`1 Hz`)** | OFF | OFF | OFF | OFF | Silent *(no boot beep spam)* |
| **`S2` Hardware E-Stop** | `SW_ESTOP` pressed (`GPIO15 == HIGH`; `K1` & `K2` broken in hardware) | **SOLID** | **LIT → FADES** | **SOLID** *(if PC/CAN live)* | OFF | OFF | OFF | **SOLID** | **1× Long (`600 ms`) → Mute** *(alerts therapist without continuous screeching)* |
| **`S3` Precharging (`1.1 s`)** | E-Stop clear; `GPIO7 = HIGH` (`K2` ON via `47 Ω / 10 W`, `≤ 1.02 A`) | **SOLID** | **RISES ON** | **SOLID** | **Fast Blink (`4 Hz`)** | OFF | OFF | OFF | Silent during `1.1 s` |
| **`S4` Standby / Ready** | `K1` closed (`GPIO14 = HIGH`), `K2` opened after `50 ms`; waiting for Therapist Foot Pedal (`GPIO6`) | **SOLID** | **SOLID** | **SOLID** | **SOLID** | OFF | OFF | OFF | Optional **1× Short Chirp (`100 ms`)** *(or laptop chime)* |
| **`S5` Active Therapy** | Therapist Foot Pedal held (`GPIO6 == LOW`, debounced `20–30 ms`) + USB & CAN `< 100 ms`; `500 Hz` torque live | **SOLID** | **SOLID** | **SOLID** | OFF | **SOLID** | OFF | OFF | Silent *(calm clinical mode)* |
| **`S6` Regen Chopping** | `V_BUS ≥ 54.5 V`; hardware chopper active (`GPIO16 == LOW`) | **SOLID** | **SOLID** | **SOLID** | OFF | **SOLID** | **FLASH / LIT (`150 ms` stretch)** | OFF | Silent *(LED only — don't startle patient!)* |
| **`S7` Soft Fault / Watchdog** | USB/CAN timeout `> 100 ms`, `RS03` OV/OT fault, `AS5600` I²C dropout, or Foot Pedal lifted / unplugged mid-move (`0 Nm` instant pause / `K1` dropped on fault) | **SOLID** | **LIT → FADES** | **Fast Blink (`5 Hz`)** *(if link fault)* | OFF | OFF | OFF | **Fast Blink (`5 Hz`)** | **2× Short Chirps (`150 ms` on/off)** |

---

## 4. Firmware Helper Rules (ESP32-S3 `500 Hz` Loop)

1. **Zero-Wire Comms Measurement (`GPIO39`):**
   - Maintain three millisecond timestamps updated on valid packet receipt: `last_usb_ms` (`100 Hz` CRC16 host packet), `last_can_m1_ms` (`RS03 ID 1`), and `last_can_m2_ms` (`RS03 ID 2`).
   - `comms_ok = (now - last_usb_ms < 100) && (now - last_can_m1_ms < 100) && (now - last_can_m2_ms < 100)`.
2. **Chopper Pulse-Stretcher (`GPIO41`):**
   - `CHOP_IN` (`GPIO16`, active LOW from `PC817 #3`) can pulse for only `5–20 ms` during a sharp haptic wall impact.
   - Whenever `GPIO16 == LOW`, set `chop_led_until_ms = now + 150`. Drive `GPIO41 = (now < chop_led_until_ms)` so the orange LED flashes unmistakably to the eye.
3. **One-Shot E-Stop Buzzer Edge (`GPIO18`):**
   - Trigger the `600 ms` `BZ1` tone strictly on the **rising edge** of `ESTOP_IN` (`LOW → HIGH`), never level-triggered, so the buzzer automatically silences after `0.6 s` while `LED_FLT` stays solid red until `SW_ESTOP` is twist-released.

---

## 5. Incremental BOM Delta (When Approved for Rev 2.3)

| Item | Qty (+Spare) | Exact Spec | Cairo Vendors | Est. Cost (EGP) |
| :--- | :---: | :--- | :--- | :---: |
| Panel LEDs (`5 mm`) | `6` (+4) | `1× White, 1× Blue, 1× Yellow, 1× Orange, 2× Red` *(Green `LED1` already in BOM)* | Every shop | ~15 EGP |
| `5 mm` Panel LED Bezels | `6` (+2) | Chrome or black nylon `5 mm` panel-mount holders | RAM, Makers, Bab El-Louq | ~60 EGP |
| Resistors (`1/4 W` & `0.5 W`) | `1 + 4 + 1` | `1× 100 Ω` (`GPIO39` Blue), `4× 330 Ω`, `1× 1 kΩ` (`5V`), **`1× 15 kΩ / 0.5 W`** (`48V LIVE`) | Every shop | ~10 EGP |
| `J_PANEL` Connector | `1 pair` (+1) | **`8-Pin JST-XH`** (`B8B-XH-A` + `XHP-8` + `30 cm` 8P harness) | RAM (`13.50`), Makers, Micro Ohm | **27.00 EGP** |
| **Total Indicator Upgrade** | — | **7 LEDs total (2 HW + 5 MCU) + existing `BZ1`** | — | **~117 EGP** |
