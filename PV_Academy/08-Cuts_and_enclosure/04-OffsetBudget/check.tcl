#!/usr/bin/env tclsh
# Supply decimal integers in the order below.
set fields {nom_left nom_right shift_right minimum}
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
set result [expr {max(0, ($minimum - min(($nom_left + $shift_right), ($nom_right - $shift_right))))}]
puts "Result (nm) = $result"
