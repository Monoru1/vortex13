/* One tube of light crosses every room. Each pixel belongs to the car on the left or on the right of it.
   The cars are photographs: their relief (normals, depth) was estimated once, offline; only the light is computed here. */
const SIDE = (k: string) => `
uniform sampler2D T${k},N${k},S${k},W${k};uniform vec4 B${k},Y${k};uniform float G${k}[17];uniform vec3 E${k}[4];uniform vec4 P${k};uniform vec4 V${k};
float hull${k}(float x){float f=clamp(x,0.,1.)*16.;int i=int(min(f,15.));return mix(G${k}[i],G${k}[i+1],f-float(i));}
vec4 rel${k}(vec2 q,float l){float y=clamp(q.y,.008,.992)*.25;return vec4(textureLod(N${k},vec2(q.x,y),l).r,textureLod(N${k},vec2(q.x,y+.25),l).r,textureLod(N${k},vec2(q.x,y+.5),l).r,textureLod(N${k},vec2(q.x,y+.75),l).r);}
vec3 lit${k}(vec2 q,vec4 t){
  vec4 m=rel${k}(q,max(0.,P${k}.w-1.3));vec2 a=m.rg*2.-1.;vec3 n=normalize(vec3(a,sqrt(max(.02,1.-dot(a,a)))));
  vec3 al=pow(t.rgb,vec3(2.2));float L=dot(al,vec3(.3,.59,.11));float bright=P${k}.x;
  vec3 flat_=al/(.42+1.25*L);
  float asp=B${k}.w/B${k}.z;vec3 p=vec3((q.x-.5)*2.,(.5-q.y)*2.*asp,(m.z-.5)*.5);
  float x0=(uL.x-B${k}.x-B${k}.z*.5)/(B${k}.z*.5);float c=cos(uL.y),s=sin(uL.y);
  // where the mirrored look meets the plane of the tube
  vec3 r=vec3(2.*n.z*n.xy,2.*n.z*n.z-1.);vec2 h=p.xy+r.xy*((1.15-p.z)/max(r.z,.12));
  float d=(h.x-x0)*c-(h.y-.35)*s;float len=smoothstep(2.4,1.2,abs((h.x-x0)*s+(h.y-.35)*c));
  float w=.085+.05*(1.-n.z);float st=exp(-pow(d/w,2.))+.22*exp(-pow(d/(w*4.5),2.));st*=len*smoothstep(-.05,.35,r.z);
  // two weaker neighbours, so the bodywork always has something to draw with
  float d2=abs(abs(d)-1.05);st+=.3*exp(-pow(d2/(w*1.4),2.))*len;
  float paint=(smoothstep(.015,.13,L)*.7+.3)*m.w;float f=.06+.94*pow(1.-n.z,4.);
  vec3 to=vec3((x0-p.x)*c*c,.35-p.y+.45,1.15-p.z);float dif=max(0.,dot(n,normalize(to)))/(1.+.55*dot(to,to));
  float up=.5+.5*n.y;
  float amb=P${k}.z*1.+(1.-P${k}.z)*exp(-abs(p.x-x0)*1.9)*uL.z;vec3 room=mix(flat_*(.03+.2*up*up),al*(.62+.52*up),bright);room*=amb;room*=mix(vec3(1.),E${k}[1]*1.15+.12,.34*(1.-bright));
  vec3 rim=E${k}[1]*pow(1.-n.z,3.)*.35*(1.-bright*.6)*amb;
  vec3 o=room+rim+flat_*uT*dif*uL.z*mix(1.7,.7,bright)+uT*st*uL.z*paint*(.3+.8*f)*mix(1.35,1.,bright)+al*al*(.25+.7*uL.z*dif)*(1.-bright)*amb;
  return o/(1.+max(0.,dot(o,vec3(.3,.59,.11))-.75)*.8);}
vec3 room${k}(vec2 px,vec3 tube){
  vec2 q=(px-B${k}.xy)/B${k}.zw;float base=B${k}.y+B${k}.w*hull${k}(q.x);float gy=B${k}.y+B${k}.w*Y${k}.w;
  float hz=gy-B${k}.w*.42;float v=px.y/uR.y;float near=exp(-abs(px.x-uL.x)/(uR.y*.55));
  float wall=smoothstep(0.,hz/uR.y,v);vec3 col=mix(E${k}[0],E${k}[1],wall*wall);
  float fl=smoothstep(hz-uR.y*.03,hz+uR.y*.16,px.y);col=mix(col,E${k}[2],fl);
  col*=mix(1.,.8+.45*near,(1.-P${k}.x*.55)*uL.z);
  col+=uT*near*near*uL.z*.05*(1.-P${k}.x);
  // the name, painted on the wall behind the car
  vec2 u=(px-V${k}.xy)/Y${k}.xy;if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){float a=textureLod(W${k},u,0.).a*Y${k}.z;col=mix(col,E${k}[3]*mix(1.,.7+.75*near,.8*uL.z),a);}
  // contact shadow, then the wet floor
  vec2 su=(q+.2)/1.4;if(su.x>0.&&su.x<1.&&su.y>0.&&su.y<1.)col*=1.-textureLod(S${k},su,0.).r*mix(.86,.62,P${k}.x);
  col+=tube;
  vec2 q2=q+(rel${k}(q,2.).z-.5)*uP;
  if(px.y>base&&P${k}.y>0.){float k=(px.y-base)/B${k}.w;vec2 m=vec2(q.x,hull${k}(q.x)-k*1.04);if(k<.5&&m.x>0.&&m.x<1.&&m.y>0.){vec4 t=textureLod(T${k},m,P${k}.w+1.+k*7.);if(t.a>.01)col=mix(col,lit${k}(m,t),t.a*P${k}.y*exp(-k*7.)*smoothstep(.48,.25,k)*smoothstep(0.,.05,m.x)*smoothstep(1.,.95,m.x));}}
  // at speed, the last sharp column of the bodywork is drawn out behind the car, like a slit-scan photograph
  float trail=1.;if(V${k}.z>.001&&q2.y>0.&&q2.y<1.){float al=V${k}.w>0.?1.-q2.x:q2.x,cut=1.-V${k}.z*.6;if(al>cut){trail=exp(-(al-cut)*.55);al=cut-.012*V${k}.z*hash(vec2(floor(q2.y*uR.y*.25),1.))*smoothstep(0.,.2,al-cut);q2.x=V${k}.w>0.?1.-al:al;}}
  if(q2.x>0.&&q2.x<1.&&q2.y>0.&&q2.y<1.){vec4 t=textureLod(T${k},q2,P${k}.w);t.a*=trail;if(t.a>.004)col=mix(col,lit${k}(q2,t),t.a);}
  return col;}`;

