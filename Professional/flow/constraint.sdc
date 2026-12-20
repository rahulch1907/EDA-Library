create_clock -name core -period 2.0 [get_ports clk]
set_input_delay 0.25 -clock core [get_ports {a[*] b[*] op[*]}]
set_output_delay 0.25 -clock core [get_ports {y[*]}]
set_clock_uncertainty 0.08 [get_clocks core]
