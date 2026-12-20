#!/usr/bin/env tclsh
# Supply decimal integers in the order below.
set fields {lo_a hi_a lo_b hi_b cut margin}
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
set result [expr {max(0, (($cut + (2 * $margin)) - max(0, (min($hi_a, $hi_b) - max($lo_a, $lo_b)))))}]
puts "Result (nm) = $result"
