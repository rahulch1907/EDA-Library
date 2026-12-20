; Original SKILL study example. Unexecuted in Cadence.
; Evaluate only on a NEW scratch target with OD/drawing and PO/drawing.
; Calling the procedure adds shapes to cv. It does not clear or save a view.
; Input dimensions are integer nm. Layout user units must be micrometers.
; Validate nf, wNm, lNm and gapNm first as described in WORKBOOK.md.

procedure(rl180GateRow(cv nf wNm lNm gapNm)
  let((pitchNm endNm lastGate x0 x1 y0 y1 w end stripTop stripBase)
    pitchNm = gapNm + lNm
    endNm = gapNm + nf * pitchNm
    lastGate = nf - 1
    w = wNm / 1000.0
    end = endNm / 1000.0
    y0 = -0.200
    y1 = (wNm + 860) / 1000.0
    dbCreateRect(cv list("OD" "drawing") list(0:0 list(end w)))
    for(i 0 lastGate
      x0 = (gapNm + i * pitchNm) / 1000.0
      x1 = (gapNm + i * pitchNm + lNm) / 1000.0
      dbCreateRect(cv list("PO" "drawing") list(list(x0 y0) list(x1 y1)))
    )
    x0 = (gapNm - 120) / 1000.0
    x1 = (endNm - gapNm + 120) / 1000.0
    stripBase = (wNm + 620) / 1000.0
    stripTop = y1
    dbCreateRect(cv list("PO" "drawing") list(list(x0 stripBase) list(x1 stripTop)))
  )
)
