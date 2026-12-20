#!/usr/bin/env tclsh
# Supply decimal integers in the order below.
set fields {window excluded metal floor_pct}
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
if {$excluded > $window} {exit 2}
set result [expr {max(0, ((((($window - $excluded) * $floor_pct) + 99)/100) - $metal))}]
puts "Result (µm²) = $result"
