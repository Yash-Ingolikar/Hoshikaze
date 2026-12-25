console.log(await p.evaluate(()=>{const o=[];for(let z=-560;z<=-300;z+=20){let r=z+': ';for(let x=-120;x<=80;x+=20)r+=(g.phys.ground(x,z,900)|0)+' ';o.push(r)}return o.join('\n')}))
