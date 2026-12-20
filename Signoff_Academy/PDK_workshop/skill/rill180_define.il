; Optional study example. Unexecuted in Cadence.
; This definition writes a PCell in the named scratch library.
; Confirm the name is unused and the helper rl180GateRow is loaded first.
; The geometry subset includes OD, the PO gates and the PO strap only.

pcDefinePCell(
  list(ddGetObj("Rill180Scratch") "gate_study" "layout")
  (
    (nf "int" 4)
    (wNm "int" 1200)
    (lNm "int" 180)
    (gapNm "int" 740)
  )
  rl180GateRow(pcCellView nf wNm lNm gapNm)
)
