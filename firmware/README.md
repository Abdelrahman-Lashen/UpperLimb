# Firmware

This directory will hold the ESP32-S3 firmware covering:

- 8-state safety FSM (`S0–S7`)
- Precharge sequencing (`K2` → `K1` → `K2` off)
- `1 Mbps` CAN communication with `2× RobStride RS03` actuators
- Hollow-arm `TCA9548A` + `3× AS5600` encoder readout
- Velostat grip sensing (`ADS1115`) & therapist foot pedal debounce
