%% Upper-Limb Rehabilitation Robot (Rev 2.3) — Electrical Parameters (Behavioral ICD)
% Hand-off script for the Control / MATLAB / Simulink Modeling Team.
% Companion PDF: testing/Electrical_to_Control_ICD_v2.3.pdf
% Source of truth: schematics/Schematic_Plan_v2.3.md + verified LTspice SIM01-05 & MC01
%
% Usage:
%   Run this script before opening/running your Simulink model, OR add
%   `run('rehab_elec_params.m');` to Model Properties -> Callbacks -> PreLoadFcn.

% --- 1. 48 V DC Bus & Energy Tank (Board 3A) ---
elec.V_dc_nom      = 48.0;     % [V]   PSU1 nominal 48 V SMPS (cannot sink regen)
elec.V_f_dblk      = 0.70;     % [V]   MBRF30100CT blocking diode drop
elec.C_bus         = 4.4e-3;   % [F]   2x 2200 uF / 100 V 105 C bulk caps
elec.R_bleed       = 10e3;     % [Ohm] R_BLEED (10 kOhm / 2 W)
elec.R_led_hv      = 15e3;     % [Ohm] LED_HV indicator resistor (15 kOhm / 0.5 W)
elec.R_bus_eq      = 1 / (1/elec.R_bleed + 1/elec.R_led_hv); % ~6.0 kOhm
elec.R_precharge   = 47.0;     % [Ohm] R_PRE (47 Ohm / 10 W), startup state S3 only (1.1 s)

% --- 2. Hardware Brake Chopper (Fixed E12 divider + TL431 + LM393P, no trimmer) ---
% Verified via LTspice 26.1.1 SIM01 & 100-run Monte Carlo MC01 (100/100 PASS):
%   MC01 V_CHOP_ON  : 53.39 - 55.52 V (mean 54.37 V, >= 4.48 V below 60 V RS03 OV)
%   MC01 V_CHOP_OFF : 51.04 - 53.14 V (mean 51.95 V, >= 3.04 V above 48 V SMPS)
elec.V_chop_on     = 54.5;     % [V]   Nominal ON  (SIM01: 54.45 V)
elec.V_chop_off    = 52.1;     % [V]   Nominal OFF (SIM01: 52.03 V)
elec.V_chop_on_wc  = 56.1;     % [V]   Conservative +3% worst-case high corner
elec.V_chop_off_wc = 50.5;     % [V]   Conservative -3% worst-case low corner
elec.V_bus_ov_trip = 60.0;     % [V]   RS03 internal overvoltage fault limit (HARD LIMIT)
elec.R_dump        = 15.0;     % [Ohm] R_DUMP (100 W aluminum-housed resistor)
elec.P_dump_cont   = 100.0;    % [W]   Continuous thermal rating (130 C NC cutout)

% --- 3. Fuse Envelope (ETI 10x38 gG HRC — Purchased) ---
elec.I_fuse_main   = 16.0;     % [A]   F1 main DC bus fuse
elec.I_fuse_motor  = 10.0;     % [A]   F2 / F3 per-motor fuse

% --- 4. Control-Loop Timing, Filtering & Sensors ---
elec.f_loop_hz     = 500;      % [Hz]  ESP32-S3 inner torque/control loop
elec.T_s           = 1 / elec.f_loop_hz;  % [s] 0.002 s (use in Zero-Order Hold)
elec.f_host_hz     = 100;      % [Hz]  Laptop USB-C CRC16 heartbeat
elec.t_delay_nom   = 0.002;    % [s]   Nominal CAN + loop transport delay
elec.t_delay_wc    = 0.006;    % [s]   Worst-case latency corner
elec.t_watchdog    = 0.100;    % [s]   USB/CAN timeout -> S7 (0 Nm, open K1)
elec.fc_grip_hz    = 15.9;     % [Hz]  R4=10k + C6=1uF anti-aliasing LPF (SIM03: 15.96 Hz)
elec.tau_grip_s    = 1 / (2*pi*elec.fc_grip_hz); % [s] ~0.010 s -> 1/(tau*s + 1)
elec.f_ads_hz      = 250;      % [Hz]  ADS1115 sample rate (125 Hz Nyquist)
elec.enc_res_deg   = 360/4096; % [deg] AS5600 12-bit (~0.088 deg/LSB)

fprintf('[rehab_elec_params] Loaded Rev 2.3 electrical parameters into struct `elec`.\n');
