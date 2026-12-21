#!/usr/bin/env node
/**
 * Generates clean, zero-overlap LTspice (.asc) schematics matching SIM03's crisp layout:
 *   - Single-column stacked directives at the bottom (NEVER side-by-side!)
 *   - Long-value sources (PWL/PULSE/BV) given 640+ px clear right margin or own dedicated row
 *   - Wide spacing between circuit stages; short section labels well above net flags
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MC_DIR = path.resolve(__dirname, '..', 'ltspice_montecarlo');

class AscBuilder {
  constructor(w = 2800, h = 1800) {
    this.lines = ['Version 4', `SHEET 1 ${w} ${h}`];
  }
  wire(x1, y1, x2, y2) {
    this.lines.push(`WIRE ${x1} ${y1} ${x2} ${y2}`);
    return this;
  }
  flag(x, y, name) {
    this.lines.push(`FLAG ${x} ${y} ${name}`);
    return this;
  }
  gnd(x, y) {
    return this.flag(x, y, '0');
  }
  sym(type, x, y, rot, name, value) {
    this.lines.push(`SYMBOL ${type} ${x} ${y} ${rot}`);
    this.lines.push(`SYMATTR InstName ${name}`);
    if (value !== undefined) this.lines.push(`SYMATTR Value ${value}`);
    return this;
  }
  directive(x, y, text, size = 1.2) {
    const safe = text.replace(/\r?\n/g, '\\n');
    this.lines.push(`TEXT ${x} ${y} Left ${size} !${safe}`);
    return this;
  }
  comment(x, y, text, size = 1.5) {
    const safe = text.replace(/\r?\n/g, '\\n');
    this.lines.push(`TEXT ${x} ${y} Left ${size} ;${safe}`);
    return this;
  }
  toString() {
    return this.lines.join('\r\n') + '\r\n';
  }
}

// =========================================================================
// SIM01 / MC01 — Hardware Brake Chopper & Gate Drive (Board 3B + Board 3A)
// =========================================================================
function buildSim01(isMonteCarlo = false) {
  const s = new AscBuilder(3200, 2000);
  const title = isMonteCarlo
    ? 'MC-01: 100-Run Monte Carlo — Rev 2.3 Brake Chopper (Board 3B + 3A)'
    : 'SIM-01: Hardware Brake Chopper & Gate Drive — Rev 2.3 (Board 3B + 3A)';
  s.comment(64, 32, title, 2);

  // ---------------- MAIN CIRCUIT ROW (y=240..736) — Clean short-value parts ONLY ----------------
  // [1] Kelvin Sense Divider (x=144..320)
  s.comment(64, 128, '[1] Kelvin Divider (3B)', 1.5);
  s.sym('res', 128, 224, 'R0', 'R_S1', isMonteCarlo ? '{rs1_v}' : '100k');
  s.wire(144, 208, 144, 240);
  s.flag(144, 208, '+48V_BUS');

  s.wire(144, 320, 144, 368);
  s.sym('res', 128, 352, 'R0', 'R_S2', isMonteCarlo ? '{rs2_v}' : '100k');

  s.wire(144, 448, 144, 512);
  s.flag(144, 480, 'V_SENSE');

  s.sym('res', 128, 496, 'R0', 'R_S3', isMonteCarlo ? '{rs3_v}' : '8.2k');
  s.wire(144, 592, 144, 640);
  s.sym('res', 128, 624, 'R0', 'R_S4', isMonteCarlo ? '{rs4_v}' : '1.5k');
  s.gnd(144, 720);

  // C_S1 parallel filter at x=320
  s.wire(144, 480, 320, 480);
  s.wire(320, 480, 320, 512);
  s.sym('cap', 304, 512, 'R0', 'C_S1', '4.7n');
  s.gnd(320, 576);

  // [2] TL431 Reference (x=592)
  s.comment(528, 128, '[2] TL431 (C_REF=DNP)', 1.5);
  s.sym('res', 576, 224, 'R0', 'R_REF', '4.7k');
  s.wire(592, 208, 592, 240);
  s.flag(592, 208, '+12V_AUX');
  s.wire(592, 320, 592, 400);
  s.flag(592, 352, 'V_REF');
  s.sym('res', 576, 384, 'R0', 'R_DYN', '0.25');
  s.wire(592, 480, 592, 528);
  s.sym('voltage', 592, 512, 'R0', 'V_TL431', isMonteCarlo ? '{vref_v}' : '2.495');
  s.gnd(592, 608);

  // [3] LM393P Ch A Output + R_HYS (x=992)
  s.comment(896, 128, '[3] LM393P Output + R_HYS', 1.5);
  s.sym('res', 976, 224, 'R0', 'R_PU1', isMonteCarlo ? '{rpu_v}' : '2.2k');
  s.wire(992, 208, 992, 240);
  s.flag(992, 208, '+12V_AUX');
  s.wire(992, 320, 992, 416);
  s.flag(992, 368, 'CHOP_GATE_CMD');
  s.sym('sw', 992, 400, 'R0', 'S_LM393A', 'SW_OC');
  s.gnd(992, 496);
  s.gnd(944, 432);
  s.flag(944, 480, 'CMP_CTRL');

  // R_HYS horizontal well below S_LM393A (y=640)
  s.sym('res', 1056, 624, 'R90', 'R_HYS', isMonteCarlo ? '{rhys_v}' : '1Meg');
  s.wire(896, 640, 960, 640);
  s.flag(896, 640, 'V_SENSE');
  s.wire(1040, 640, 1104, 640);
  s.flag(1104, 640, 'CHOP_GATE_CMD');

  // [4] BD139/BD140 Totem-Pole + 10cm Harness (x=1408..1696)
  s.comment(1344, 128, '[4] BD139 / BD140 Totem-Pole', 1.5);
  s.sym('npn', 1424, 240, 'R0', 'Q_DRV1', 'QBD139');
  s.wire(1488, 208, 1488, 240);
  s.flag(1488, 208, '+12V_AUX');

  s.sym('pnp', 1424, 432, 'R0', 'Q_DRV2', 'QBD140');
  s.gnd(1488, 528);

  s.wire(1360, 288, 1424, 288);
  s.wire(1360, 288, 1360, 480);
  s.wire(1360, 480, 1424, 480);
  s.wire(1296, 384, 1360, 384);
  s.flag(1296, 384, 'CHOP_GATE_CMD');
  s.wire(1488, 336, 1488, 432);

  // L_HARN horizontal (x=1616..1696)
  s.wire(1488, 384, 1616, 384);
  s.sym('ind', 1712, 368, 'R90', 'L_HARN', '100n');
  s.wire(1696, 384, 1808, 384);
  s.flag(1760, 384, 'TOTEM_OUT');

  // [5] Board 3A: R_G1, R_G2, IRF540N, R_DUMP, D_FW (x=1856..2384)
  s.comment(1856, 128, '[5] Board 3A: IRF540N + R_DUMP + D_FW', 1.5);
  s.wire(1808, 384, 1888, 384);
  s.sym('res', 1984, 368, 'R90', 'R_G1', '22');
  s.wire(1968, 384, 2144, 384);
  s.flag(2048, 384, 'Q_CHOP_GATE');

  s.wire(2048, 384, 2048, 432);
  s.sym('res', 2032, 416, 'R0', 'R_G2', '10k');
  s.gnd(2048, 512);

  // M_CHOP (nmos R0 at 2144,480): G=(2144,560), D=(2192,480), S=(2192,576)
  s.wire(2144, 384, 2144, 560);
  s.sym('nmos', 2144, 480, 'R0', 'M_CHOP', 'IRF540N_MOD');
  s.gnd(2192, 576);
  s.flag(2192, 480, 'CHOP_DRAIN');

  // L_DUMP + R_DUMP above Drain (x=2192)
  s.wire(2192, 432, 2192, 480);
  s.sym('ind', 2176, 336, 'R0', 'L_DUMP', '5u');
  s.wire(2192, 304, 2192, 352);
  s.sym('res', 2176, 208, 'R0', 'R_DUMP', isMonteCarlo ? '{rdmp_v}' : '15');
  s.wire(2192, 208, 2192, 224);
  s.flag(2192, 208, '+48V_BUS');

  // D_FW (HER308, cathode up at x=2400)
  s.wire(2192, 480, 2400, 480);
  s.wire(2400, 480, 2400, 400);
  s.sym('diode', 2416, 400, 'R180', 'D_FW', 'HER308_MOD');
  s.wire(2400, 336, 2400, 208);
  s.wire(2400, 208, 2192, 208);

  // ---------------- DEDICATED SOURCES ROW (y=864..1024) — Wide 800px spacing so PWL/IF never collide! ----------------
  s.comment(64, 800, '[6] Supplies & Comparator Stimulus (Spaced Clear of Main Circuit)', 1.5);

  s.sym('voltage', 144, 880, 'R0', 'V_BUS', 'PWL(0 46 2m 48 4m 48 22m 58 24m 58 42m 46)');
  s.wire(144, 864, 144, 896);
  s.flag(144, 864, '+48V_BUS');
  s.gnd(144, 976);

  s.sym('voltage', 992, 880, 'R0', 'V_AUX', isMonteCarlo ? '{vaux_v}' : '12.0');
  s.wire(992, 864, 992, 896);
  s.flag(992, 864, '+12V_AUX');
  s.gnd(992, 976);

  s.sym('bv', 1408, 880, 'R0', 'B_CMPA', 'V=IF(V(V_SENSE,V_REF)>0,0,1)');
  s.wire(1408, 864, 1408, 896);
  s.flag(1408, 864, 'CMP_CTRL');
  s.gnd(1408, 976);

  // ---------------- BOTTOM BAND (SINGLE COLUMN, ZERO COLLISIONS) ----------------
  s.comment(64, 1088, '=== SIMULATION & MEASUREMENTS ===', 1.5);
  if (isMonteCarlo) {
    const mcBlock = [
      '.step param run 1 100 1',
      '.param rs1_v=mc(100k,0.01) rs2_v=mc(100k,0.01) rs3_v=mc(8.2k,0.01) rs4_v=mc(1.5k,0.01)',
      '.param rhys_v=mc(1Meg,0.01) rpu_v=mc(2.2k,0.01) vref_v=mc(2.495,0.01) vaux_v=mc(12.0,0.025) rdmp_v=mc(15.0,0.05)',
      '.tran 0 44m 0 25u',
      '.meas TRAN TP_VSENSE_48V FIND V(V_SENSE) AT=3m',
      '.meas TRAN V_CHOP_ON FIND V(+48V_BUS) WHEN V(Q_CHOP_GATE)=5 RISE=1',
      '.meas TRAN V_CHOP_OFF FIND V(+48V_BUS) WHEN V(Q_CHOP_GATE)=5 FALL=1',
      '.meas TRAN V_HYST PARAM V_CHOP_ON - V_CHOP_OFF',
      '.meas TRAN I_DUMP_PK MAX I(R_DUMP)',
    ].join('\n');
    s.directive(64, 1136, mcBlock, 1.2);
  } else {
    const simBlock = [
      '.tran 0 44m 0 10u',
      '.meas TRAN V_REF_NOM FIND V(V_REF) AT=3m',
      '.meas TRAN TP_VSENSE_48V FIND V(V_SENSE) AT=3m',
      '.meas TRAN V_CHOP_ON FIND V(+48V_BUS) WHEN V(Q_CHOP_GATE)=5 RISE=1',
      '.meas TRAN V_CHOP_OFF FIND V(+48V_BUS) WHEN V(Q_CHOP_GATE)=5 FALL=1',
      '.meas TRAN V_HYST PARAM V_CHOP_ON - V_CHOP_OFF',
      '.meas TRAN I_DUMP_PEAK MAX I(R_DUMP)',
      '.meas TRAN V_GATE_PEAK MAX V(Q_CHOP_GATE)',
      '.meas TRAN V_DRAIN_PEAK MAX V(CHOP_DRAIN)',
    ].join('\n');
    s.directive(64, 1136, simBlock, 1.2);
  }

  s.comment(64, 1488, '=== DEVICE MODELS (SELF-CONTAINED) ===', 1.5);
  const models = [
    '.model SW_OC SW(Ron=25 Roff=10Meg Vt=0.5 Vh=0.01)',
    '.model QBD139 NPN(Is=1e-13 Bf=120 Vaf=80 Ikf=1.5 Cje=80p Cjc=30p Tf=1.5n Rb=2)',
    '.model QBD140 PNP(Is=1e-13 Bf=120 Vaf=80 Ikf=1.5 Cje=80p Cjc=30p Tf=1.5n Rb=2)',
    '.model IRF540N_MOD VDMOS(Rg=2.5 Vto=3.5 Rd=22m Rs=18m Rb=20m Kp=22 Cgdmax=1.8n Cgdmin=80p Cgs=1.5n Cjo=1n Is=1e-12)',
    '.model HER308_MOD D(Is=1e-9 Rs=0.05 N=1.5 Cjo=60p Tt=70n Bv=1000 Ibv=10u)',
  ].join('\n');
  s.directive(64, 1536, models, 1.2);

  return s.toString();
}

// =========================================================================
// SIM02 — Precharge & Residual Bleed RC Curves (Board 3A)
// =========================================================================
function buildSim02() {
  const s = new AscBuilder(2200, 1600);
  s.comment(64, 32, 'SIM-02: Precharge (47 Ohm, 1.1s) & Residual Bleed (10k || LED_HV) — Board 3A', 2);

  // [1] 48V Supply + Blocking Diode
  s.comment(64, 128, '[1] 48V PSU + D_BLK', 1.5);
  s.sym('voltage', 128, 256, 'R0', 'V_PSU', '48.0');
  s.wire(128, 256, 128, 272);
  s.flag(128, 256, '+48V_RAW');
  s.gnd(128, 352);

  s.wire(128, 256, 256, 256);
  s.sym('diode', 256, 272, 'R270', 'D_BLK', 'MBRF30100_MOD');
  s.wire(320, 256, 464, 256);
  s.flag(400, 256, '+48V_PRE_K1');

  // [2] Parallel Precharge (K2 + R_PRE) & Main Contactor (K1)
  s.comment(512, 128, '[2] K2 Precharge (Top) & K1 Main Contactor (Bottom)', 1.5);
  s.wire(464, 256, 528, 256);
  s.sym('sw', 624, 256, 'R90', 'S_K2', 'SW_REL');
  s.gnd(592, 208);
  s.flag(544, 208, 'K2_CTRL');

  s.wire(608, 256, 768, 256);
  s.sym('res', 864, 240, 'R90', 'R_PRE', '47');
  s.wire(848, 256, 976, 256);

  // Bottom branch: S_K1
  s.wire(464, 256, 464, 464);
  s.wire(464, 464, 624, 464);
  s.sym('sw', 720, 464, 'R90', 'S_K1', 'SW_K1');
  s.gnd(688, 416);
  s.flag(640, 416, 'K1_CTRL');
  s.wire(704, 464, 976, 464);
  s.wire(976, 256, 976, 464);
  s.flag(976, 256, '+48V_BUS');

  // [3] Bulk Caps + Bleed + LED_HV
  s.comment(1120, 128, '[3] 4,400 uF Bulk Bank + R_BLEED + LED_HV', 1.5);
  s.wire(976, 256, 1792, 256);

  // C_BUS1 (x=1120)
  s.wire(1120, 256, 1120, 320);
  s.sym('cap', 1104, 320, 'R0', 'C_BUS1', '2200u Rser=0.04 IC=0');
  s.gnd(1120, 384);

  // C_BUS2 (x=1392) — 272 px clear for C_BUS1 value string!
  s.wire(1392, 256, 1392, 320);
  s.sym('cap', 1376, 320, 'R0', 'C_BUS2', '2200u Rser=0.04 IC=0');
  s.gnd(1392, 384);

  // R_BLEED (x=1632)
  s.wire(1632, 256, 1632, 288);
  s.sym('res', 1616, 272, 'R0', 'R_BLEED', '10k');
  s.gnd(1632, 368);

  // R_HV + D_LED_HV (x=1792)
  s.wire(1792, 256, 1792, 288);
  s.sym('res', 1776, 272, 'R0', 'R_HV', '15k');
  s.wire(1792, 368, 1792, 400);
  s.sym('diode', 1776, 400, 'R0', 'D_LED_HV', 'LED_RED');
  s.gnd(1792, 464);

  // [4] Timing Control Pulses — 640 px apart so PULSE(...) strings never touch!
  s.comment(64, 576, '[4] Precharge Timing Sources (1.1s Precharge -> 100ms Overlap -> E-Stop @ 2.0s)', 1.5);
  s.sym('voltage', 144, 656, 'R0', 'V_K2_CMD', 'PULSE(0 1 1m 10u 10u 1.2 200)');
  s.wire(144, 640, 144, 672);
  s.flag(144, 640, 'K2_CTRL');
  s.gnd(144, 752);

  s.sym('voltage', 800, 656, 'R0', 'V_K1_CMD', 'PULSE(0 1 1.1 10u 10u 0.9 200)');
  s.wire(800, 640, 800, 672);
  s.flag(800, 640, 'K1_CTRL');
  s.gnd(800, 752);

  // BOTTOM BAND (SINGLE COLUMN!)
  s.comment(64, 864, '=== SIMULATION & MEASUREMENTS ===', 1.5);
  const sim = [
    '.tran 0 152 0 50m uic',
    '.meas TRAN I_PRE_PEAK MAX abs(I(R_PRE)) FROM=0 TO=1.1',
    '.meas TRAN V_BUS_AT_1P1S FIND V(+48V_BUS) AT=1.099',
    '.meas TRAN I_K1_HANDOFF MAX abs(I(S_K1)) FROM=1.095 TO=1.25',
    '.meas TRAN E_RPRE_JOULES INTEG (I(R_PRE)*I(R_PRE)*47) FROM=0 TO=1.1',
    '.meas TRAN T_BELOW_12V WHEN V(+48V_BUS)=12 FALL=1',
    '.meas TRAN T_BELOW_5V WHEN V(+48V_BUS)=5 FALL=1',
    '.meas TRAN T_DRAIN_12V PARAM T_BELOW_12V - 2.0',
    '.meas TRAN T_DRAIN_5V PARAM T_BELOW_5V - 2.0',
  ].join('\n');
  s.directive(64, 912, sim, 1.2);

  s.comment(64, 1264, '=== DEVICE MODELS ===', 1.5);
  const mod = [
    '.model SW_REL SW(Ron=0.15 Roff=100Meg Vt=0.5 Vh=0.01)',
    '.model SW_K1 SW(Ron=0.015 Roff=100Meg Vt=0.5 Vh=0.01)',
    '.model MBRF30100_MOD D(Is=5e-5 Rs=0.015 N=1.2 Bv=100)',
    '.model LED_RED D(Is=1e-18 N=2.0 Rs=10)',
  ].join('\n');
  s.directive(64, 1312, mod, 1.2);
  return s.toString();
}

// =========================================================================
// SIM03 — Velostat 15.9 Hz Anti-Aliasing LPF (Board 1) — UNCHANGED (PERFECT!)
// =========================================================================
function buildSim03() {
  const s = new AscBuilder(1600, 960);
  s.comment(64, 32, 'SIM-03: Velostat Grip 15.9 Hz Anti-Aliasing LPF (GS6002-SR + R4 10k + C6 1uF) — Board 1', 2);

  s.comment(64, 128, '[1] Velostat Input', 1.5);
  s.comment(336, 128, '[2] GS6002-SR Unity Buffer', 1.5);
  s.comment(688, 128, '[3] 15.9 Hz Passive LPF', 1.5);
  s.comment(1024, 128, '[4] ADS1115 Load', 1.5);

  s.sym('voltage', 128, 224, 'R0', 'V_IN', 'DC 1.65 AC 1');
  s.wire(128, 224, 128, 240);
  s.flag(128, 224, 'GRIP_RAW');
  s.gnd(128, 320);

  s.wire(128, 224, 400, 224);
  s.wire(400, 224, 400, 256);
  s.sym('e', 448, 224, 'R0', 'E_GS6002', '1');
  s.gnd(400, 304);
  s.gnd(448, 320);
  s.wire(448, 224, 448, 240);
  s.flag(512, 224, 'GRIP_BUF');

  s.wire(448, 224, 672, 224);
  s.sym('res', 768, 208, 'R90', 'R4', '10k');
  s.wire(752, 224, 1088, 224);
  s.flag(896, 224, 'GRIP_FILT');

  s.wire(896, 224, 896, 272);
  s.sym('cap', 880, 272, 'R0', 'C6', '1u');
  s.gnd(896, 336);

  s.wire(1088, 224, 1088, 256);
  s.sym('res', 1072, 240, 'R0', 'R_ADS', '6Meg');
  s.gnd(1088, 336);

  s.comment(64, 480, '=== AC SWEEP & MEASUREMENTS ===', 1.5);
  const dir = [
    '.ac dec 200 0.5 2k',
    '.meas AC GAIN_DC FIND mag(V(GRIP_FILT)) AT=0.5',
    '.meas AC FC_3DB WHEN mag(V(GRIP_FILT))=GAIN_DC/sqrt(2)',
    '.meas AC ATTEN_50HZ FIND V(GRIP_FILT) AT=50',
    '.meas AC ATTEN_125HZ FIND V(GRIP_FILT) AT=125',
  ].join('\n');
  s.directive(64, 528, dir, 1.2);
  return s.toString();
}

// =========================================================================
// SIM04 — 6N137 1 Mbps CAN Isolation Edges (Board 2)
// =========================================================================
function buildSim04() {
  const s = new AscBuilder(2200, 1450);
  s.comment(64, 32, 'SIM-04: 6N137 High-Speed 1 Mbps CAN Isolation (U_B1B on +5V_LOGIC, 470R PU to +3.3V) — Board 2', 2);

  // [1] Isolated Rails (x=128)
  s.comment(64, 128, '[1] Isolated Rails', 1.5);
  s.sym('voltage', 128, 224, 'R0', 'V_5V_PWR', '5.0');
  s.wire(128, 208, 128, 240);
  s.flag(128, 208, '+5V_PWR_BUS');
  s.gnd(128, 320);

  s.sym('voltage', 128, 464, 'R0', 'V_3V3_LOG', '3.3');
  s.wire(128, 448, 128, 480);
  s.flag(128, 448, '+3.3V_LOGIC');
  s.gnd(128, 560);

  // [2] 6N137 Input LED (5V Side) — x=448 (640 px clear right for PULSE string!)
  s.comment(384, 128, '[2] 6N137 Input LED (5V Side)', 1.5);
  s.sym('res', 432, 224, 'R0', 'R_6N2', '330');
  s.wire(448, 208, 448, 240);
  s.flag(448, 208, '+5V_PWR_BUS');
  s.wire(448, 320, 448, 352);
  s.sym('diode', 432, 352, 'R0', 'D_RX_LED', 'LED_OPTO');
  s.wire(448, 416, 448, 496);
  s.flag(448, 448, 'ISO_CAN_RX');
  s.sym('voltage', 448, 480, 'R0', 'V_CAN_RX', 'PULSE(5.0 0 200n 5n 5n 1000n 2000n)');
  s.gnd(448, 576);

  // [3] Open-Collector Output (3.3V Side + 470 Ohm + 25pF stray) — x=1184
  s.comment(1088, 128, '[3] Open-Collector Output (3.3V Side)', 1.5);
  s.sym('res', 1168, 224, 'R0', 'R_6N4', '470');
  s.wire(1184, 208, 1184, 240);
  s.flag(1184, 208, '+3.3V_LOGIC');
  s.wire(1184, 320, 1184, 416);
  s.flag(1184, 368, 'CAN_RX');
  s.sym('sw', 1184, 400, 'R0', 'S_RX_OC', 'SW_6N137');
  s.gnd(1184, 496);
  s.gnd(1136, 432);
  s.flag(1136, 480, 'RX_DLY');

  // C_STRAY_RX at x=1392
  s.wire(1184, 368, 1392, 368);
  s.wire(1392, 368, 1392, 416);
  s.sym('cap', 1376, 416, 'R0', 'C_STRAY_RX', '25p');
  s.gnd(1392, 480);

  // [4] Behavioral 45 ns Opto Delay (own dedicated row below circuit — zero overlap!)
  s.comment(64, 656, '[4] 6N137 Datasheet 45 ns Propagation Delay', 1.5);
  s.sym('bv', 144, 736, 'R0', 'B_RX_DLY', 'V=delay(IF(I(R_6N2)>5m,1,0),45n)');
  s.wire(144, 720, 144, 752);
  s.flag(144, 720, 'RX_DLY');
  s.gnd(144, 832);

  // BOTTOM BAND (SINGLE COLUMN!)
  s.comment(64, 928, '=== SIMULATION & MEASUREMENTS ===', 1.5);
  const sim = [
    '.tran 0 5u 0 1n',
    '.meas TRAN I_RX_LED_MA FIND (I(R_6N2)*1000) AT=600n',
    '.meas TRAN T_RISE_RX TRIG V(CAN_RX)=0.33 RISE=1 TARG V(CAN_RX)=2.97 RISE=1',
    '.meas TRAN T_FALL_RX TRIG V(CAN_RX)=2.97 FALL=1 TARG V(CAN_RX)=0.33 FALL=1',
    '.meas TRAN T_PD_FALL TRIG V(ISO_CAN_RX)=2.5 FALL=1 TARG V(CAN_RX)=1.65 FALL=1',
    '.meas TRAN T_PD_RISE TRIG V(ISO_CAN_RX)=2.5 RISE=1 TARG V(CAN_RX)=1.65 RISE=1',
  ].join('\n');
  s.directive(64, 976, sim, 1.2);

  s.comment(64, 1232, '=== DEVICE MODELS ===', 1.5);
  const mod = [
    '.model LED_OPTO D(Is=1e-16 N=1.8 Rs=5)',
    '.model SW_6N137 SW(Ron=15 Roff=10Meg Vt=0.5 Vh=0.05)',
  ].join('\n');
  s.directive(64, 1280, mod, 1.2);
  return s.toString();
}

// =========================================================================
// SIM05 — Relay Coil Driver (BD139 + 1N4007) & 48V LIVE LED_HV (Board 3B/3A)
// =========================================================================
function buildSim05() {
  const s = new AscBuilder(2200, 1450);
  s.comment(64, 32, 'SIM-05: Relay Coil Driver (BD139 + 1N4007 Flyback) & 48V LIVE Pilot LED_HV — Board 3B / 3A', 2);

  // [1] Q_K2 (BD139) + MY4N-J Coil + D_FLY2 (x=144..720)
  s.comment(64, 128, '[1] Q_K2 (BD139) + MY4N-J 12V Coil + D_FLY2 (1N4007)', 1.5);

  s.sym('res', 272, 432, 'R90', 'R_P3', '1k');
  s.wire(112, 448, 176, 448);
  s.flag(112, 448, 'ISO_EN_K2');
  s.wire(256, 448, 448, 448);
  s.flag(352, 448, 'QK2_BASE');

  // R_P4 pull-down at x=352
  s.wire(352, 448, 352, 496);
  s.sym('res', 336, 480, 'R0', 'R_P4', '10k');
  s.gnd(352, 576);

  // Q_K2 (npn R0 at 448,400): C=(512,400), B=(448,448), E=(512,496)
  s.sym('npn', 448, 400, 'R0', 'Q_K2', 'QBD139');
  s.gnd(512, 496);
  s.flag(512, 400, 'K2_COIL_LOW');

  // L_K2_COIL + R_K2_COIL above collector (x=512)
  s.wire(512, 384, 512, 400);
  s.sym('ind', 496, 288, 'R0', 'L_K2_COIL', '150m');
  s.wire(512, 272, 512, 304);
  s.sym('res', 496, 176, 'R0', 'R_K2_COIL', '160');
  s.wire(512, 176, 512, 192);
  s.flag(512, 176, '+12V_ESTOP');

  // D_FLY2 (1N4007 cathode up at x=704)
  s.wire(512, 400, 704, 400);
  s.wire(704, 400, 704, 336);
  s.sym('diode', 720, 336, 'R180', 'D_FLY2', 'D1N4007_MOD');
  s.wire(704, 272, 704, 176);
  s.wire(704, 176, 512, 176);

  // [2] LED_HV Pilot @ 48V and 56V (Right side, x=1056..1600)
  s.comment(1024, 128, '[2] 48V LIVE Pilot (LED_HV + 15k 0.5W) @ 48V & 56V', 1.5);
  s.sym('voltage', 1072, 224, 'R0', 'V_BUS48', '48.0');
  s.gnd(1072, 320);
  s.wire(1072, 240, 1216, 240);
  s.sym('res', 1200, 224, 'R0', 'R_HV48', '15k');
  s.wire(1216, 320, 1216, 368);
  s.sym('diode', 1200, 368, 'R0', 'D_HV48', 'LED_RED');
  s.gnd(1216, 432);

  s.sym('voltage', 1424, 224, 'R0', 'V_BUS56', '56.0');
  s.gnd(1424, 320);
  s.wire(1424, 240, 1568, 240);
  s.sym('res', 1552, 224, 'R0', 'R_HV56', '15k');
  s.wire(1568, 320, 1568, 368);
  s.sym('diode', 1552, 368, 'R0', 'D_HV56', 'LED_RED');
  s.gnd(1568, 432);

  // [3] 12V Supply & Opto Pulse (own dedicated row below circuit — zero overlap!)
  s.comment(64, 656, '[3] 12V Rail & Opto Drive Pulse', 1.5);
  s.sym('voltage', 144, 736, 'R0', 'V_12V', '12.0');
  s.wire(144, 720, 144, 752);
  s.flag(144, 720, '+12V_ESTOP');
  s.gnd(144, 832);

  s.sym('voltage', 480, 736, 'R0', 'V_EN_K2', 'PULSE(0 11.5 1m 10u 10u 10m 25m)');
  s.wire(480, 720, 480, 752);
  s.flag(480, 720, 'ISO_EN_K2');
  s.gnd(480, 832);

  // BOTTOM BAND (SINGLE COLUMN!)
  s.comment(64, 928, '=== SIMULATION & MEASUREMENTS ===', 1.5);
  const sim = [
    '.tran 0 20m 0 10u',
    '.meas TRAN I_K2_COIL_MA FIND (I(R_K2_COIL)*1000) AT=8m',
    '.meas TRAN V_K2_FLY_PEAK MAX V(K2_COIL_LOW)',
    '.meas TRAN P_QK2_ON_MW FIND (V(K2_COIL_LOW)*I(R_K2_COIL)*1000) AT=8m',
    '.meas TRAN I_HV48_MA FIND (I(R_HV48)*1000) AT=8m',
    '.meas TRAN P_RHV48_W FIND (I(R_HV48)*I(R_HV48)*15000) AT=8m',
    '.meas TRAN P_RHV56_W FIND (I(R_HV56)*I(R_HV56)*15000) AT=8m',
  ].join('\n');
  s.directive(64, 976, sim, 1.2);

  s.comment(64, 1264, '=== DEVICE MODELS ===', 1.5);
  const mod = [
    '.model QBD139 NPN(Is=1e-13 Bf=120 Vaf=80 Ikf=1.5 Cje=80p Cjc=30p Rb=2)',
    '.model D1N4007_MOD D(Is=7e-9 Rs=0.04 N=1.8 Bv=1000 Tt=2u)',
    '.model LED_RED D(Is=1e-18 N=2.0 Rs=10)',
  ].join('\n');
  s.directive(64, 1312, mod, 1.2);
  return s.toString();
}

const outputs = [
  [path.join(__dirname, 'SIM01_Brake_Chopper.asc'), buildSim01(false)],
  [path.join(__dirname, 'SIM02_Precharge_Bleed.asc'), buildSim02()],
  [path.join(__dirname, 'SIM03_Velostat_LPF.asc'), buildSim03()],
  [path.join(__dirname, 'SIM04_6N137_CAN_Edge.asc'), buildSim04()],
  [path.join(__dirname, 'SIM05_Relay_Flyback_LEDHV.asc'), buildSim05()],
  [path.join(MC_DIR, 'MC01_Brake_Chopper_Tolerance.asc'), buildSim01(true)],
];

for (const [p, content] of outputs) {
  fs.writeFileSync(p, content, 'utf8');
  console.log(`WROTE ${path.relative(process.cwd(), p)}`);
}
