#!/usr/bin/env tclsh
# Supply decimal integers in the order below.
set fields {segments segment_mohm vias via_mohm budget}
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
set result [expr {max(0, ((($segments * $segment_mohm) + ($vias * $via_mohm)) - $budget))}]
puts "Result (mΩ) = $result"
