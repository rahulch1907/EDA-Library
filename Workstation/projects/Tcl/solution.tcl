set count 0
while {[gets stdin line] >= 0} {
    if {[lindex $line end] eq "FAIL"} {incr count}
}
puts $count
