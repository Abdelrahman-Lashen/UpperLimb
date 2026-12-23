# Fabrication Gerbers (Fab-Ready — Rev 2.3)

Verified **4/4** manufacturing Gerber & drill archives exported from EasyEDA Pro for **2-layer FR-4 (`1.6 mm`, `1 oz` Cu)** local fabrication (`Metanoia Egypt` Non-PTH / `Nouri` PTH).

See [`docs/prefab-final-audit-log.md`](../../docs/prefab-final-audit-log.md) for the complete signed-off audit report.

| Board | Gerber Archive | Dimensions (mm) | Notes |
| --- | --- | --- | --- |
| **Board 1 — Control Logic** | [`board1_control_logic_gerbers.zip`](board1_control_logic_gerbers.zip) | `100.00 × 75.00` | `GND_LOGIC` island + bottom SMDs (`U4`, `D1–D5`) |
| **Board 2 — Isolation & CAN** | [`board2_isolation_can_gerbers.zip`](board2_isolation_can_gerbers.zip) | `77.81 × 70.00` | Milled isolation air slots + `NUP2105L` TVS |
| **Board 3A — Power Busbar & Dump** | [`board3a_power_busbar_gerbers.zip`](board3a_power_busbar_gerbers.zip) | `129.49 × 70.51` | Bottom-only mask-open `12 AWG` busbar edge |
| **Board 3B — Control & Chopper Brain** | [`board3b_control_chopper_gerbers.zip`](board3b_control_chopper_gerbers.zip) | `118.89 × 56.00` | `XL7015`, `K1`/`K2` drivers, `TL431`/`LM393P` brain |
