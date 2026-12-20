#!/usr/bin/env tclsh
# Supply decimal integers in the order below.
set fields {width height span step scanned}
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
if {$step == 0 || $width < $span || $height < $span} {exit 2}
set result [expr {((((($width - $span)/$step) + 1) * ((($height - $span)/$step) + 1)) - $scanned)}]
puts "Result (windows) = $result"
