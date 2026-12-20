# Public references and scope

Rill 180 is an original fictional course process. The workshop uses its process manual and browser fixture conventions for the stream assignments, shapes and revision limits. The following public technical sources explain the methods. Their process values are independent of Rill.

## Database and layout

- [Si2 OpenAccess overview](https://si2.org/wp-content/uploads/2024/07/openaccess_OAOverview.pdf#page=3) describes the common database and programming interface.
- [Cadence Community on technology-library attachments](https://community.cadence.com/cadence_technology_forums/f/custom-ic-design/30029/knowing-associated-tech-file-location/1336618) covers technology resolution.
- [KLayout layer-properties format](https://www.klayout.de/lyp_format.html) describes the XML display file.
- [GDSII stream record reference hosted by KLayout](https://www.klayout.de/forum/uploads/editor/v2/k4lfi69nrv9k.pdf#page=2) describes the record and units convention.
- [KLayout MOS extraction](https://www.klayout.de/doc/manual/lvs_device_extractors.html) explains the derived gate and diffusion regions.

## SKILL and PCells

- [Cadence Community on defaults and pcDefinePCell](https://community.cadence.com/cadence_technology_forums/f/custom-ic-skill/65754/skill-lint-unrecognized-global-variable-error-when-referencing-cdf-default-values-in-pcdefinepcell/1407797)
- [Cadence Community on creating rectangles in a loop](https://community.cadence.com/cadence_technology_forums/f/custom-ic-skill/37170/how-to-cut-an-array-of-rectangles-in-a-big-rectangle)
- [Cadence Community on CDF limits](https://community.cadence.com/cadence_technology_forums/f/custom-ic-skill/27374/change-parameters-in-pcdefinepcell-code-body)
- [Cadence Community on scripted changes and callbacks](https://community.cadence.com/cadence_technology_forums/f/custom-ic-skill/20861/change-model-name-parameters/1305438)
- [Cadence Community on loading helpers at library access](https://community.cadence.com/cadence_technology_forums/f/custom-ic-skill/37668/schematic-cdf-skill-code-location-in-pdk)
- [Cadence Community on nets, pins and terminals](https://community.cadence.com/cadence_technology_forums/f/custom-ic-skill/25729/how-to-add-net-vdd-and-net-vss-by-using-skill/1321907)

## Electrical views

- [IHP MOSFET library interface](https://ihp-open-pdk-docs.readthedocs.io/en/latest/contents/device_libraries/mosfets.html) gives a real example with a total-width convention. Rill’s width is per finger.
- [ngspice MOS model discussion](https://ngspice.sourceforge.io/docs/ngspice-41-manual.pdf#page=164) explains the meaning of Level 1 model parameters. The sample card values were chosen solely for this workshop.