export const FRAG = `#version 300 es
precision highp float;out vec4 o;uniform vec2 uR,uP;uniform vec4 uL;uniform vec3 uT;uniform vec3 uW;uniform vec3 uF;uniform float uR0[17];
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
${SIDE("A")}${SIDE("B")}
// drawn air: lines that follow the roof. A picture of the idea, not a flow computation.
float roof(float x){float f=clamp(x,0.,1.)*16.;int i=int(min(f,15.));return mix(uR0[i],uR0[i+1],f-float(i));}
float air(vec2 px){vec2 q=(px-BA.xy)/BA.zw;float asp=BA.w/BA.z;float R=(1.-roof(q.x))*smoothstep(-.12,.06,q.x)*smoothstep(1.12,.94,q.x);float Y=1.-q.y;if(Y<R-.01||Y>1.55)return 0.;
  float along=uF.z>0.?1.-q.x:q.x;float wake=smoothstep(.8,1.5,along);Y+=wake*.035*sin(along*22.-uF.y*5.+Y*9.);
  float L=(Y-R*exp(-max(0.,Y-R)*1.7))/.062;float id=floor(L);float d=abs(fract(L)-.5);float w=.07+wake*.1;
  float s=hash(vec2(id,3.));float run=fract(along*.55+s-uF.y*(.45+.2*s));float dash=smoothstep(0.,.5,run)*smoothstep(1.,.86,run);
  return smoothstep(w,w*.2,d)*(.28+.72*dash)*smoothstep(1.55,.9,Y)*step(.5,id);}
void main(){vec2 px=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y);
  float edge=uW.x+(px.y-uR.y*.5)*uW.y;bool right=px.x>edge;
  float g=uL.w*uR.y*.0011;float lx=uL.x+(px.y-uR.y*.5)*uW.y;float d=abs(px.x-lx);
  vec3 tube=uT*(smoothstep(g*1.5+1.,g*.6,d)*2.2+exp(-d/(g*9.+1.))*.34+exp(-d/(uR.y*.07))*.10)*uL.w;
  // lighting: the tube hangs behind the car. Crossing: it passes in front of everything.
  float front=smoothstep(.75,1.4,uL.w);vec3 c=(uW.z>.5&&right)?roomB(px,tube*(1.-front)):roomA(px,tube*(1.-front));c+=tube*front;if(uF.x>.01){float w=air(px)*uF.x;c=mix(c,mix(EA[3],vec3(1.),step(PA.x,.6)),w*.8);}
  c=pow(max(c,0.),vec3(1./2.2));c+=(hash(px)-.5)/255.;o=vec4(c,1.);}`;
export const VERT = `#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
