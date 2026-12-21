# Upper-Limb Rehabilitation Robot (Rev 2.3) — Electrical ↔ Control Interface Control Document (ICD) for MATLAB / Simulink

> **Purpose:** Concise, ready-to-implement **behavioral electrical specification** for the **Control & Modeling Team**. Lets you couple the **2D (XY-Plane) 5-bar mechanical arm** and **impedance/haptic controller** to the real **Rev 2.3** power bus, actuators, sensor filtering, and control-loop timing inside **MATLAB / Simulink (or Simscape)** *without* wasting days modeling PCB-level ICs (`TL431`, `LM393P`, `6N137`, `XL7015`).
>
> **Companion Verification Plan:** See [master-test-plan.md](../../testing/master-test-plan.md) for **LTspice** schematic-level verification (`SIM-01`–`SIM-05`), ESP32-S3 firmware tests, and hardware bench bring-up.
>
> **Modeling Philosophy:** Detailed transistor/op-amp switching belongs in **LTspice**; **MATLAB / Simulink** only needs the **energy, saturation, delay, and filtering dynamics** that actually affect closed-loop stability, regen spikes, and fuse margins.

---

## 0. Purpose, Why This Replaces a Full PCB Model, & Step-by-Step Usage

### Why We Use a Behavioral ICD Instead of Building the Full PCB in MATLAB / Simscape
- **Every analog & power PCB circuit is already verified in LTspice 26.1.1:** `SIM01–SIM05` (Brake Chopper, Precharge/Bleed, `15.9 Hz` Velostat LPF, `6N137` `1 Mbps` CAN, Relay Flyback/`LED_HV`) plus a **100-run Monte Carlo tolerance sweep (`MC01`)** all passed (`V_CHOP_ON = 53.39–55.52 V`, `V_CHOP_OFF = 51.04–53.14 V`, `100/100 PASS`).
- **Rebuilding ICs (`TL431`, `LM393P`, `BD139/140`, `6N137`, `XL7015`) in Simscape Electrical is slow and unnecessary:** At a `500 Hz` (`2 ms`) control step, a `< 10 µs` hardware brake chopper is mathematically identical to a Simulink `Relay` block, and the `15.9 Hz` RC filter is identical to `1 / (0.01s + 1)`.
- **Goal of this ICD + `rehab_elec_params.m`:** Give the Control Team a single, locked source of truth so your 5-bar mechanical + impedance model captures the **real electrical limits** (bus voltage rise, chopper clamping, fuse envelope, sensor bandwidth, and comms latency) in minutes instead of days.

### How to Use `rehab_elec_params.m` in Simulink (4 Steps)
1. **Load the parameter file:** Copy `testing/rehab_elec_params.m` into your Simulink project folder and run it once (or add `run('rehab_elec_params.m');` to **Model Properties → Callbacks → `PreLoadFcn`** so `elec` loads automatically).
2. **Drop the 4 behavioral blocks into your Simulink model** (use `elec.<field>` instead of hardcoded numbers):
   - **DC Bus + Brake Chopper:** Integrate `dV_bus/dt = (P_regen1 + P_regen2)/V_bus - V_bus/elec.R_bus_eq - S_chop*(V_bus/elec.R_dump)` scaled by `1/elec.C_bus` (clamped at `V_bus >= elec.V_dc_nom - elec.V_f_dblk`), where `S_chop` comes from a standard **`Relay`** block (`Switch on = elec.V_chop_on` or `elec.V_chop_on_wc`, `Switch off = elec.V_chop_off`, `On = 1`, `Off = 0`).
   - **Control Rate & Latency:** Place a **`Zero-Order Hold`** (`Sample time = elec.T_s`) and **`Transport Delay`** (`elec.t_delay_nom`, then test `elec.t_delay_wc`) in the torque command path.
   - **Velostat Grip Filter:** Add a **`Transfer Fcn`** (`Numerator = [1]`, `Denominator = [elec.tau_grip_s 1]`) followed by a `ZOH` (`1/elec.f_ads_hz`).
   - **Safety Enable Gate:** Gate the output torque with a **`Switch`** (`0 N·m` when pedal/E-Stop is inactive) and wire the same boolean to the **External Reset** port of any PID/impedance integrator to prevent windup.
3. **Run the 3 required co-simulation checks (`CTRL-01`–`CTRL-03`)** in Section 6 (including the worst-case `elec.V_chop_on_wc = 56.1 V` corner).
4. **Send back the 3 plots** to Electrical for the graduation defense report.

