# Upper-Limb Rehabilitation Robot (Rev 2.3) — Peer-Reviewed Literature & Safety Evidence Dossier

> **Document Purpose:** Formal engineering justification and literature benchmark backing the **Rev 2.3 (Locked)** electrical safety architecture of the **2D (XY-Plane) Gamified Upper-Limb Rehabilitation Robot** graduation project. Contains **5 direct, unaltered screenshots** captured from open-access peer-reviewed papers (**University of Twente**, **ETH Zurich**, **RWTH Aachen**, **University of Idaho**, and **Frontiers / MDPI / arXiv**), direct canonical URLs/DOIs, and explicit engineering mappings for graduation defense review.
>
> **Scope Covered:** Off-board `48 V` DC Power Contactor (`K1`), upstream `12 V` E-Stop coil break (`XL7015` + `SW_ESTOP`), Precharge sequencing (`K2 + 47 Ω`), Hardware Brake Chopper (`R_DUMP` + `D_BLK`), 3-Domain Galvanic Isolation & `PE` Earthing (`IEC 60601-1`), Therapist Foot Pedal (`OUMIK FS-1`), Dual-Tier Real-Time Control (`Laptop + ESP32-S3`), `48 V / 15–20 A` SMPS sizing, and `MZJ-50A` vs. `Schneider LC1D` 3-Pole Series Contactors.

---

## 1. Executive Traceability Matrix (Rev 2.3 Design → Published Proof)

| Locked Rev 2.3 Engineering Decision | Primary Published Proof (Screenshot Included) | Defense Takeaway |
| :--- | :--- | :--- |
| **`K1` DC Contactor + Upstream `12 V` Buck (`XL7015`) + Hardwired NC `SW_ESTOP`** | **Evidence #1 — Levio** (Univ. of Twente, `arXiv:2611.22767v1`, 2026) | Identical topology used on QDD BLDC CAN actuators (`AK10-9`/`MD80`) lacking built-in hardware STO. |
| **Isolated `PSU_5V`/`GND_LOGIC`, `PE` Frame Earthing, `IEC C14`, Cutting Motors While Keeping Sensors Live** | **Evidence #2 — HandyBot** (ETH Zurich, *Frontiers Mech. Eng.*, 2023) | Explicitly cites **IEC 60601-1** and **EN ISO 13849-1** (two series power contactors via `Pilz PNOZ s1`). |
| **Hardware Brake Chopper + `D_BLK` on a `48 V` Wall-Powered SMPS** | **Evidence #3 — $L_2$EXO-PE** (RWTH Aachen, *MDPI Actuators*, 2021) | Proves `48 V` SMPS (`MEAN WELL`) cannot recycle regen power to mains; requires **`2× Maxon DSR 70/30`**. |
| **Active Shunt Dissipation Under Human Back-Driving (Generator Mode)** | **Evidence #4 — C-LREX** (*Frontiers in Neurorobotics*, 2021) | Explicitly uses **`Maxon DSR 70/30`** to buffer energy when rehab actuators operate as generators. |
| **Therapist Foot Pedal (`OUMIK FS-1`) + Dual-Tier PC/RT Controller + Contactor vs. STO Boundary** | **Evidence #5 — BLUE SABINO** (Univ. of Idaho, *MDPI Machines*, 2024) | Uses `Linemaster` foot pedal + `Pilz PNOZ s5` + `Omron` E-Stops; explains why non-STO QDD drives need `K1`. |

<!-- pagebreak -->

## 2. Master Directory of Direct Paper Links (All Screenshot Sources & Supporting References)

