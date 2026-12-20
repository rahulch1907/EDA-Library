#!/usr/bin/env tclsh
# Supply decimal integers in the order below.
set fields {box_w box_h hole_w hole_h min_area}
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
set result [expr {max(0, (($min_area - ($box_w * $box_h)) + ($hole_w * $hole_h)))}]
puts "Result (nm²) = $result"
