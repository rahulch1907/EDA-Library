#!/usr/bin/env bash
# bash triage.sh candidate.csv > changes.csv
set -eu
if [[ $# != 1 ]]; then echo 'Supply one CSV path.' >&2; exit 2; fi
LC_ALL=C awk -F, -v mode='ALL' -v prefix='' '
function fail(msg) {print msg " at line " NR > "/dev/stderr"; bad=1; exit 2}
{sub(/\r$/, "")}
NR==1 {sub(/^\357\273\277/, ""); if ($0!="id,expected,observed") fail("Invalid header"); next}
{
    if (NR>5001 || NF!=3 || length($1)>63 || $1 !~ /^[A-Za-z0-9_][A-Za-z0-9_.-]*$/ || $2 !~ /^[01]$/ || $3 !~ /^[01]$/) fail("Invalid row")
    if (seen["key:" $1]++) fail("Duplicate ID")
    if ($2 != $3 && (prefix=="" || index($1,prefix)==1)) {
        state=($3=="1" ? "EXTRA" : "MISSING")
        if (mode=="ALL" || mode==state) changes[++n]=$1 "," state
    }
}
END {
    if (bad) exit 2
    if (NR<2) fail("No data")
    print "id,classification"
    for(i=1;i<=n;i++) print changes[i]
}' < "$1"
