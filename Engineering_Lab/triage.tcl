#!/usr/bin/env tclsh
# tclsh triage.tcl candidate.csv > changes.csv
set mode {ALL}
set prefix {}
if {$argc != 1} {error "Supply one CSV path."}
set f [open [file normalize [lindex $argv 0]] r]
fconfigure $f -encoding utf-8
if {[string trimleft [gets $f] "\ufeff"] ne "id,expected,observed"} {error "Invalid header."}
set changes [list id,classification]
set i 1
while {[gets $f row] >= 0} {
    incr i
    if {$i > 5001 || ![regexp {^([A-Za-z0-9_][A-Za-z0-9_.-]{0,62}),([01]),([01])$} $row -> key expected actual]} {
        error "Invalid row $i"
    }
    if {[info exists seen($key)]} {error "Duplicate ID on row $i"}
    set seen($key) 1
    if {$actual ne $expected && ($prefix eq "" || [string first $prefix $key] == 0)} {
        set state [expr {$actual eq "1" ? "EXTRA" : "MISSING"}]
        if {$mode eq "ALL" || $mode eq $state} {lappend changes "$key,$state"}
    }
}
close $f
if {$i < 2} {error "No data."}
puts [join $changes "\n"]
