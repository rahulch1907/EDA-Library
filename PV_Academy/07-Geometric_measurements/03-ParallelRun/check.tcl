#!/usr/bin/env tclsh
# Supply decimal integers in the order below.
set fields {start_a end_a start_b end_b threshold gap tight wide}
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
set result [expr {max(0, ((((min($end_a, $end_b) - max($start_a, $start_b)) >= $threshold) ? $wide : $tight) - $gap))}]
puts "Result (nm) = $result"
