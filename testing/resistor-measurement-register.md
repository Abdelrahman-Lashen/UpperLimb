# Upper-Limb Rehabilitation Robot (Rev 2.3) — Resistor Measurement Register

> **Purpose:** Single DMM measurement log for **every resistor across all 4 boards + off-board `R_DUMP`**. Fill in the **Measured (Ω)** column using your multimeter **before soldering** — once sent back, we can plug your exact measured values into LTspice (`SIM01–SIM05`) to get your board's true predicted trip points and cutoffs.
>
> **Tip:** Priority **A** resistors directly affect trip voltages, filter cutoffs, or `1 Mbps` CAN termination. Priority **B** resistors are pull-ups/pull-downs/base limiters where anything within `±5%` works fine.

---

## 1. Priority A — Critical / Ratio-Sensitive Resistors *(Measure & Record Exact Value)*

### Board 3B & Board 3A (Brake Chopper, Precharge & Bus)
| RefDes | Board | Nominal | 1% Acceptable Range | Measured (Ω) | Notes |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **`R_S1`** | `3B` | `100 kΩ` | `99.0 – 101.0 kΩ` | | Upper divider leg (1 of 2) |
| **`R_S2`** | `3B` | `100 kΩ` | `99.0 – 101.0 kΩ` | | Upper divider leg (2 of 2) |
| **`R_S3`** | `3B` | `8.2 kΩ` | `8.118 – 8.282 kΩ` | | Lower divider leg (target sum `R_S3+R_S4 ≈ 9.70 kΩ`) |
| **`R_S4`** | `3B` | `1.5 kΩ` | `1.485 – 1.515 kΩ` | | Lower divider leg (`1.47 kΩ` OK if sum ≈ `9.60–9.80 kΩ`) |
| **`R_HYS`** | `3B` | `1 MΩ` | `990 k – 1.01 MΩ` | | Sets `~2.4 V` hysteresis band |
| **`R_PU1`** | `3B` | `2.2 kΩ` | `2.178 – 2.222 kΩ` | | `LM393P` Ch A pull-up |
| **`R_REF`** | `3B` | `4.7 kΩ` | `4.653 – 4.747 kΩ` | | `TL431` bias (`~2 mA`) |
| **`R_G1`** | `3A` | `22 Ω (0.5 W)` | `21.78 – 22.22 Ω` | | `IRF540N` gate damping |
| **`R_PRE`** | `3A` | `47 Ω (10 W)` | `44.65 – 49.35 Ω` *(5%)* | | Precharge resistor |
| **`R_BLEED`** | `3A` | `10 kΩ (2 W)` | `9.50 – 10.50 kΩ` *(5%)* | | Bus discharge resistor |
| **`R_HV`** | `3A` | `15 kΩ (0.5 W)` | `14.25 – 15.75 kΩ` *(5%)* | | `48V LIVE` LED limiter |
| **`R_DUMP`** | `Off` | `15 Ω (100 W)` | `14.25 – 15.75 Ω` *(5%)* | | Aluminum-housed dump resistor |

### Board 1 & Board 2 (Filter, `1 Mbps` CAN & Optos)
| RefDes | Board | Nominal | 1% Acceptable Range | Measured (Ω) | Notes |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **`R3`** | `B1` | `10 kΩ` | `9.90 – 10.10 kΩ` | | Velostat grip divider |
| **`R4`** | `B1` | `10 kΩ` | `9.90 – 10.10 kΩ` | | Sets `15.9 Hz` LPF w/ `C6 (1 µF)` |
| **`R_6N1`** | `B2` | `220 Ω` | `217.8 – 222.2 Ω` | | `6N137` TX LED limiter (`3.3 V`) |
| **`R_6N2`** | `B2` | `330 Ω` | `326.7 – 333.3 Ω` | | `6N137` RX LED limiter (`5 V`) |
| **`R_6N3`** | `B2` | `470 Ω` | `465.3 – 474.7 Ω` | | `6N137` TX open-collector PU |
| **`R_6N4`** | `B2` | `470 Ω` | `465.3 – 474.7 Ω` | | `6N137` RX open-collector PU |
| **`R_B6`** | `B2` | `120 Ω` | `118.8 – 121.2 Ω` | | `CAN` termination resistor |

---

## 2. Priority B — Standard Pull-Up / Pull-Down / Base / LED Resistors *(Quick Check)*

| RefDes | Board | Nominal | Measured (Ω) | Notes |
| :--- | :---: | :---: | :---: | :--- |
| **`R1, R2`** | `B1` | `4.7 kΩ` | `____ / ____` | `I2C0` pull-ups |
| **`R14, R15`** | `B1` | `4.7 kΩ` | `____ / ____` | `I2C1` pull-ups |
| **`R17, R18`** | `B1` | `100 Ω` | `____ / ____` | `I2C0` series damping |
| **`R5, R19`** | `B1` | `10 kΩ` | `____ / ____` | `EN_K1 / EN_K2` boot pull-downs |
| **`R7, R_BZ_PD`** | `B1` | `10 kΩ` | `____ / ____` | Pedal PU / `BZ1` boot PD |
| **`R16`** | `B1` | `1 kΩ` | | `Q1 (2N2222A)` base resistor |
| **`R_PWR`** | `B1` | `1 kΩ` | | White `LOGIC 5V` LED |
| **`R_L1`** | `B1` | `100 Ω` | | Blue `COMMS` LED |
| **`R_L2, R6, R_L4, R_L5`** | `B1` | `330 Ω` | `___ / ___ / ___ / ___` | Yel / Grn / Org / Red panel LEDs |
| **`R_B1, R_B7`** | `B2` | `220 Ω` | `____ / ____` | `PC817 #1/#4` LED limiters |
| **`R_B2, R_B3`** | `B2` | `2.2 kΩ` | `____ / ____` | `PC817 #2/#3` LED limiters |
| **`R_B4, R_B5`** | `B2` | `10 kΩ` | `____ / ____` | `ESTOP_IN / CHOP_IN` pull-ups |
| **`R_G2`** | `3A` | `10 kΩ` | | `Q_CHOP` fail-safe gate PD |
| **`R_P1, R_P3`** | `3B` | `1 kΩ` | `____ / ____` | `Q_K1 / Q_K2` base limiters |
| **`R_P2, R_P4`** | `3B` | `10 kΩ` | `____ / ____` | `Q_K1 / Q_K2` base pull-downs |

---

## 3. Optional Quick Notes (If Measured)
- **`R_S1 + R_S2` actual sum:** `________ kΩ`
- **`R_S3 + R_S4` actual sum:** `________ kΩ` *(target `9.60 – 9.80 kΩ`)*
- **`XMC 18A` coil (`A1–A2`):** `________ Ω` *(expected `400 – 1,500 Ω`)*
- **`K1_PILOT` / `K2` (`MY4N-J`) coil (`P14–P13`):** `____ Ω / ____ Ω` *(expected `~160 Ω`)*
