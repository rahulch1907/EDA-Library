"""Create intentionally unarmed local tool profiles. Substitute approved local inputs."""
from pathlib import Path
import json
def profile(tool,mode):
    lvs=mode=='LVS'
    if tool=='Calibre':
        argv=['calibre']+(['-spice','layout_extracted.spi'] if lvs else [])+['-'+mode.lower(),'-hier','{deck}']
        ext='.svrf'
    elif tool=='Pegasus':
        argv=['pegasus','-'+mode.lower(),'-run_dir','.','-ui_data','-top_cell','{top}']+(['-source_top_cell','{source_top}','-source_cdl','{source}'] if lvs else [])+['-gds','{layout}','{deck}']
        ext='.pvl'
    else:
        argv=['icv','-i','{layout}','-f','GDSII','-c','{top}']+(['-s','{source}','-sf','SPICE'] if lvs else [])+['{deck}']
        ext='.rs'
    p=dict(tool=tool,argv=argv,slots=1,timeout=1800,release='REPLACE',report='summary.rpt',patterns={k:'REPLACE_'+k for k in ['complete','clean','dirty','fatal']})
    files=dict(deck='inputs/'+mode.lower()+ext,layout='inputs/amp.gds')
    if lvs:files['source']='inputs/amp.'+('cdl' if tool=='Pegasus' else 'sp')
    key=tool+'_'+mode
    c=dict(id=key+'_AMP',mode=mode,profile=key,expect='CLEAN',files=files,top='AMP',source_top='AMP')
    return dict(schema='pvflow/1',profiles={key:p},cases=[c])
if __name__=='__main__':
    for tool in ('Calibre','Pegasus','ICV'):
        for mode in ('DRC','LVS'):
            out=Path(__file__).parent/(tool+'_'+mode+'.json')
            out.write_text(json.dumps(profile(tool,mode),indent=2)+'\n')
