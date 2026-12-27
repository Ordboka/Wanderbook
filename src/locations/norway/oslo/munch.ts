// The sky as Munch painted it: The Scream, which can turn into The Sun.
import * as T from 'three'
import { NOISE, show } from '@/engine/lights'

/**
 * Fills the sky with brush strokes. `power` paints it, `storm` makes it scream, `sun` lets the morning in, and `fade` takes it all away.
 * The sun comes up behind the middle of the island, or at a place in the world: `sun`.
 */
export function canvas(root: T.Object3D, sun?: T.Vector3) {
  const at = new T.Vector3()
  const uniforms = { time: { value: 0 }, power: { value: 0 }, storm: { value: 0 }, sun: { value: 0 }, aspect: { value: 1.6 }, glow: { value: 0 }, fade: { value: 1 }, heart: { value: new T.Vector2(0, 0.08) } }
  const paint = show(root, new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms, vertexShader: 'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,.9999,1.);}',
    fragmentShader: `${NOISE}
      varying vec2 v;uniform float time,power,storm,sun,aspect,glow,fade;uniform vec2 heart;
      float soft(vec2 p){return cloud(p)*.6+cloud(p*2.1+5.)*.28+cloud(p*4.3+9.)*.12;}
      vec3 evening(float k){
        vec3 c=mix(vec3(.93,.62,.2),vec3(.95,.38,.12),smoothstep(.0,.16,k));
        c=mix(c,vec3(.8,.14,.08),smoothstep(.12,.32,k));c=mix(c,vec3(.98,.7,.26),smoothstep(.36,.43,k)*(1.-smoothstep(.47,.56,k)));
        c=mix(c,vec3(.72,.1,.09),smoothstep(.52,.64,k));c=mix(c,vec3(.95,.47,.15),smoothstep(.68,.76,k)*(1.-smoothstep(.8,.88,k)));
        c=mix(c,vec3(.36,.12,.2),smoothstep(.88,1.1,k));return c;
      }
      void main(){
        vec2 p=vec2(v.x*max(aspect,.75),v.y+.12);
        // The sky lies in long waves, and every brush stroke follows them.
        float w=.1*sin(p.x*2.1+time*.55)+.05*sin(p.x*4.7-time*.8+p.y*3.)+(.16+.2*storm)*(soft(p*vec2(1.1,1.7)+time*vec2(.09,.05))-.5);
        w+=storm*.075*sin(p.x*9.-time*5.+p.y*8.);
        float k=p.y*.95+w,lane=k*30.,row=floor(lane);
        float hair=cloud(vec2(p.x*7.+hash(row)*40.+time*.12,lane*3.2)),edge=abs(fract(lane)-.5);
        vec3 c=evening(k+.05*(hash(row+3.)-.5));
        c*=.78+.42*hair-.22*smoothstep(.34,.5,edge);
        // On one side the dark blue of the fjord climbs up into it.
        float deep=smoothstep(.12,-.32,k-.16*sin(p.x*1.4+.9)-.1*p.x);
        c=mix(c,mix(vec3(.09,.16,.33),vec3(.2,.38,.45),hair),deep*.9);
        // And then the sun: rings around it, and rays right through everything.
        vec2 s=vec2((v.x-heart.x)*aspect,v.y-heart.y);float r=length(s),a=atan(s.x,s.y);
        float ray=cloud(vec2(a*9.,1.))*.5+cloud(vec2(a*23.+4.,r*1.3-time*.12))*.5,ring=.5+.5*sin(r*34.-time*1.4+2.*hair),stroke=cloud(vec2(a*46.,r*7.-time*.35));
        vec3 day=mix(vec3(1.,.93,.55),vec3(1.,.72,.22),smoothstep(.1,.5,r));
        day=mix(day,vec3(.55,.8,.74),smoothstep(.3,.95,r+.5*(ray-.5)));day=mix(day,vec3(.2,.46,.75),smoothstep(.75,1.5,r+.6*(ray-.5)));
        day=mix(day,vec3(1.,.96,.76),smoothstep(.5,.74,ray)*(1.-smoothstep(.6,1.7,r)));day=mix(day,vec3(.93,.4,.2),smoothstep(.66,.8,1.-ray)*.45*(1.-smoothstep(.3,1.3,r)));
        day*=.82+.34*stroke+.07*ring;day=mix(day,vec3(1.,.99,.88),smoothstep(.135,.105,r+.012*(stroke-.5)));day+=vec3(.6,.45,.2)*exp(-r*5.)*(.4+glow);
        float front=smoothstep(0.,.35,sun*2.5-r+.35*(ray-.5)-.02);
        c=mix(c,day,front*step(.001,sun));
        c=pow(max(c,0.),vec3(1.02))*(1.-.12*length(v));
        // It dries from the middle outwards: strokes appear one by one.
        float on=smoothstep(0.,.3,power*1.6-.5*hash(row*1.7)-.5*cloud(p*vec2(1.6,9.)));
        gl_FragColor=vec4(c,fade*on*smoothstep(-.75,-.2,v.y));
      }`,
  })), 0.5)
  paint.onBeforeRender = (_r, _s, camera) => {
    uniforms.aspect.value = (camera as T.PerspectiveCamera).aspect
    if (sun) uniforms.heart.value.copy(at.copy(sun).project(camera) as unknown as T.Vector2)
  }
  return uniforms
}
