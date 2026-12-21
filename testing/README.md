# Verification & Testing

Simulation sources, test plans, and component measurement records for **UpperLimb Rev 2.3**.

## Documents

- [`master-test-plan.md`](master-test-plan.md) — End-to-end verification matrix covering LTspice schematic simulations (`SIM-01`–`SIM-05`), ESP32-S3 firmware checks, pre-Gerber gates, and 4-phase bench bring-up
- [`resistor-measurement-register.md`](resistor-measurement-register.md) — Measured resistor tolerances and bench log for critical divider and protection paths

## LTspice Simulations (`ltspice/`)

Source schematics (`.asc`), SPICE netlists (`.cir`), and generator script (`build_asc.mjs`):

| Simulation | Files | Focus |
| --- | --- | --- |
| **SIM-01** | `SIM01_Brake_Chopper.asc` / `.cir` | `TL431` + `LM393P` + `BD139/BD140` + `IRF540N` hysteresis chopper (`54.5 V ON / 52.1 V OFF`) |
| **SIM-02** | `SIM02_Precharge_Bleed.asc` / `.cir` | `47 Ω / 10 W` precharge inrush curve (`≤ 1.02 A`) & bus bleed-down |
| **SIM-03** | `SIM03_Velostat_LPF.asc` / `.cir` | `GS6002-SR` buffer + `15.9 Hz` RC anti-aliasing filter |
| **SIM-04** | `SIM04_6N137_CAN_Edge.asc` / `.cir` | `1 Mbps` CAN edge timing across `6N137` optocoupler barrier |
| **SIM-05** | `SIM05_Relay_Flyback_LEDHV.asc` / `.cir` | Coil flyback clamp (`K1_PILOT`, `K2`) & `LED_HV` bus indicator current |

## Monte Carlo Tolerance Analysis (`ltspice_montecarlo/`)

- `MC01_Brake_Chopper_Tolerance.asc` / `.cir` — Worst-case divider & `TL431` tolerance sweep across brake chopper trip window
- `analyze_mc.mjs` — Node.js post-processing script for LTspice Monte Carlo `.log` output

> Large binary simulation dumps (`*.raw`, `*.db`, `*.op.raw`, `*.log.raw`, `*.net`) are excluded via `.gitignore` so the repository stays lightweight. Run any `.asc` file directly in LTspice to regenerate waveforms locally.