| # | Paper / Robot System | Institution / Venue | Direct Open-Access URL & DOI |
| :-: | :--- | :--- | :--- |
| **1** | **Levio** — *Smart Actuated Back-Exoskeleton via Retrofit of a Commercial Passive Device* (Kyriazis, Refai & van der Kooij, Nov 2026) | University of Twente (*arXiv*) | [https://arxiv.org/html/2611.22767v1](https://arxiv.org/html/2611.22767v1)<br>PDF: [https://arxiv.org/pdf/2611.22767](https://arxiv.org/pdf/2611.22767) |
| **2** | **HandyBot** — *Portable Robot for Unsupervised Therapy of Hand Function* (Ranzani, Gassert, Lambercy et al., 2023) | ETH Zurich (*Frontiers Mech. Eng.*) | [https://www.frontiersin.org/journals/mechanical-engineering/articles/10.3389/fmech.2022.1075795/full](https://www.frontiersin.org/journals/mechanical-engineering/articles/10.3389/fmech.2022.1075795/full)<br>DOI: [https://doi.org/10.3389/fmech.2022.1075795](https://doi.org/10.3389/fmech.2022.1075795) |
| **3** | **$L_2$EXO-PE** — *Active Lower Limb Exoskeleton with Parallel Elastic Actuation* (Penzlin, Leonhardt, Ngo et al., 2021) | RWTH Aachen (*MDPI Actuators*) | [https://www.mdpi.com/2076-0825/10/4/75](https://www.mdpi.com/2076-0825/10/4/75)<br>DOI: [https://doi.org/10.3390/act10040075](https://doi.org/10.3390/act10040075) |
| **4** | **C-LREX** — *Active Cable-Driven, Force-Controlled Robotic System for Walking Rehabilitation* (2021) | *Frontiers in Neurorobotics* / PMC | [https://www.frontiersin.org/journals/neurorobotics/articles/10.3389/fnbot.2021.651177/full](https://www.frontiersin.org/journals/neurorobotics/articles/10.3389/fnbot.2021.651177/full)<br>PMC: [https://pmc.ncbi.nlm.nih.gov/articles/PMC8176959/](https://pmc.ncbi.nlm.nih.gov/articles/PMC8176959/) |
| **5** | **BLUE SABINO** — *BiLateral Upper-Limb Exoskeleton for Assessment of Biomechanical & Neuromuscular Output* (Bitikofer, Perry et al., 2024) | University of Idaho (*MDPI Machines*) | [https://www.mdpi.com/2075-1702/12/9/617](https://www.mdpi.com/2075-1702/12/9/617)<br>DOI: [https://doi.org/10.3390/machines12090617](https://doi.org/10.3390/machines12090617) |
| **6** | **ARM-01** — *Open-Source Reversible 2-DOF Upper-Limb Rehab Robot with Internal Cable Routing* (Vu et al., 2026) | Hanoi UST (*HardwareX*, Elsevier) | DOI: [https://doi.org/10.1016/j.ohx.2026.e00856](https://doi.org/10.1016/j.ohx.2026.e00856) |
| **7** | **McMaster Exoskeleton Power** — Student Exoskeleton Precharge & Contactor FSM on CAN | McMaster University (GitHub) | [https://github.com/McMaster-Exoskeleton/exoskeleton-power](https://github.com/McMaster-Exoskeleton/exoskeleton-power) |
| **8** | **Schneider Electric `TeSys D` (`LC1D`)** / **Maxon `DSR 70/30`** / **ODrive Robotics** | Official Engineering Datasheets & Forum | [https://www.se.com/ww/en/product-range/664-tesys-d/](https://www.se.com/ww/en/product-range/664-tesys-d/)<br>[https://www.maxongroup.com/maxon/view/product/235811](https://www.maxongroup.com/maxon/view/product/235811)<br>[https://discourse.odriverobotics.com](https://discourse.odriverobotics.com) |

<!-- pagebreak -->

## 3. Evidence #1 — Levio (University of Twente, Netherlands)

* **Source Paper:** Ioannis Kyriazis, Mohamed Irfan Refai, and Herman van der Kooij, *"Levio: Smart Actuated Back-Exoskeleton via Retrofit of a Commercial Passive Device"*, Dept. of Biomechanical Engineering, University of Twente, `arXiv:2611.22767v1` (Nov 2026).
* **Direct Links:** HTML: [https://arxiv.org/html/2611.22767v1](https://arxiv.org/html/2611.22767v1) · Abstract: [https://arxiv.org/abs/2611.22767](https://arxiv.org/abs/2611.22767) · PDF: [https://arxiv.org/pdf/2611.22767](https://arxiv.org/pdf/2611.22767)
* **Actuators & Controller:** `CubeMars AK10-9` QDD BLDC motors + `MAB MD80` CAN-FD drives + `Raspberry Pi 4B` (`36–42 V` DC bus).

![Figure 1 — Screenshot from Levio (Kyriazis, Refai & van der Kooij, University of Twente, arXiv:2611.22767v1, Section III-E "Power Electronics"). Highlighted sentences confirm a DC contactor switching the main bus, a dedicated 12 V DC/DC converter tapped upstream of the contactor, and a normally closed emergency-stop switch interrupting the 12 V coil supply directly.](evidence_screenshots/01_levio_dc_contactor_estop.png)

> [!IMPORTANT]
> **Why This Paper Strongly Validates Our Rev 2.3 Design:**
> 1. **Exact Match to Our `K1` + `XL7015` + `SW_ESTOP` Topology:** Like our `RobStride RS03`, Levio's QDD BLDC CAN actuators (`AK10-9` / `MD80`) have **no certified internal hardware STO pin**. University of Twente solved this with the **exact same circuit we locked in Rev 2.3**: a physical **DC contactor** breaking the main DC bus, driven by a dedicated **`12 V` DC/DC converter tapped upstream of the contactor**, directly broken by a **hardwired normally closed (NC) emergency-stop switch** with zero software dependency.
> 2. **Separate Dual-Fused Motor Branches + Dedicated Logic Branch:** Downstream of the DC contactor, power splits into two individually fused actuator branches (`F2`/`F3` in our design) and a protected `5 V` logic branch.
> 3. **Why Levio Uses `30 A` Fuses vs. Our `15 A` Trunk / `7.5–10 A` Branches:** Levio lifts a full **70–80 kg adult torso** against gravity (`40 N·m` per side = `80 N·m` total) from a **lower-voltage `36–42 V` Makita Li-ion battery** (which has no current limiter and can dump `150+ A` into a short). Our 2D horizontal upper-limb robot has zero gravity load on the XY plane, draws only `~2–6 A` total from a `48 V` current-limited SMPS (`S-720-48` `15 A` / `20 A`), and sizes `F1`/`F2`/`F3` accurately to protect `12 AWG` / `16 AWG` wiring and `XT30` plugs.

<!-- pagebreak -->

## 4. Evidence #2 — HandyBot (ETH Zurich, Switzerland)

* **Source Paper:** Raffaele Ranzani, Martin Albrecht, Claudia J. W. Haarman, Emily Koh, Giada Devittori, Jeremia P. O. Held, Frederik J. Tönis, Roger Gassert, and Olivier Lambercy, *"Design, characterization and preliminary usability testing of a portable robot for unsupervised therapy of hand function"*, Rehabilitation Engineering Laboratory, ETH Zurich, *Frontiers in Mechanical Engineering* (2023).
* **Direct Links:** Full Text: [https://www.frontiersin.org/journals/mechanical-engineering/articles/10.3389/fmech.2022.1075795/full](https://www.frontiersin.org/journals/mechanical-engineering/articles/10.3389/fmech.2022.1075795/full) · DOI: [https://doi.org/10.3389/fmech.2022.1075795](https://doi.org/10.3389/fmech.2022.1075795)
* **Actuators & Controller:** `150 W` Maxon RE40 DC motors + `Maxon ESCON 50/5` (`10–50 V DC`, `5 A`) servo drives + `NI myRIO-1900` (`1 kHz` LabVIEW Real-Time) + Laptop therapy UI.

![Figure 2 — Screenshot from HandyBot (Ranzani et al., ETH Zurich, Frontiers in Mechanical Engineering 2023, DOI: 10.3389/fmech.2022.1075795, Section 2.3.4 "Safety" and Figure 1 preview). Documents IEC 60601-1 mains isolation and protective earth bonding, Pilz PNOZ s1 driving two series power contactors to cut servo power while keeping sensors powered (EN ISO 13849-1), and software/redundant-sensor safety.](evidence_screenshots/02_handybot_eth_safety_contactors_iec60601.png)

> [!IMPORTANT]
> **Why This Single Screenshot Answers Four Graduation Defense Questions at Once:**
> 1. **Same Clinical Use Case (Figure 1 Left):** A stroke patient interacting with a **gamified laptop therapy interface** while holding an upper-limb rehabilitation end-effector — directly paralleling our system.
> 2. **Medical Isolation & Protective Earth (`IEC 60601-1`):** Uses a fused/switched **`IEC C14` mains inlet**, **isolated AC/DC power supplies**, and bonds **all exposed metallic structural parts to Protective Earth (`PE`)** — identical to our `J_IEC`, isolated `PSU_5V`, and `< 1.0 Ω` `PE` bond to the vertical aluminum extrusion backbone.
> 3. **Cutting Actuator Power Without Killing Sensors (`EN ISO 13849-1`):** Uses a **`Pilz PNOZ s1`** safety relay operating **two power contactors connected in series** specifically *"to redundantly cut the power supply to the servo controllers **without cutting the power to the sensors**"* — directly proving our Rev 2.3 split between `GND_LOGIC` (`PSU_5V` + `ESP32-S3` + `AS5600` encoders staying live) and `K1` disconnecting only the `48 V` actuator rail.
> 4. **Redundant Position Sensor Cross-Checking:** Cuts power immediately if redundant position sensors disagree (`> 20°`) — directly mirroring our dual-feedback supervision comparing `3× AS5600` arm encoders against the `2× RS03` internal 14-bit encoders.

<!-- pagebreak -->

## 5. Evidence #3 — $L_2$EXO-PE (RWTH Aachen University, Germany)

* **Source Paper:** Bernhard Penzlin, Lukas Bergmann, Yinbo Li, Linhong Ji, Steffen Leonhardt, and Chuong Ngo, *"Design and First Operation of an Active Lower Limb Exoskeleton with Parallel Elastic Actuation"*, Helmholtz Institute for Biomedical Engineering (RWTH Aachen) & Tsinghua University, *MDPI Actuators*, Vol. 10, Issue 4, 75 (2021).
* **Direct Links:** Full Text: [https://www.mdpi.com/2076-0825/10/4/75](https://www.mdpi.com/2076-0825/10/4/75) · DOI: [https://doi.org/10.3390/act10040075](https://doi.org/10.3390/act10040075)
* **Power, Safety & Controller:** `4× MEAN WELL SDR-480P-48` (`48 V / 36 A`) + **`Phoenix Contact PSR` safety relay** + **`2× Maxon DSR 70/30` brake choppers** + `dSPACE MicroLabBox` real-time target + `4× Maxon ESCON 50/8`.

![Figure 3 — Screenshot from L2EXO-PE (Penzlin et al., RWTH Aachen, MDPI Actuators 2021, DOI: 10.3390/act10040075, Section 3.1 "Experimental Setup" & Figure 5). Explicitly documents 48 V MEAN WELL switching power supplies, Phoenix Contact PSR safety relay with dual emergency-stop buttons, and two Maxon DSR 70/30 brake choppers protecting the DC supplies from regenerative overvoltage.](evidence_screenshots/03_rwth_aachen_48v_smps_brake_chopper.png)

> [!IMPORTANT]
> **Why This Paper Concretely Proves Our Brake Chopper & `48 V` SMPS Architecture:**
> 1. **Verbatim Proof That a `48 V` SMPS Requires a Brake Chopper:** The authors state explicitly: *"Since it is not possible to recycle the power grid voltage by the DC power supply units used, **two DSR 70/30 brake choppers (Maxon Motor AG, Sachseln, Switzerland)** were utilized to protect the power supply units. This effectively prevents an overvoltage at the power supply units..."*
> 2. **Our Board 3 Chopper Is the Exact Same Function Built Discretely:** Because `RobStride RS03` has no external brake-resistor port and trips its internal Overvoltage Fault at **`60 V`**, our fixed-threshold hardware chopper (`TL431 + LM393P + BD139/BD140 + IRF540N + 15 Ω / 100 W + KSD9700 130 °C` + `D_BLK MBRF30100CT` triggering at **`54.5 V ON / 52.1 V OFF`**) performs the exact same job as a multi-hundred-dollar commercial `Maxon DSR 70/30` at local Cairo prototype cost.
> 3. **Why RWTH Used `36 A` vs. Our `15–20 A`:** RWTH powered **4 high-load lower-limb hip/knee actuators** carrying full human gait mass (`1,728 W`). Our **2-actuator horizontal planar arm** carries zero gravity load in XY and typically draws **`2–6 A` (`100–290 W`)**, giving our `48 V / 15–20 A` (`720–960 W`) SMPS `> 3×` headroom.

<!-- pagebreak -->

## 6. Evidence #4 — C-LREX (Frontiers in Neurorobotics, 2021)

* **Source Paper:** *"Development of an Active Cable-Driven, Force-Controlled Robotic System for Walking Rehabilitation"*, *Frontiers in Neurorobotics* (2021).
* **Direct Links:** Frontiers Full Text: [https://www.frontiersin.org/journals/neurorobotics/articles/10.3389/fnbot.2021.651177/full](https://www.frontiersin.org/journals/neurorobotics/articles/10.3389/fnbot.2021.651177/full) · PubMed Central: [https://pmc.ncbi.nlm.nih.gov/articles/PMC8176959/](https://pmc.ncbi.nlm.nih.gov/articles/PMC8176959/) · DOI: [https://doi.org/10.3389/fnbot.2021.651177](https://doi.org/10.3389/fnbot.2021.651177)
* **Hardware:** `4×` Maxon RE40/RE50 actuators + `Maxon EPOS4 70/15 & 50/5` drives (with hardwired STO to E-Stop) + **`Maxon DSR 70/30` Shunt Regulator** + Laptop (`TwinCAT` EtherCAT).

![Figure 4 — Screenshot from C-LREX (Frontiers in Neurorobotics 2021, DOI: 10.3389/fnbot.2021.651177, Section "The Active Cable-Driven Robotic System" & Figure 1). Highlighted sentence confirms a Maxon DSR 70/30 shunt regulator was required specifically to absorb energy generated when the rehabilitation motors acted as generators.](evidence_screenshots/04_clrex_maxon_dsr7030_shunt_regulator.png)

> [!IMPORTANT]
> **Why This Paper Reinforces Our Regenerative Energy & Virtual-Wall Analysis:**
> 1. **Human Back-Driving = Generator Mode:** During **resistive therapy or stiff haptic virtual walls**, the patient pushes back against the actuator's commanded torque, forcing the brushless motor into **4-quadrant generator mode**.
> 2. **Verbatim Proof of Shunt Regulation:** As highlighted in Figure 4: *"A shunt regulator (DSR 70/30; maxon motor, Switzerland) was used to buffer energy generated when the motors worked as generators."*
> 3. **Why This Protects Patient Safety:** Without our Board 3 brake chopper clamping `V_BUS` at **`54.5 V`** (and `D_BLK` blocking reverse current into `PSU1`), a hard patient push spikes the bus past **`60.0 V`**, tripping `RS03` Overvoltage Fault and dropping handle force abruptly to **`0 N·m`** (creating a sudden limp-arm collapse hazard).

<!-- pagebreak -->

## 7. Evidence #5 — BLUE SABINO (University of Idaho, USA)

* **Source Paper:** Christopher K. Bitikofer, Sebastian Rueda Parra, Rene Maura, Eric T. Wolbrecht, and Joel C. Perry, *"BLUE SABINO: Development of a BiLateral Upper-Limb Exoskeleton for Simultaneous Assessment of Biomechanical and Neuromuscular Output"*, University of Idaho, *MDPI Machines*, Vol. 12, Issue 9, 617 (2024).
* **Direct Links:** Full Text: [https://www.mdpi.com/2075-1702/12/9/617](https://www.mdpi.com/2075-1702/12/9/617) · DOI: [https://doi.org/10.3390/machines12090617](https://doi.org/10.3390/machines12090617)
* **Safety & Control Hardware:** **`Pilz PNOZ s5`** safety relay + **`2× Omron` E-Stop pushbuttons** + **`Linemaster` Control-Enable Foot Pedal** + `Copley Controls XE2` servo drives (built-in STO) + `Speedgoat` Real-Time Target PC + Host PC (`MATLAB/Simulink`).

![Figure 5 — Screenshot from BLUE SABINO (Bitikofer et al., University of Idaho, MDPI Machines 2024, DOI: 10.3390/machines12090617, Section 2.4.1 "System Components and Layout" & Figure 8). Clearly illustrates the Host/Target control split and the red-boxed safety subsystem containing the Pilz PNOZ s5 relay, dual Omron E-Stops, and Linemaster control-enable foot pedal.](evidence_screenshots/05_blue_sabino_pilz_estop_footpedal_fig8.png)

> [!IMPORTANT]
> **Why This Paper Validates Both Our Therapist Foot Pedal AND Our External Contactor Choice:**
> 1. **Therapist Control-Enable Foot Pedal (`OUMIK FS-1`):** Look inside the red safety box at the bottom-left of Figure 8: BLUE SABINO pairs its E-stops with a dedicated **control-enable foot pedal switch (`Linemaster`)**. This directly validates our Rev 2.3 upgrade moving the Deadman from the patient handle to a stationary **therapist foot pedal (`OUMIK FS-1` on `ENC1 J5`)** — letting stroke patients keep their impaired hand relaxed on the Velostat grip while keeping zero extra wires inside the moving hollow arm.
> 2. **Dual-Tier Computing Architecture:** Figure 8 shows the exact separation between a non-real-time **Host Computer** (UI/supervision) and a dedicated **Real-Time Target** (`Laptop + ESP32-S3` in our robot).
> 3. **Exact Boundary Between Built-In STO and External DC Contactor (`K1`):** BLUE SABINO omits an external DC bus contactor *only* because its industrial `Copley XE2` servo drives (costing thousands of USD per axis) incorporate certified internal **Safe Torque Off (STO)** silicon. Because integrated QDD actuators like **`RobStride RS03`** (and `CubeMars AK10-9` in **Levio**) do **not** include hardware STO pins, an external **DC Power Contactor (`K1`)** is the mandatory hardware equivalent.

<!-- pagebreak -->

## 8. Supporting Benchmarks, Contactor Engineering Selection & `48 V` PSU Sizing Proof

### 8.1 Additional Supporting Open-Source & Industrial References
* **ARM-01** (*HardwareX*, Elsevier, 2026 — DOI: [https://doi.org/10.1016/j.ohx.2026.e00856](https://doi.org/10.1016/j.ohx.2026.e00856)): Open-source 2-DOF reversible upper-limb rehabilitation robot (`< USD 4,500`) employing **internal hollow-shaft cable routing**, ROS 2 + Unity HMI on an ASUS NUC, and an external mushroom E-Stop wired to **primary industrial contactors** disconnecting its **`48 V DC`** motor bus.
* **McMaster Exoskeleton Power** (`GitHub`: [https://github.com/McMaster-Exoskeleton/exoskeleton-power](https://github.com/McMaster-Exoskeleton/exoskeleton-power)): Collegiate rehabilitation exoskeleton team implementing a **C finite-state machine on STM32** specifically to run a **Precharge sequence before closing the main DC contactor** over CAN — matching our `K2 + 47 Ω / 10 W (1.1 s)` precharge sequence preventing contact welding.
* **ODrive 48 V Robotics Community** ([https://discourse.odriverobotics.com](https://discourse.odriverobotics.com)): Documents real-world `48 V` BLDC bus failures (contact welding without precharge, `80–90 V` LC ringing spikes, inductive kick if switching 3-phase motor wires instead of the DC bus) and standardizes on DC-rated contactors (`Albright SW60/80`, `Kilovac LEV100/EV200`, `Gigavac`, `Omron G9EC`) + precharge + motor-side brake resistors.

### 8.2 Main `48 V` DC Contactor Options (`K1`) — Datasheet Audit for Board 3 Compatibility

| Contactor Option | `48 V DC` Switching Capability | Coil Rating & Resistance | `XL7015` (`0.8 A` max) Compatibility | Engineering Verdict |
| :--- | :--- | :--- | :--- | :--- |
| **`MZJ-50A` (`12 V` Continuous)** *(Locked Default)* | `50 A / 48–60 V DC` double-break monoblock (Albright SW60/80 class) | `4–7 W` · `26–40 Ω` · **`0.30–0.46 A`** | **PASS** (`~0.55 A` total load `< 0.8 A`) | **Best local value** (~450 EGP); direct drop-in on Board 3 (`TIP122`). |
| **`Schneider TeSys D` `LC1D18JD` / `LC1D25JD`** (`12 V DC` coil) | **`18–25 A` (`DC-3/DC-5`) / `32–40 A` (`DC-1`)** when wired **3 poles in series** | `5.4 W` · `~26.7 Ω` · **`0.45 A`** (+ built-in `1NO+1NC` mirror aux) | **PASS** (`~0.57 A` total `< 0.8 A`) | **Industrial gold standard** (`IEC 60947-4-1`, `16–24 ms` open); rare/costly in Egypt. |
| **`Schneider TeSys D` `LC1D18BD` / `LC1D25BD`** (`24 V DC` coil) | Same (`18–25 A` DC-3/DC-5, **3 poles in series** mandatory!) | `5.4 W` · **`0.225 A` @ `24 V`** (+ built-in `1NO+1NC` aux) | **Requires dedicated 2nd `XL7015` set to `24 V`** for `K1` coil only* | **Widely stocked in Egypt**; *never* raise main `+12V_AUX` to `24 V` (`IRF540N` $V_{GS(\text{max})} = \pm 20\text{ V}$). |
| **`Albright SW80` (`12 V` Continuous)** | `100 A / 48–96 V DC` double-break | `8.7–10.3 W` · `14–17 Ω` · **`0.71–0.86 A`** | **MARGINAL / OVERLOAD** (`> 0.8 A` w/ `LM7805`) | Oversized coil for `XL7015`; verify `R_coil ≥ 22 Ω` with DMM at counter. |
| **`LC1D...M7` (`220 V AC` coil) / `JQX-15F (T90)` / `SSR-40DD`** | `T90` rated `28–30 V DC` only (welds!); `M7` injects `220 V AC` onto E-Stop | N/A | **REJECTED** | **Strictly banned** in Rev 2.3 safety invariants. |

<!-- pagebreak -->

### 8.3 Proof That `48 V / 15–20 A` (`720–960 W`) SMPS Is Properly Sized for `2× RS03`

A common review question compares our `15–20 A` SMPS against `RS03`'s **`12 Apk` rated / `43 Apk` peak phase current** or Levio's `30 A` branch fuses. Because the RS03's internal FOC inverter acts as a step-down buck converter, **DC bus current reflects real mechanical power plus copper losses — NOT phase current**:

> **DC Bus Current Equation:** $I_{\text{bus}} = (\tau \cdot ω + I_{\text{phase}}^{2} R_{\text{phase}} + P_{\text{drv}}) \, / \, 48\,\text{V}$

| Operating Scenario (2D Planar Upper-Limb Rehab, Zero XY Gravity) | Torque / Speed per Motor | Est. Power per Motor | Total DC Bus Current (`2× RS03` @ `48 V`) | Margin on `15 A` (`720 W`) SMPS |
| :--- | :---: | :---: | :---: | :---: |
| **Typical Clinical Assist / Resistive Therapy** (`~35 N` handle force) | `15 N·m` @ `2 rad/s` | `~55 W` (`30 W` mech + `25 W` loss) | **`~2.3 A`** | **`6.5×` headroom** |
| **Stiff Virtual Wall at Full Rated Torque** (`20 N·m` continuous) | `20 N·m` @ `3 rad/s` | `~95 W` (`60 W` mech + `35 W` loss) | **`~4.0 A`** | **`3.8×` headroom** |
| **Extreme Simultaneous High-Speed Effort** (above clinical stroke limits) | `20 N·m` @ `5 rad/s` | `~140 W` (`100 W` mech + `40 W` loss) | **`~5.8 A`** | **`2.6×` headroom** |
| **Transient Virtual-Wall Impact Peak** (`< 200 ms`) | Supplied locally by `4,400 µF` bus bank (`C_BUS1/2`) | Short surge | Buffered by `C_BUS1/2` | Clean bus, zero droop |