---

## Quick Navigation — The 6 Behavioral Interface Blocks

| Block | Electrical Sub-System | MATLAB / Simulink Representation | Why the Control Team Needs It |
| :-: | :--- | :--- | :--- |
| **1** | `48 V` DC Bus & Blocking Diode (`PSU1`, `D_BLK`, `C_BUS`, `R_BLEED`) | Regulated `48 V` source → ideal diode → `4.4 mF` capacitor in parallel with `10 kΩ` bleed | Captures voltage rise when patient back-drives motors into virtual walls |
| **2** | Hardware Brake Chopper (`B3B/3A`, `R_DUMP`) | Hysteresis relay switch (**ON `54.5 V` / OFF `52.1 V`**) connecting `15 Ω` dump resistor | Predicts peak bus voltage & average/peak regen watts hitting `R_DUMP` |
| **3** | `2× RS03` Actuators & Fuse Envelope (`F1`, `F2/F3`) | Electrical-to-mechanical torque/back-EMF coupling + current limits & fuse monitor | Verifies peak therapy torques stay below `RS03` & `10 A` / `16 A` fuse curves |
| **4** | Sensor Conditioning (`Velostat` + `AS5600`) | `15.9 Hz` 1st-order LPF on grip input + quantization/noise on joint angle reads | Captures real phase lag & grip signal bandwidth inside control law |
| **5** | Dual-Tier Real-Time Loop (`Laptop` + `ESP32-S3` + `CAN`) | `500 Hz` Zero-Order Hold (`T_s = 2 ms`) + transport delay (`2–4 ms`) + `100 ms` watchdog | Tests haptic virtual-wall passivity/stability against real comms latency |
| **6** | Safety States & Hard Limits (`S0–S7`, `E-Stop`, `FS-1`) | Enable gate (`0 Nm` torque clamp when `FS-1` released or fault latched) | Ensures controller handles pauses/E-Stop resets smoothly with no integral windup |

---

## 1. DC Bus, Precharge & Energy Tank Parameters

| Parameter | Symbol | Locked Rev 2.3 Value | Notes / Tolerance for Simulation |
| :--- | :---: | :---: | :--- |
| Nominal Supply Voltage | `V_DC_NOM` | **`48.0 V`** | `PSU1` enclosed `48 V / 15–20 A` SMPS (cannot sink regen power!) |
| Blocking Diode Drop | `V_F_DBLK` | **`0.70 V`** | `MBRF30100CT` Schottky (`I_rev = 0 A` into `PSU1`; bus sits at `~47.3 V` idle) |
| Bulk Bus Capacitance | `C_BUS` | **`4.4 mF`** (`4,400 µF`) | `2× 2200 µF / 100 V` `105 °C` low-ESR electrolytic in parallel |
| Bleed Resistance | `R_BLEED` | **`10 kΩ`** (`2 W`) | Plus `LED_HV` (`15 kΩ / 0.5 W`); combined `R_eq ≈ 6.0 kΩ` (`τ ≈ 26.4 s`) |
| Precharge Resistance | `R_PRE` | **`47 Ω`** (`10 W`) | Active **only** during startup state `S3` (`1.1 s`, `I_max ≤ 1.02 A`) |
| Overvoltage Bus Fault | `V_BUS_OV_FAULT` | **`60.0 V`** | `RS03` actuator internal overvoltage trip limit (**HARD DO-NOT-EXCEED**) |

---

## 2. Hardware Brake Chopper (Hysteresis Shunt Regulator)

Model this in Simulink as a **Relay block** (Switch-ON = `54.5`, Switch-OFF = `52.1`, Output = `1` / `0`) driving an ideal switch in series with `R_DUMP`:

| Parameter | Symbol | Nominal | Worst-Case (`±3%` Tolerance) | Simulation Rule |
| :--- | :---: | :---: | :---: | :--- |
| Turn-ON Threshold | `V_CHOP_ON` | **`54.5 V`** | `52.9 – 56.1 V` | Run corner case at **`56.1 V`** to prove margin below `60.0 V`! |
| Turn-OFF Threshold | `V_CHOP_OFF` | **`52.1 V`** | `50.5 – 53.7 V` | Hysteresis band `ΔV ≈ 2.4 V` |
| Dump Resistor | `R_DUMP` | **`15.0 Ω`** | `±5%` (`14.25 – 15.75 Ω`) | `100 W` continuous aluminum-housed resistor; thermal switch `130 °C NC` |
| Peak Dump Current | `I_DUMP_PK` | **`3.63 A`** | `3.82 A` (@ `54.5 V / 14.25 Ω`) | Instantaneous power `P_pk ≈ 198 W` (pulsed); keep `P_avg < 60 W` |
| Hardware Turn-On Delay | `t_chop_delay` | **`< 10 µs`** | — | Negligible at `500 Hz` (`2 ms` step); pure algebraic relay is accurate |

