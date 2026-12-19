# Hardware

EasyEDA Pro project sources and upcoming fabrication outputs for the UpperLimb Rev 2.3 electrical system.

## EasyEDA Pro Projects (`easyeda/`)

| Folder | Project File | Status | Description |
| --- | --- | --- | --- |
| `easyeda/01_Board1_Control_Logic/` | `01_Board1_Control_Logic.eprj2` | **Active (Rev 2.3)** | `GND_LOGIC` island: ESP32-S3, `J_5VIN` protection, Velostat front-end (`GS6002-SR` + `ADS1115`), foot pedal, buzzer, and `J_PANEL` |
| `easyeda/02_Board2_Isolation_CAN/` | `02_Board2_Isolation_CAN.eprj2` | **Active (Rev 2.3)** | Isolation barrier: `2× 6N137` (`1 Mbps` CAN), `4× PC817C` optocouplers, `NUP2105L` TVS, and `4–6 mm` no-copper creepage slot |
| `easyeda/03_Board3_Power_Split_3A_3B/` | `Board3_power_2boards variation.eprj2` | **Active (Rev 2.3)** | Split power architecture: **Board 3A** (`130 × 58 mm` busbar & dump) + **Board 3B** (`130 × 45 mm` `XL7015`, coils, `TL431`/`LM393P` chopper brain) |
| `easyeda/03_Board3_Power_Single_Reference/` | `03_Board3_Power_Chopper.eprj2` | **Reference Only** | Earlier unified single-board power & chopper design, retained for documentation, walkthroughs, and design-evolution explanation |

> Auto-generated EasyEDA backup folders (`*_backup/`) and `debug.log` files are excluded via `.gitignore`.

## Planned Additions

- `gerbers/` — Fabrication Gerber & drill packages
- `schematics-pdf/` — Exported official schematic PDFs
- `cad/` — Enclosure STEP/STL files and PCB 3D renders
