// The sky as Munch painted it: The Scream, which can turn into The Sun.
import * as T from 'three'
import { NOISE, show } from '@/engine/lights'

/** Lines with two round ends, and paint on top of paint. */
const PEN = `
      float rod(vec2 p,vec2 a,vec2 b,float ra,float rb){vec2 d=b-a;float h=clamp(dot(p-a,d)/dot(d,d),0.,1.);return length(p-a-d*h)-mix(ra,rb,h);}
      void lay(inout vec4 to,vec3 c,float d){float w=clamp(fwidth(d),.0015,.007),e=smoothstep(w,-w,d);to=vec4(mix(to.rgb,c,e),max(to.a,e));}`

/**
 * Fills the sky with brush strokes. `power` paints it, `storm` makes it scream, `sun` lets the morning in, and `fade` takes it all away.
 * `figure` paints the bridge from the picture, and `mouth` is where the scream comes from, on the screen.
 * The sun comes up at a place in the world: the argument `sun`.
 */
export function canvas(root: T.Object3D, sun: T.Vector3) {
  const at = new T.Vector3()
  const uniforms = { time: { value: 0 }, power: { value: 0 }, storm: { value: 0 }, sun: { value: 0 }, aspect: { value: 1.6 }, glow: { value: 0 }, fade: { value: 1 }, heart: { value: new T.Vector2(0, 0.08) }, figure: { value: 0 }, mouth: { value: new T.Vector2() } }
  const paint = show(root, new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms, vertexShader: 'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,.9999,1.);}',
    fragmentShader: `${NOISE}
      varying vec2 v;uniform float time,power,storm,sun,aspect,glow,fade,figure;uniform vec2 heart,mouth;
      float soft(vec2 p){return cloud(p)*.6+cloud(p*2.1+5.)*.28+cloud(p*4.3+9.)*.12;}
      vec3 evening(float k){
        vec3 c=mix(vec3(.93,.62,.2),vec3(.95,.38,.12),smoothstep(.0,.16,k));
        c=mix(c,vec3(.8,.14,.08),smoothstep(.12,.32,k));c=mix(c,vec3(.98,.7,.26),smoothstep(.36,.43,k)*(1.-smoothstep(.47,.56,k)));
        c=mix(c,vec3(.72,.1,.09),smoothstep(.52,.64,k));c=mix(c,vec3(.95,.47,.15),smoothstep(.68,.76,k)*(1.-smoothstep(.8,.88,k)));
        c=mix(c,vec3(.36,.12,.2),smoothstep(.88,1.1,k));return c;
      }
${PEN}
      // Two people who walk on, and have not heard a thing.
      float friend(vec2 p){p.x+=.008*sin(p.y*30.);float d=rod(p,vec2(0.,.0),vec2(0.,.19),.036,.026);d=min(d,length(p-vec2(0.,.236))-.028);d=min(d,rod(p,vec2(-.032,.262),vec2(.032,.262),.005,.005));return min(d,rod(p,vec2(0.,.27),vec2(0.,.29),.018,.016));}
      vec4 bridge(vec2 q){
        vec4 o=vec4(0.);float far=-aspect-.35;vec2 b=vec2(q.x-far,q.y-.17);float a=b.y/b.x,hair=cloud(vec2(a*90.,b.x*3.));
        lay(o,mix(vec3(.3,.13,.09),vec3(.72,.4,.2),hair)*(.75+.25*step(.12,fract(a*22.))),(a+.3)*b.x);
        for(int i=0;i<3;i++){float m=-.115-.075*float(i);lay(o,mix(vec3(.24,.1,.1),vec3(.6,.27,.14),hair),abs(b.y-m*b.x)-.004-.0085*b.x);}
        float x=-min(aspect*.74,1.12),s=min(1.15,.5+aspect*.5);
        lay(o,mix(vec3(.05,.06,.14),vec3(.14,.16,.3),hair),min(friend((q-vec2(x,-.13))/s),friend((q-vec2(x+.12*s,-.15))/s))*s);
        return o;
      }
      void main(){
        vec2 p=vec2(v.x*max(aspect,.75),v.y+.12);
        // The sky lies in long waves, and every brush stroke follows them.
        float w=.1*sin(p.x*2.1+time*.55)+.05*sin(p.x*4.7-time*.8+p.y*3.)+(.16+.2*storm)*(soft(p*vec2(1.1,1.7)+time*vec2(.09,.05))-.5);
        w+=storm*.075*sin(p.x*9.-time*5.+p.y*8.);
        // With somebody there to scream, the sky moves in rings away from the mouth.
        vec2 q=vec2((v.x-heart.x)*aspect,v.y-heart.y)/min(1.,.45+aspect*.75);float cry=length((v-mouth)*vec2(aspect,1.));w+=figure*(.035+.075*storm)*sin(cry*17.-time*7.)*exp(-cry*.9);
        float k=p.y*.95+w,lane=k*30.,row=floor(lane);
        float hair=cloud(vec2(p.x*7.+hash(row)*40.+time*.12,lane*3.2)),edge=abs(fract(lane)-.5);
        vec3 c=evening(k+.05*(hash(row+3.)-.5));
        c*=.78+.42*hair-.22*smoothstep(.34,.5,edge);
        // On one side the dark blue of the fjord climbs up into it.
        float deep=smoothstep(.12,-.32,k-.16*sin(p.x*1.4+.9)-.1*p.x);
        c=mix(c,mix(vec3(.09,.16,.33),vec3(.2,.38,.45),hair),deep*.9);
        if(figure>0.){vec4 o=q.y<.2?bridge(q):vec4(0.);c=mix(c,o.rgb,o.a*smoothstep(0.,.25,figure*1.5-.35*cloud(q*vec2(3.,30.))-.25*(q.x/aspect+1.)));}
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
    uniforms.heart.value.copy(at.copy(sun).project(camera) as unknown as T.Vector2)
  }
  return uniforms
}

/**
 * The one who screams, with the face in the place of a letter: from `foot` to `top`, in the world. `eye` is what they look at.
 * `figure` paints them, `hands` go to the cheeks, `gape` opens the mouth. `gone` takes the coat away, `ring` makes the head round, and `smile` is for afterwards.
 */
export function screamer(root: T.Object3D, sky: ReturnType<typeof canvas>, foot: T.Vector3, top: T.Vector3, eye: T.Vector3) {
  const uniforms = { time: sky.time, storm: sky.storm, fade: sky.fade, aspect: sky.aspect, figure: { value: 0 }, hands: { value: 0 }, gape: { value: 0 }, smile: { value: 0 }, gone: { value: 0 }, ring: { value: 0 }, day: { value: 0 }, stare: { value: 0 }, look: { value: new T.Vector2() }, face: { value: new T.Vector3() } }
  const a = new T.Vector3(), b = new T.Vector3(), shape = new T.PlaneGeometry(0.84, 1.45).translate(0, -0.04, 0)
  const [body] = [0, 1].map((only) => show(root, new T.Mesh(shape, new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { ...uniforms, only: { value: only } },
    vertexShader: 'varying vec2 v;uniform vec3 face;uniform float aspect;void main(){v=position.xy;gl_Position=vec4(face.xy+(v-vec2(0.,.42))*face.z/vec2(aspect,1.),.9998,1.);}',
    fragmentShader: `${NOISE}
      varying vec2 v;uniform float time,storm,fade,figure,hands,gape,smile,gone,ring,day,only;uniform vec2 look;
${PEN}
      void main(){
        vec2 q=v;vec4 o=vec4(0.);q.x+=.022*sin(q.y*7.-time*1.3)*smoothstep(.35,-.2,q.y)+storm*.004*sin(time*60.);
        float hair=cloud(vec2(q.x*46.+3.*sin(q.y*9.),q.y*6.)),m=abs(q.x),side=q.x<0.?-1.:1.;
        vec3 coat=mix(vec3(.04,.05,.13),vec3(.17,.2,.36),hair*hair*1.3),line=vec3(.13,.06,.08);
        float body=m-(.064+.13*smoothstep(.2,-.1,q.y)+.05*smoothstep(-.1,-.6,q.y));body=max(body,q.y-.2);lay(o,coat,body);
        // The light eats the coat from the side of the sun.
        float left=1.-smoothstep(0.,.2,gone*1.45-(q.x+.36)-.3*cloud(q*vec2(30.,9.)));o.a*=left;
        // The head is an egg on its tip: wide above, narrow where the hands are.
        vec2 h=q-vec2(0.,.31);float head=min(rod(h,vec2(0.),vec2(0.,.165),.078,.142),length((h-vec2(0.,-.02))*vec2(1.,.8))-.07);
        // As a letter it is as round as an O.
        head=mix(head,(length((q-vec2(0.,.42))/vec2(.165,.217))-1.)*.18,ring);float turn=cloud(vec2(head*70.,atan(h.x,h.y-.1)*2.5));
        vec3 skin=mix(vec3(.66,.52,.3),vec3(.97,.87,.6),turn*.75+.3-1.1*max(0.,h.x)-.5*smoothstep(-.05,.0,head));
        lay(o,line,head-.009);lay(o,skin,head);
        // Eyes, nose, mouth.
        vec2 e=vec2(m-.06,q.y-.475);float wide=mix(1.,1.22,gape),eye=length(e*vec2(1.,mix(1.,1.05,gape)))-.034*wide;
        lay(o,mix(skin,vec3(.42,.3,.2),.6),eye-.011);lay(o,vec3(1.,.96,.8),eye);lay(o,line,length(vec2(q.x-side*.06,e.y)-look)-.0125);
        lay(o,line,length(vec2(m-.012,q.y-.395))-.0055);
        float open=max(gape,.12)*(1.-smile);vec2 u=vec2(q.x,q.y-.322);float mouth=(length(u/vec2(.018+.018*open,.006+.05*open))-1.)*.02;
        lay(o,vec3(.45,.14,.1),mouth-.007+step(.5,smile)*.1);lay(o,vec3(.09,.03,.05),mouth+step(.5,smile)*.1);
        lay(o,line,abs(u.y+.016-7.*u.x*u.x)+step(.056,abs(u.x))-.0065+(1.-smoothstep(.3,.6,smile))*.1);
        lay(o,mix(skin,vec3(.95,.45,.3),.6),length(vec2(m-.092,q.y-.385))-.02*smile+.006*(1.-smile));
        // Sleeves and hands. They come up along the sides, and stay on the cheeks.
        vec2 g=vec2(.14,.3)+(vec2(m-.03*ring,q.y-.02*ring)-vec2(.14,.3))*(1.+.28*ring),elbow=vec2(.235,-.1),wrist=mix(vec2(.2,-.4),vec2(.178,.165),hands),palm=wrist+mix(vec2(0.,-.1),vec2(-.052,.115),hands);
        vec4 all=o;o=vec4(0.);float arm=min(rod(g,vec2(.13,.08),elbow,.05,.06),rod(g,elbow,wrist,.06,.043));lay(o,line,arm-.006);lay(o,coat*1.25,arm);o.a*=left;
        float hand=rod(g,wrist,palm,.027,.036);
        for(int i=0;i<4;i++){float f=float(i);vec2 a=palm+vec2(.026-.016*f,.0)*hands;hand=min(hand,rod(g,a,a+mix(vec2(0.,-.06),vec2(.012-.012*f,.105-.012*abs(f-1.5)),hands),.0115,.0085));}
        lay(o,line,hand-.007);lay(o,mix(vec3(.7,.55,.32),vec3(1.,.9,.64),cloud(g*vec2(60.,14.))),hand);
        // The hands are a picture of their own, so that they can hold on to the letter.
        if(only<.5)o=vec4(mix(all.rgb,o.rgb,o.a),max(all.a,o.a));
        float on=smoothstep(0.,.22,figure*1.7-(q.y+.35)-.35*cloud(q*vec2(9.,30.)));
        gl_FragColor=vec4(mix(o.rgb,o.rgb*vec3(1.08,1.04,1.02)+vec3(.05,.04,.04),day),o.a*on*fade);
      }`,
  })), only ? 1.5 : 0.6))
  body.onBeforeRender = (_r, _s, camera) => {
    a.copy(foot).project(camera); b.copy(top).project(camera)
    // A letter is 0.434 tall in the measures of the picture.
    const big = (b.y - a.y) / 0.434
    uniforms.face.value.set((a.x + b.x) / 2, (a.y + b.y) / 2, big); sky.mouth.value.set((a.x + b.x) / 2, (a.y + b.y) / 2 - 0.1 * big)
    a.copy(eye).project(camera)
    const { look } = uniforms
    look.value.set((a.x - uniforms.face.value.x) * uniforms.aspect.value, a.y - uniforms.face.value.y - 0.05 * big)
    look.value.multiplyScalar((0.016 * uniforms.stare.value) / Math.max(0.15, look.value.length()))
  }
  return uniforms
}