**Quick Energy Check Equation (for Thesis Plots):**
- Regen power entering the bus during braking/back-driving (per motor):
  $$P_{\text{regen},i} = \max\left(0,\; -\tau_i \cdot \omega_i - I_i^2 R_{\text{phase}}\right)$$
- Bus voltage ODE (when `V_BUS > V_DC_NOM − V_F_DBLK`, `D_BLK` blocks back-feed into `PSU1`):
  $$C_{\text{BUS}} \frac{dV_{\text{BUS}}}{dt} = \frac{P_{\text{regen},1} + P_{\text{regen},2}}{V_{\text{BUS}}} - \frac{V_{\text{BUS}}}{R_{\text{eq}}} - S_{\text{chop}} \cdot \frac{V_{\text{BUS}}}{R_{\text{DUMP}}}$$

---

## 3. Actuator (`2× RS03`) & Fuse Current Envelope

> [!NOTE]
> Confirm exact `R_phase`, `L_phase`, and `K_t` constants against the purchased `RS03` vendor datasheet when finalizing the Simscape motor block — never hardcode unverified constants.

| Parameter | Symbol | Rev 2.3 System Limit | Engineering Meaning |
| :--- | :---: | :---: | :--- |
| Actuators | `M1, M2` | **`2× RS03`** (QDD BLDC) | Stationary coaxial tower motors; **no internal STO** (external `K1` cuts bus) |
| Per-Motor Fuse | `F2, F3` | **`10 A` gG HRC** (`ETI 10×38`) | Continuous safe RMS per motor; brief transients allowed by gG `I²t` curve |
| Main Bus Fuse | `F1` | **`16 A` gG HRC** (`ETI 10×38`) | Combined bus limit (`PSU1` rated `15–20 A` @ `48 V`) |
| Safe Control Torque Clamp | `tau_max_sw` | Set in firmware/host | Clamp commanded torque to protect patient + stay below `10 A` motor thermal limit |
| Communication Protocol | `CAN` | **`1 Mbps`** (`TWAI` isolated) | Galvanically isolated via `2× 6N137` + `MCP2551` (`GND_PWR` side) |

---

## 4. Sensor Conditioning & Control-Loop Timing Budget

| Interface | Signal / Channel | Hardware Conditioning (Rev 2.3) | Simulink Equivalent Block |
| :--- | :--- | :--- | :--- |
| **Joint Angles** | `2× AS5600` (via `TCA9548A` `0x70`) | `12-bit` magnetic encoder (`0.088°`/LSB), `I2C0` @ `400 kHz` | `Quantizer (0.088°)` + optional `0.15°` RMS noise |
| **Grip Force** | `Velostat` → `GS6002-SR` → `ADS1115` | Passive `R4 = 10 kΩ`, `C6 = 1 µF` → **`f_c = 15.9 Hz`**, `250 SPS` | `Transfer Fcn`: $\frac{1}{0.01\,s + 1}$ + `ZOH (4 ms)` |
| **Inner Loop Rate** | `ESP32-S3` ↔ `2× RS03` | **`500 Hz`** (`T_s = 2.0 ms`) | `Zero-Order Hold (0.002 s)` |
| **Outer Host Rate** | Windows Laptop ↔ `ESP32-S3` (`USB-C`) | **`100 Hz`** (`T_host = 10.0 ms`, CRC16) | `Zero-Order Hold (0.010 s)` + `Transport Delay` |
| **End-to-End Latency** | Command → Motor Torque | **`2.0 – 4.0 ms`** typical (CAN + loop) | Sweep `2 ms` nominal / `6 ms` worst-case for passivity |
| **Comms Watchdog** | USB or either `RS03` CAN ID | **`100 ms`** hard timeout → `S7` (`0 Nm`, open `K1`) | Stop simulation / zero torque if delay `> 0.10 s` |
| **Foot Pedal Enable** | `OUMIK FS-1` (`GPIO6`, active-LOW) | `20–30 ms` debounce; release/unplug → instant **`0 Nm`** | Boolean enable gate (must reset controller integrator!) |

