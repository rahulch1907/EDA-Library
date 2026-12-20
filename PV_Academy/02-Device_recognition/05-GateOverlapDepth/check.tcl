#!/usr/bin/env tclsh
# Supply decimal integers in the order below.
set fields {active_low active_high gate_low gate_high required}
if {[llength $argv] != [llength $fields]} {
    puts stderr "usage: tclsh check.tcl $fields"
    exit 2
}
foreach field $fields value $argv {
    if {![regexp {^(0|[1-9][0-9]{0,4})$} $value]} {
        puts stderr "Expected $field between 0 and 99999"
        exit 2
    }
    set $field $value
}
set result [expr {max(0, ($required - min(($active_low - $gate_low), ($gate_high - $active_high))))}]
puts "Result (nm) = $result"
