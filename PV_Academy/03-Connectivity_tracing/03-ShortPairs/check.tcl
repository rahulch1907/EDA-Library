#!/usr/bin/env tclsh
# Supply decimal integers in the order below.
set fields {groups2 groups3 groups4}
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
set result [expr {(($groups2 + (3 * $groups3)) + (6 * $groups4))}]
puts "Result (pairs) = $result"
