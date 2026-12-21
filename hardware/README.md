# Hardware

EasyEDA Pro source projects, exported schematic SVGs, and manufacturing output folders for the **UpperLimb Rev 2.3** electrical system.

## Board Package Matrix

| Board | EasyEDA Pro Source (`easyeda/`) | Schematic SVG (`schematics/`) | 2D Layout (`media/boards/`) | 3D Render (`media/boards/`) | Status |
| --- | --- | --- | --- | --- | --- |
| **Board 1 — Control Logic** | [`01_Board1_Control_Logic.eprj2`](easyeda/01_Board1_Control_Logic/01_Board1_Control_Logic.eprj2) | [`board1_control_logic.svg`](schematics/board1_control_logic.svg) | [View PNG](../media/boards/board1_logic_layout.png) | [View 3D](../media/boards/board1_logic_3d.png) | **Active (Rev 2.3)** |
| **Board 2 — Isolation & CAN** | [`02_Board2_Isolation_CAN.eprj2`](easyeda/02_Board2_Isolation_CAN/02_Board2_Isolation_CAN.eprj2) | [`board2_isolation_can.svg`](schematics/board2_isolation_can.svg) | [View PNG](../media/boards/board2_isolation_layout.png) | [View 3D](../media/boards/board2_isolation_3d.png) | **Active (Rev 2.3)** |
| **Board 3A — Power Busbar & Dump** | [`Board3_power_2boards variation.eprj2`](easyeda/03_Board3_Power_Split_3A_3B/Board3_power_2boards%20variation.eprj2) | [`board3a_power_busbar.svg`](schematics/board3a_power_busbar.svg) | [View PNG](../media/boards/board3a_power_busbar_layout.png) | [View 3D](../media/boards/board3a_power_busbar_3d.png) | **Active (Rev 2.3)** |
| **Board 3B — Control & Chopper Brain** | [`Board3_power_2boards variation.eprj2`](easyeda/03_Board3_Power_Split_3A_3B/Board3_power_2boards%20variation.eprj2) | [`board3b_control_chopper.svg`](schematics/board3b_control_chopper.svg) | [View PNG](../media/boards/board3b_control_chopper_layout.png) | [View 3D](../media/boards/board3b_control_chopper_3d.png) | **Active (Rev 2.3)** |
| **Board 3 — Unified Single Board** | [`03_Board3_Power_Chopper.eprj2`](easyeda/03_Board3_Power_Single_Reference/03_Board3_Power_Chopper.eprj2) | — | — | — | **Reference Only** |

> Auto-generated EasyEDA backup folders (`*_backup/`) and `debug.log` files are excluded via `.gitignore`.

## Upcoming Manufacturing & CAD Folders

- [`gerbers/`](gerbers/README.md) — Fabrication-ready Gerber & drill archives (after final vernier checks)
- [`cad/`](cad/README.md) — Exported PCB `.step` / `.stp` 3D models & enclosure CAD
