# Hardware

EasyEDA Pro source projects, exported schematic SVGs, and **verified fab-ready Gerber archives** for the **UpperLimb Rev 2.3** electrical system.

## Board Package Matrix

| Board | Size (mm) | EasyEDA Pro Source (`easyeda/`) | Schematic SVG | Gerbers | 2D Layout | 3D Render | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Board 1 — Control Logic** | `100.00 × 75.00` | [`01_Board1_Control_Logic.eprj2`](easyeda/01_Board1_Control_Logic/01_Board1_Control_Logic.eprj2) | [`SVG`](schematics/board1_control_logic.svg) | [`ZIP`](gerbers/board1_control_logic_gerbers.zip) | [`PNG`](../media/boards/board1_logic_layout.png) | [`3D`](../media/boards/board1_logic_3d.png) | **Fab-Ready (Rev 2.3)** |
| **Board 2 — Isolation & CAN** | `77.81 × 70.00` | [`02_Board2_Isolation_CAN.eprj2`](easyeda/02_Board2_Isolation_CAN/02_Board2_Isolation_CAN.eprj2) | [`SVG`](schematics/board2_isolation_can.svg) | [`ZIP`](gerbers/board2_isolation_can_gerbers.zip) | [`PNG`](../media/boards/board2_isolation_layout.png) | [`3D`](../media/boards/board2_isolation_3d.png) | **Fab-Ready (Rev 2.3)** |
| **Board 3A — Power Busbar & Dump** | `129.49 × 70.51` | [`Board3_power_2boards variation.eprj2`](easyeda/03_Board3_Power_Split_3A_3B/Board3_power_2boards%20variation.eprj2) | [`SVG`](schematics/board3a_power_busbar.svg) | [`ZIP`](gerbers/board3a_power_busbar_gerbers.zip) | [`PNG`](../media/boards/board3a_power_busbar_layout.png) | [`3D`](../media/boards/board3a_power_busbar_3d.png) | **Fab-Ready (Rev 2.3)** |
| **Board 3B — Control & Chopper** | `118.89 × 56.00` | [`Board3_power_2boards variation.eprj2`](easyeda/03_Board3_Power_Split_3A_3B/Board3_power_2boards%20variation.eprj2) | [`SVG`](schematics/board3b_control_chopper.svg) | [`ZIP`](gerbers/board3b_control_chopper_gerbers.zip) | [`PNG`](../media/boards/board3b_control_chopper_layout.png) | [`3D`](../media/boards/board3b_control_chopper_3d.png) | **Fab-Ready (Rev 2.3)** |
| **Board 3 — Unified Single Board** | — | [`03_Board3_Power_Chopper.eprj2`](easyeda/03_Board3_Power_Single_Reference/03_Board3_Power_Chopper.eprj2) | — | — | — | — | **Reference Only** |

> Auto-generated EasyEDA backup folders (`*_backup/`) and `debug.log` files are excluded via `.gitignore`.
> See [`docs/prefab-final-audit-log.md`](../docs/prefab-final-audit-log.md) for the complete 4/4 Gerber verification log.

## Other Subfolders

- [`gerbers/`](gerbers/README.md) — Verified fabrication Gerber & drill packages
- [`cad/`](cad/README.md) — Reserved for optional enclosure / `.step` CAD models (static 3D PNG renders live in `media/boards/`)
