# Tcl 8.6. Compare exit codes and verdicts for every original and repaired pair.
set base [file dirname [file normalize [info script]]]
proc exercise {folder input expected} {
    global base
    set dir [file join $base $folder]
    set failed [catch {exec node [file join $base match.cjs] [file join $dir reference.sp] [file join $dir $input] [file join $dir policy.json] --status 2>@1} text opts]
    set code 0
    if {$failed} {
        set detail [dict get $opts -errorcode]
        if {[lindex $detail 0] ne "CHILDSTATUS"} {error $text}
        set code [lindex $detail 2]
    }
    set verdict [lindex [split $text "\n"] 0]
    set ok [expr {$verdict eq $expected && $code == ($expected eq "Match" ? 0 : 1)}]
    puts [join [list $folder $input $expected $verdict $ok] "\t"]
    return $ok
}
set f [open [file join $base cases.tsv] r]
gets $f
set failed 0
puts "case\tinput\texpected\tobserved\tpass"
while {[gets $f line] >= 0} {
    if {$line eq ""} continue
    lassign [split $line "\t"] folder expected
    if {![regexp {^[0-9][0-9]-[a-z]+$} $folder]} {error "Check cases.tsv"}
    if {![exercise $folder extracted.sp $expected]} {incr failed}
    if {$expected eq "Mismatch" && ![exercise $folder corrected.sp Match]} {incr failed}
}
close $f
if {$failed} {puts stderr "$failed checks failed"; exit 1}