---

## 5. Ready-to-Paste MATLAB Parameter Script (`rehab_elec_params.m`)

Save or paste this block directly into your Simulink model's `PreLoadFcn` / workspace init script:

```matlab
%% Upper-Limb Rehab Robot — Rev 2.3 Electrical Parameters (Behavioral ICD)
elec.V_dc_nom      = 48.0;     % [V]  PSU1 nominal 48 V SMPS
elec.V_f_dblk      = 0.70;     % [V]  MBRF30100CT blocking diode drop
elec.C_bus         = 4.4e-3;   % [F]  2x 2200 uF / 100 V bulk caps
elec.R_bleed       = 10e3;     % [Ohm] R_BLEED (10 kOhm / 2 W)
elec.R_led_hv      = 15e3;     % [Ohm] LED_HV indicator resistor
elec.R_bus_eq      = 1 / (1/elec.R_bleed + 1/elec.R_led_hv); % ~6 kOhm
elec.R_precharge   = 47.0;     % [Ohm] R_PRE (10 W), active only during S3

% Brake Chopper (Fixed E12 divider + TL431 + LM393P, no trimmer)
elec.V_chop_on     = 54.5;     % [V]  Nominal ON (worst-case +/-3%: 56.1 V)
elec.V_chop_off    = 52.1;     % [V]  Nominal OFF (worst-case +/-3%: 50.5 V)
elec.V_chop_on_wc  = 56.1;     % [V]  Worst-case high corner
elec.V_bus_ov_trip = 60.0;     % [V]  RS03 internal overvoltage fault
elec.R_dump        = 15.0;     % [Ohm] R_DUMP (100 W aluminum-housed)
elec.P_dump_cont   = 100.0;    % [W]  Resistor continuous rating

% Fuse Limits (ETI 10x38 gG HRC)
elec.I_fuse_main   = 16.0;     % [A]  F1 main DC bus fuse
elec.I_fuse_motor  = 10.0;     % [A]  F2 / F3 per-motor fuse

% Timing, Filtering & Sensors
elec.f_loop_hz     = 500;      % [Hz] ESP32-S3 inner control loop
elec.T_s           = 1 / elec.f_loop_hz;  % 0.002 s
elec.f_host_hz     = 100;      % [Hz] Laptop USB-C CRC16 stream
elec.t_delay_nom   = 0.002;    % [s]  Nominal CAN + loop transport delay
elec.t_delay_wc    = 0.006;    % [s]  Worst-case latency corner
elec.t_watchdog    = 0.100;    % [s]  USB/CAN timeout -> S7 (0 Nm)
elec.fc_grip_hz    = 15.9;     % [Hz] R4=10k + C6=1uF anti-aliasing LPF
elec.tau_grip_s    = 1 / (2*pi*elec.fc_grip_hz); % 0.010 s
elec.f_ads_hz      = 250;      % [Hz] ADS1115 sample rate
elec.enc_res_deg   = 360/4096; % [deg] AS5600 12-bit (~0.088 deg/LSB)
```

---

## 6. Deliverables Requested From Control Team (Co-Simulation Outputs)

To close the loop for the graduation defense, export **3 key plots** from the coupled MATLAB/Simulink electromechanical model:

1. **Worst-Case Haptic Wall Impact (Bus Voltage Spike):** Plot `V_BUS(t)` during a fast back-drive into the stiffest planned virtual wall (run at **`V_chop_on_wc = 56.1 V`**). Confirm `V_BUS` **never reaches `60.0 V`**.
2. **Brake Chopper Duty & Thermal Margin:** Plot `P_dump(t)` and average power over a representative 60-second therapy session. Confirm average dissipation stays well below **`100 W`** (`R_DUMP` rating) and flag any `I²t` margin against **`F2/F3 (10 A)`** & **`F1 (16 A)`**.
3. **Latency Stability / Passivity Sweep:** Compare virtual-wall tracking/damping at `t_delay = 2 ms` vs. `6 ms` (with `T_s = 2 ms` `ZOH`) to document the maximum safe virtual stiffness `K_wall,max`.

> [!IMPORTANT]
> **Control ↔ Electrical Boundary Rule:** The Control Team's MATLAB model does **not** override hardware safety. In real hardware, **`SW_ESTOP`**, **Brake Chopper (`54.5 V`)**, **Fuses (`16 A / 10 A`)**, and **`OUMIK FS-1` release** operate independently of software commands.
