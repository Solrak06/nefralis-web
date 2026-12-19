/* Sombreadores (GLSL ES 3.00). Todo en luz lineal; el tono final se da en «compuesto» (o en la propia pieza al salir). */
import { ATLAS, BUSTO, NOMBRE } from './piezas';
import { T } from './tiempos';
const f = (n: number) => (Number.isInteger(n) ? n + '.' : String(n));

const CAB = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
uniform mat4 uVP;uniform vec3 uOjo,uLuz;uniform float uFuerza,uT,uR,uFoco,uEspejo,uBloque,uPx,uNieblaK;
const vec3 ORO=vec3(1.,.52,.17),FRIO=vec3(.34,.47,.62),BRUMA=vec3(.0030,.0034,.0042);
`;
const LUZ = `uniform sampler2D uRuido;
float halo(vec3 ro,vec3 rd,float tm){vec3 q=ro-uLuz;float b=dot(rd,q),c=dot(q,q),s=1./sqrt(max(.03,c-b*b));return s*(atan((tm+b)*s)-atan(b*s));}
vec3 velo(vec3 col,vec3 p){vec3 v=p-uOjo;float d=length(v);vec3 rd=v/d;float a=exp(-max(0.,d-7.)*uNieblaK);
  return mix(BRUMA,col,a)+ORO*halo(uOjo,rd,d)*uFuerza*.0135;}
float sombra(vec3 p){vec3 d=uLuz-p;float L=length(d);d=d/L+1e-5;vec3 ro=p-vec3(0.,1.45,0.),m=1./d,n=m*ro,k=abs(m)*vec3(1.12,1.46,.4),a=-n-k,b=-n+k;
  float pen=min(min(min(b.x,b.y),b.z),L)-max(max(max(a.x,a.y),a.z),0.);return 1.-uBloque*smoothstep(0.,.75,pen)*.94;}
vec3 punto(vec3 p,out vec3 l){l=uLuz-p;float d2=dot(l,l);l*=inversesqrt(d2);return vec3(1.,.63,.32)*uFuerza*4.1/(.72+d2);}
/* foco: luz de museo, cálida y alta, que sube cuando la marca ya está puesta */
const vec3 FOCO=vec3(1.,.9,.76);
vec3 sRGB(vec3 c){c=max(c,0.);return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}
vec3 lin(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}
vec3 tono(vec3 x){return sRGB(clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.));}
`;

// ───────── columnas ─────────
export const COL_V = `${CAB}
layout(location=0)in vec3 aP;layout(location=1)in vec2 aN;layout(location=2)in vec3 aI;
out vec3 vP;out vec3 vL;out vec2 vN;
void main(){vec3 p=vec3(aP.x*aI.z,aP.y,aP.z*aI.z);vL=aP;vN=aN;p.xz+=aI.xy;vP=p;gl_Position=uVP*vec4(p.x,p.y*uEspejo,p.z,1.);}`;
export const COL_F = `${CAB}${LUZ}
in vec3 vP;in vec3 vL;in vec2 vN;out vec4 o;
void main(){
  float a=atan(vL.z,vL.x),fuste=smoothstep(.335,.36,vL.y);
  float u=a*20./6.2831853,ac=1.-smoothstep(.15,.6,fwidth(u)),g=fract(u)*2.-1.;
  float des=a-g*(1.05)*fuste*ac;                              // acanaladura: la normal se curva hacia dentro
  vec3 n=normalize(vec3(cos(des)*vN.x,vN.y,sin(des)*vN.x));
  float arista=fuste*ac*smoothstep(.82,1.,abs(g)),hueco=mix(1.,.55+.45*abs(g),fuste*ac);
  vec4 r=texture(uRuido,vec2(a*.6,vP.y*.35)+vP.xz*.13);
  float tamb=(1.-smoothstep(0.,.012+fwidth(vP.y)*1.5,abs(fract(vP.y/1.18+.5)-.5)*1.18))*fuste;   // juntas entre tambores
  vec4 rg=texture(uRuido,vec2(a*2.3,vP.y*1.9)+vP.xz*.31);
  vec3 alb=vec3(.42,.385,.335)*(.62+.62*r.r)*hueco*(1.-.5*tamb)*(.86+.28*rg.r)*(1.-.3*smoothstep(.56,.7,rg.a));n=normalize(n+vec3(r.g-.5,0.,r.b-.5)*.22+vec3(rg.g-.5,0.,rg.b-.5)*.12);
  vec3 l,c=punto(vP,l);float s=sombra(vP),nl=max(0.,dot(n,l));
  vec3 v=normalize(uOjo-vP),h=normalize(l+v);
  vec3 col=alb*c*s*(nl+arista*.25)+c*s*pow(max(0.,dot(n,h)),26.)*.12;
  float r2=pow(1.-max(0.,dot(n,v)),3.);
  col+=alb*FRIO*(.018*max(0.,n.y*.3+.5)+.075*r2*max(0.,-sign(vP.x)*n.x*.2+.6))*(1.-smoothstep(1.,7.,vP.y));
  col+=alb*FOCO*uFoco*(.030+.085*max(0.,-sign(vP.x)*n.x*.75+n.z*.5))*smoothstep(-.4,3.4,vP.y);   // foco de museo, desde arriba
  col*=smoothstep(-.05,.35,vP.y)*.5+.5;
  o=vec4(velo(col,vP),1.);}`;

// ───────── fondo ─────────
export const PANT_V = `#version 300 es
precision highp float;out vec2 vU;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);vU=p;gl_Position=vec4(p*2.-1.,.99999,1.);}`;
export const FONDO_F = `${CAB}${LUZ}
in vec2 vU;out vec4 o;uniform vec3 uRayo[4];
float az2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float tramo2(vec2 p,vec2 a,vec2 b){vec2 d=abs(p-(a+b)*.5)-abs(b-a)*.5;return length(max(d,0.))+min(max(d.x,d.y),0.);}
/* greca: la línea de base y un gancho en cada paso de 6 */
float greca(vec2 g){g.x=mod(g.x,6.);float d=abs(g.y);
  d=min(d,tramo2(g,vec2(0.,0.),vec2(0.,4.)));d=min(d,tramo2(g,vec2(6.,0.),vec2(6.,4.)));d=min(d,tramo2(g,vec2(0.,4.),vec2(4.,4.)));
  d=min(d,tramo2(g,vec2(4.,1.5),vec2(4.,4.)));d=min(d,tramo2(g,vec2(1.5,1.5),vec2(4.,1.5)));return d;}
/* sillería a soga: cada bloque con su tono, su veta y la junta rehundida; n es la normal dentro del plano del muro */
vec3 sillar(vec2 u,out vec2 n){
  vec2 b=vec2(1.84,.92);float hil=floor(u.y/b.y);vec2 q=vec2(u.x+mod(hil,2.)*b.x*.5,u.y),id=floor(q/b),f=fract(q/b),dj=min(f,1.-f)*b;
  float an=max(fwidth(u.x),fwidth(u.y)),dm=min(dj.x,dj.y),junta=1.-smoothstep(.014,.03+an*1.5,dm),bis=1.-smoothstep(0.,.075,dm),h=az2(id);
  vec4 r=texture(uRuido,u*.19+h*5.),r2=texture(uRuido,u*.83+id*.37);
  n=(r2.gb-.5)*.55+(dj.x<dj.y?vec2(sign(f.x-.5),0.):vec2(0.,sign(f.y-.5)))*bis*.8;
  float mancha=smoothstep(.42,.66,r.g)*.4,veta=(1.-smoothstep(0.,.05,abs(r.a-.5)))*.3;
  return vec3(.33,.30,.26)*(.56+.5*h)*(.62+.62*r.r)*(1.-mancha)*(1.-veta*vec3(.4,.5,.6))*(1.-.82*junta);}
void main(){vec3 rd=normalize(mix(mix(uRayo[0],uRayo[1],vU.x),mix(uRayo[2],uRayo[3],vU.x),vU.y));
  // la nave se cierra: un muro al fondo, con la puerta por la que entra la noche, y dos a los lados con hornacinas
  float sx=rd.x<0.?-1.:1.,tz=(-19.-uOjo.z)/min(rd.z,-.05),tx=(sx*8.4-uOjo.x)/(sx*max(abs(rd.x),1e-4));
  bool lado=tx<tz;vec3 p=uOjo+rd*min(tx,tz);float y=p.y;
  vec2 u=lado?vec2(p.z+3.7,y):p.xy,nn;vec3 alb=sillar(u,nn);
  vec4 rr=texture(uRuido,u*.31+.17);
  // el hueco: puerta al fondo, hornacina entre cada pareja de columnas a los lados
  float ax=lado?abs(mod(p.z+4.35,2.6)-1.3):abs(p.x),a=lado?.78:1.35,ya=lado?3.5:4.15;
  float d=y<ya?ax-a:length(vec2(ax,y-ya))-a,an=fwidth(d)+.004;
  float marco=smoothstep(0.,an,d)*(1.-smoothstep(.42,.42+an,d)),dentro=1.-smoothstep(-an,0.,d);
  // dovelas del arco y sillares de las jambas, con dos molduras
  float dj=y<ya?abs(fract(y/.92+.5)-.5)*.92:abs(fract(atan(y-ya,ax)*7./3.14159+.5)-.5)*(a+d)*3.14159/7.;
  float rayas=max(1.-smoothstep(.012,.03+an,dj),max(1.-smoothstep(.0,.02+an,abs(d-.07)),1.-smoothstep(.0,.02+an,abs(d-.36))));
  alb=mix(alb,vec3(.40,.365,.31)*(.72+.45*rr.r)*(1.-.7*rayas),marco);
  nn=mix(nn,(rr.gb-.5)*.3,marco);
  // cornisa con greca y zócalo
  float cy=(y-6.35)/.15,cor=smoothstep(0.,.3,cy)*(1.-smoothstep(5.7,6.,cy)),fino=1.-smoothstep(.35,.9,fwidth(u.x)/.15);
  vec2 g=vec2(u.x/.15,cy-1.);float dg=greca(g),ag=fwidth(g.x)*1.2+.02;
  float llave=(1.-smoothstep(.3,.3+ag,dg))*step(-.5,g.y)*step(g.y,4.5)*fino,cae=(1.-smoothstep(.3,.8,greca(g+vec2(.25,.5))))*step(-.5,g.y)*step(g.y,4.8)*fino;
  float filete=max(1.-smoothstep(.0,.22,abs(cy-.3)),1.-smoothstep(.0,.22,abs(cy-5.7)));
  alb=mix(alb,vec3(.37,.335,.285)*(.74+.4*rr.r)*(1.+.42*llave)*(1.-.5*cae*(1.-llave))*(1.+.3*filete),cor*(1.-dentro)*(1.-marco));
  nn=mix(nn,(rr.gb-.5)*.25+vec2(0.,(llave-cae)*.5),cor);
  float zoc=1.-smoothstep(.5,.56,y);alb*=1.-.38*zoc;alb*=1.+.5*(1.-smoothstep(0.,.03,abs(y-.58)));
  // sombra que deja arriba cada cornisa y cada arco
  alb*=1.-.5*(1.-smoothstep(0.,.5,6.35-y))*step(y,6.35);
  alb*=1.-dentro*(lado?.5+.32*exp(d*5.):1.);
  vec3 N=lado?vec3(-sx,0.,0.):vec3(0.,0.,1.),Tg=lado?vec3(0.,0.,1.):vec3(1.,0.,0.),n=normalize(N+Tg*nn.x+vec3(0.,nn.y,0.));
  vec3 l,c=punto(p,l);float nl=max(0.,dot(n,l)),fr=lado?0.:exp(-max(d,0.)*1.1);
  vec3 col=alb*(c*sombra(p)*nl*2.6+FRIO*(.085+.34*fr)+FOCO*uFoco*(.05+.11*max(0.,dot(n,normalize(vec3(-sx*.3,.5,.8))))));
  col*=smoothstep(-.1,.5,y)*.6+.4;
  col=velo(col,p);
  // por la puerta: bruma fría, estrellas y el resplandor que se cuela en la nave
  float x=abs(p.x)/1.35,luz=exp(-pow(max(0.,x-.55),2.)*2.6)*(1.-smoothstep(4.6,6.4,y))*smoothstep(-1.2,.6,y);
  vec4 r=texture(uRuido,vec2(p.x*.06+uT*.006,p.y*.05-uT*.004));
  vec3 noche=FRIO*luz*(.004+.020*r.r*r.r);
  if(!lado){vec2 sg=p.xy*8.,sf=fract(sg)-.5;float st=az2(floor(sg));
    noche+=vec3(.62,.76,1.)*step(.9,st)*exp(-dot(sf,sf)*(40.+st*80.))*(.6+.4*sin(uT*2.6+st*50.))*.045*dentro*smoothstep(1.2,3.,y)*(1.-.7*r.g);
    noche+=FRIO*.010*exp(-y*.55)*dentro;}
  o=vec4(col+noche*(lado?.35:1.)*step(rd.z,-.05),1.);}`;

// ───────── suelo ─────────
export const SUELO_V = `${CAB}layout(location=0)in vec2 aP;out vec3 vP;void main(){vP=vec3(aP.x*36.-18.,0.,aP.y*46.-23.);gl_Position=uVP*vec4(vP,1.);}`;
export const SUELO_F = `${CAB}${LUZ}
in vec3 vP;out vec4 o;uniform sampler2D uReflejo;uniform vec2 uPant;uniform vec4 uOnda[4];uniform float uRefl;
void main(){
  vec2 q=vP.xz;vec4 r=texture(uRuido,q*.17),r2=texture(uRuido,q*.63+.37),r3=texture(uRuido,q*.071+r.gb*.05);
  float veta=(1.-smoothstep(0.,.065,abs(r3.r-.5+.06*(r2.r-.5))))*.7+(1.-smoothstep(0.,.03,abs(r.a-.52)))*.35;
  vec2 b=vec2(1.9,1.9),c0=abs(fract(q/b+.5)-.5)*b;float an=max(fwidth(q.x),fwidth(q.y));
  float junta=1.-smoothstep(.006,.006+an*1.4,min(c0.x,c0.y));
  vec3 alb=mix(vec3(.030,.028,.027),vec3(.15,.125,.095),veta*.55)*(.7+.6*r.r);alb*=1.-.75*junta;
  vec3 v=uOjo-vP;float d=length(v);v/=d;
  vec3 l,c=punto(vP,l);float s=sombra(vP);
  vec3 n=normalize(vec3((r2.g-.5)*.05,1.,(r2.b-.5)*.05)),h=normalize(l+v);
  vec3 col=alb*c*s*max(0.,l.y)*1.25;
  col+=c*s*pow(max(0.,dot(n,h)),90.)*.35;
  // reflejo pulido: más nítido al pie de las cosas, más borroso lejos
  vec2 uv=gl_FragCoord.xy/uPant+vec2(r2.g-.5,(r2.b-.5)*1.6)*.012;
  float lod=1.1+1.6*r.r,F=.10+.62*pow(1.-max(0.,v.y),5.);
  vec3 re=textureLod(uReflejo,uv,lod).rgb*.5+textureLod(uReflejo,uv+vec2(0.,.006),lod+1.).rgb*.3+textureLod(uReflejo,uv-vec2(0.,.011),lod+2.).rgb*.2;
  col+=re*F*(1.-.6*junta)*(.8+.35*veta)*uRefl;
  // contacto del bloque
  vec2 bx=abs(q)-vec2(1.15,.4);float caj=length(max(bx,0.))+min(max(bx.x,bx.y),0.);col*=1.-.75*uBloque*exp(-max(caj,0.)*5.);
  // onda dorada de cada golpe
  for(int i=0;i<4;i++){float e=uT-uOnda[i].z;if(e>0.&&e<1.2){float dd=length(q-uOnda[i].xy),R=e*(6.4-2.1*e);
    float w=.035+.16*e;col+=ORO*uOnda[i].w*exp(-pow((dd-R)/w,2.))*exp(-e*4.2)*(.35+1.1*r2.r+2.2*veta)*.9;}}
  col+=FOCO*uFoco*.014*exp(-dot(q*vec2(.36,.6),q*vec2(.36,.6)))*(alb/.03*.5+.4);
  o=vec4(velo(col,vP),1.);}`;

// ───────── mármol en bruto: esquirlas y cascotes ─────────
const PIEDRA = `
vec4 tri(vec3 p,vec3 n){vec3 w=n*n;return texture(uRuido,p.yz)*w.x+texture(uRuido,p.xz)*w.y+texture(uRuido,p.xy)*w.z;}
vec3 marmol(vec3 P,vec3 rep,vec3 n,vec3 nr,float ao){
  vec4 a=tri(rep*.42,nr),b=tri(rep*1.7+.3,nr);
  vec4 a2=tri(rep*.95+.6,nr);n=normalize(n+(vec3(a.g,a2.g,a.b)-.5)*.62+(vec3(a2.b,a.b,a2.g)-.5)*.7+(vec3(b.g,b.b,b.g)-.5)*.5);
  float ve=(1.-smoothstep(0.,.06,abs(a.a-.5)))*.45;
  vec3 alb=vec3(.60,.565,.50)*(.66+.5*a.r+.16*(b.r-.5))*(1.-ve*vec3(.5,.55,.62))*ao;
  vec3 l,c=punto(P,l),v=normalize(uOjo-P),h=normalize(l+v);
  vec3 col=alb*c*(max(0.,dot(n,l))*.92+.05)+c*pow(max(0.,dot(n,h)),34.)*.2;
  float rim=pow(1.-max(0.,dot(n,v)),2.6);
  col+=alb*FRIO*(.03+.22*rim*max(0.,n.y*.6+.5)+.05*max(0.,dot(n,normalize(vec3(-.6,.7,.35)))));
  return col;}
`;
export const ESQ_V = `${CAB}
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec3 aC;layout(location=3)in vec3 aD;
uniform highp sampler2D uCaida;uniform float uPaso;
out vec3 vP,vRep,vN,vNr;out vec3 vD;
vec3 gira(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
void main(){vRep=aP;vNr=aN;vD=aD;vec3 p=aP,n=aN;
  if(uPaso>=0.){int i=int(aD.x+.5)*2,s=int(uPaso);float u=fract(uPaso);
    vec3 c=mix(texelFetch(uCaida,ivec2(i,s),0).xyz,texelFetch(uCaida,ivec2(i,s+1),0).xyz,u);
    vec4 a=texelFetch(uCaida,ivec2(i+1,s),0),b=texelFetch(uCaida,ivec2(i+1,s+1),0),q=normalize(mix(a,dot(a,b)<0.?-b:b,u));
    p=c+gira(q,aP-aC);n=gira(q,aN);}
  vP=p;vN=n;gl_Position=uVP*vec4(p.x,p.y*uEspejo,p.z,1.);}`;
export const ESQ_F = `${CAB}${LUZ}${PIEDRA}
in vec3 vP,vRep,vN,vNr;in vec3 vD;out vec4 o;
uniform vec3 uG1,uG2,uG3;uniform vec4 uTs;uniform float uPaso;   // uTs: golpe1, golpe2, carga, golpe3
float az(float n){return fract(sin(n*91.7)*43758.5);}
void main(){
  vec3 nr=normalize(vNr);vec4 r=tri(vRep*.9,nr),r2=tri(vRep*3.1,nr);
  float tau=uR-uTs.w,brasa=0.,id=vD.x;
  if(tau>0.){                                                  // se deshacen en brasas
    float k=(tau-(.46+.42*az(id)))/.5,n=r.r*.75+r2.r*.35-.05;if(k>0.){if(n<k)discard;brasa=1.-smoothstep(0.,.16,n-k);}
    if(dot(vP-uOjo,vP-uOjo)<1.1)discard;}
  float ao=1.;vec3 em=vec3(0.);
  if(vD.z<.5){
    float d=vD.y,d1=length(vRep.xy-uG1.xy),d2=length(vRep.xy-uG2.xy),d3=length(vRep.xy-uG3.xy);
    float e1=uT-uTs.x,e2=uT-uTs.y,e3=uT-uTs.z;
    float a1=e1>0.?(1.12+.3*r.r)*(1.-exp(-e1*9.)):0.,a2=e2>0.?(1.3+.3*r.r)*(1.-exp(-e2*9.)):0.,a3=e3>0.?3.4*pow(clamp(e3/.36,0.,1.),1.7):0.;
    float m1=1.-smoothstep(a1-.22,a1+.001,d1),m2=1.-smoothstep(a2-.22,a2+.001,d2),m3=1.-smoothstep(a3-.3,a3+.001,d3);
    float m=max(max(m1*step(.0,e1),m2*step(0.,e2)),m3*step(0.,e3));
    float w=.004+.011*r2.r*r.r*2.;float lin_=1.-smoothstep(w*.4,w+fwidth(d)*.9,d);
    float q1=.5+2.4*exp(-max(e1,0.)*2.6),q2=.5+2.6*exp(-max(e2,0.)*2.6),q=max(max(q1*m1,q2*m2),m3*(1.+4.5*clamp(e3/.36,0.,1.)))*step(0.,e1);
    float pul=.86+.14*sin(uT*9.+vRep.y*4.);
    em+=ORO*vec3(1.,.82,.6)*(lin_*m*q*5.5*pul*(.35+r.r*1.1)+exp(-d*22.)*m*q*.16);ao=1.-.7*lin_*m;
    // cráter del golpe, al rojo
    em+=ORO*(exp(-d1*d1*70.)*exp(-max(e1,0.)*3.4)*step(0.,e1)+exp(-d2*d2*70.)*exp(-max(e2,0.)*3.4)*step(0.,e2))*9.*(.4+r2.r);
  }
  vec3 col=marmol(vP,vRep,normalize(vN),nr,ao);
  if(tau>0.){ // recién rota: las caras de dentro conservan la luz
    float cal=exp(-tau*3.4);em+=ORO*vec3(1.,.75,.5)*cal*(vD.z>.5?1.5*pow(smoothstep(.42,.95,r.r*.8+r2.r*.4),2.):.0);em+=vec3(1.,.42,.1)*brasa*7.;}
  col*=smoothstep(-.02,.22,vP.y)*.45+.55;
  o=vec4(velo(col+em,vP),1.);}`;
export const CAS_V = `${CAB}
layout(location=0)in vec3 aP;layout(location=1)in vec3 aO;layout(location=2)in vec3 aV;layout(location=3)in vec3 aT;layout(location=4)in vec2 aZ;
out vec3 vP,vRep,vN,vNr;out vec2 vE;
void main(){float e=uR-aT.x;vE=vec2(e,aZ.x);if(e<0.||e>1.5){gl_Position=vec4(2.,2.,2.,1.);return;}
  vec3 c=aO+aV*e*(1.-.12*e);c.y-=4.9*e*e;float an=aT.y*min(e,.9);if(c.y<aT.z*.6){c.y=aT.z*.6;}
  vec3 k=normalize(vec3(aZ.x-.5,aZ.y-.5,fract(aZ.x*7.3)-.5)+1e-3),n=normalize(aP),p=aP*aT.z*vec3(1.,.7+.6*aZ.y,.6+.5*aZ.x);
  float s=sin(an),co=cos(an);p=p*co+cross(k,p)*s+k*dot(k,p)*(1.-co);n=n*co+cross(k,n)*s+k*dot(k,n)*(1.-co);
  vP=c+p;vN=n;vNr=normalize(aP);vRep=aP*.3+aO+aZ.x;gl_Position=uVP*vec4(vP.x,vP.y*uEspejo,vP.z,1.);}`;
export const CAS_F = `${CAB}${LUZ}${PIEDRA}
in vec3 vP,vRep,vN,vNr;in vec2 vE;out vec4 o;
void main(){float k=(vE.x-.75-.4*vE.y)/.35,n=texture(uRuido,vRep.xy*2.).r;if(n<k)discard;
  vec3 fn=normalize(cross(dFdx(vP),dFdy(vP)));fn*=sign(dot(fn,uOjo-vP));
  vec3 col=marmol(vP,vRep,fn,abs(fn),1.)+ORO*(exp(-vE.x*7.)*1.3*step(.45,vE.y)+(k>0.?(1.-smoothstep(0.,.2,n-k))*5.:0.));
  o=vec4(velo(col,vP),1.);}`;

// ───────── busto: relieve recorrido rayo a rayo ─────────
const CAJA_V = `${CAB}layout(location=0)in vec2 aP;out vec3 vP;uniform vec4 uCaja;uniform float uZ;
void main(){vP=vec3(uCaja.xy+(aP*2.-1.)*uCaja.zw,uZ);gl_Position=uVP*vec4(vP.x,vP.y*uEspejo,vP.z,1.);}`;
export const BUSTO_V = CAJA_V;
const VW = 2 * Math.round(BUSTO.vol * BUSTO.px / ATLAS.busto);
export const BUSTO_F = `${CAB}${LUZ}
in vec3 vP;out vec4 o;uniform sampler2D uCont,uVol;uniform vec3 uC;uniform float uPlano,uAlfa,uMarca,uNace,uBarre,uLod;   // uC: centro x, y y alto de la caja
const float PROF=${f(BUSTO.prof)};
vec2 uvV(vec2 q){return vec2((q.x*${f(BUSTO.vol)}+${f(VW / 4)})/${f(VW)},.5-q.y);}
vec2 uvC(vec2 q){return vec2((q.x*${f(ATLAS.busto)}+${f(BUSTO.px / 2)})/${f(ATLAS.w)},(.5-q.y)*${f(ATLAS.busto / ATLAS.h)});}
float sil(vec2 q){return textureLod(uVol,uvV(q)+vec2(.5,0.),uLod-.8).r;}
float dis(vec2 q){return (textureLod(uCont,uvC(q),uLod).r-.5)*${f(2 * BUSTO.rango)};}
void main(){
  vec3 ro=(uOjo-vec3(uC.xy,0.))/uC.z,p=vec3((vP.xy-uC.xy)/uC.z,PROF),rd=normalize(p-ro);rd/=max(-rd.z,.2);rd.xy*=1.-uPlano;
  vec3 q=p,qm=p;float lado=0.,sm=0.,paso=(PROF+.075)/18.;bool da=false;   // sm: lo más cerca que pasa el rayo de la silueta (suaviza el borde)
  for(int i=0;i<19;i++){float s=sil(q.xy);if(s>sm){sm=s;qm=q;}if(s>.5&&q.z<=textureLod(uVol,uvV(q.xy),uLod-.8).b*PROF+.0005){da=true;break;}if(q.z<-.075)break;q+=rd*paso;}
  float sb=sil(q.xy);
  if(da){vec3 a=q-rd*paso,b=q;for(int i=0;i<4;i++){vec3 m=(a+b)*.5;if(sil(m.xy)>.5&&m.z<=textureLod(uVol,uvV(m.xy),uLod-.8).b*PROF)b=m;else a=m;}q=b;sb=sil(q.xy);}
  else{q=qm;sb=sm;}
  vec2 gb=vec2(sil(q.xy+vec2(.003,0.))-sil(q.xy-vec2(.003,0.)),sil(q.xy+vec2(0.,.003))-sil(q.xy-vec2(0.,.003)))/.006;
  float cub=da?1.:smoothstep(.5-clamp(length(gb)*fwidth(p.x)*1.5,.04,.46),.5,sb);
  if(abs(q.x)>${f(BUSTO.caja / 2)}||abs(q.y)>.5)cub=0.;
  if(cub<.01)discard;
  vec3 m=textureLod(uVol,uvV(q.xy),uLod-.8).rgb;vec2 xy=m.rg*2.-1.;vec3 n=vec3(xy,sqrt(max(.02,1.-dot(xy,xy))));
  float alto=m.b*PROF;lado=smoothstep(.012,.03,alto-q.z);
  vec2 e=vec2(.0021,0.);vec2 gs=vec2(sil(q.xy+e.xy*3.)-sil(q.xy-e.xy*3.),sil(q.xy+e.yx*3.)-sil(q.xy-e.yx*3.));
  n=normalize(mix(n,vec3(-gs*8.,.15),lado));
  float d=dis(q.xy);vec2 g=vec2(dis(q.xy+e.xy)-dis(q.xy-e.xy),dis(q.xy+e.yx)-dis(q.xy-e.yx));
  float an=clamp(length(g)/(2.*e.x)*fwidth(p.x),.35,6.),pieza=max(smoothstep(-an,an,d),1.-smoothstep(.6,.9,sb)),bisel=(1.-smoothstep(1.,9.5,d))*pieza;   // el filo de la silueta no es un surco
  n=normalize(n-vec3(g*.13*bisel,0.)*(1.-lado));
  vec3 P=q*uC.z+vec3(uC.xy,0.);
  vec4 r=texture(uRuido,q.xy*1.15+.21),r2=texture(uRuido,q.xy*4.3);
  vec4 r3=texture(uRuido,q.xy*.52+r.gb*.16+.4),r4=texture(uRuido,q.xy*15.),ci=texture(uRuido,vec2(dot(q.xy,vec2(.8,.6))*21.,dot(q.xy,vec2(-.6,.8))*2.6));
  // el bulto grande: la pendiente del relieve visto de lejos redondea la cabeza y el hombro
  vec2 e2=vec2(.026,0.),gm=vec2(textureLod(uVol,uvV(q.xy+e2.xy),uLod+2.4).b-textureLod(uVol,uvV(q.xy-e2.xy),uLod+2.4).b,textureLod(uVol,uvV(q.xy+e2.yx),uLod+2.4).b-textureLod(uVol,uvV(q.xy-e2.yx),uLod+2.4).b)*(PROF/(2.*e2.x));
  n=normalize(n-vec3(clamp(gm,-1.,1.)*.75,0.)*(1.-lado));
  // grano del mármol y la huella del cincel dentado, que cruza la pieza en diagonal
  n=normalize(n+vec3(r2.g-.5,r2.b-.5,0.)*.11+vec3(r4.g-.5,r4.b-.5,0.)*.09+vec3(.8,.6,0.)*(ci.g-.5)*.11*(1.-lado));
  float ve=(1.-smoothstep(0.,.05,abs(r.a-.5)))*.26,ve2=(1.-smoothstep(0.,.034,abs(r3.r-.5+.06*(r2.r-.5))))*.40;
  vec3 alb=vec3(.76,.715,.63)*(.80+.3*r.r+.07*(r4.r-.5))*(1.-ve*vec3(.5,.6,.75))*(1.-ve2*vec3(.62,.58,.5))*mix(vec3(1.,.965,.91),vec3(.94,.97,1.02),r3.g);
  // lo hundido se oscurece y lo que sobresale se aclara: el relieve se lee sin luz dura
  float hb=textureLod(uVol,uvV(q.xy),uLod+2.4).b,cav=clamp((m.b-hb)*8.,-1.,1.);
  float ao=mix(.10,1.,pieza)*(.55+.45*smoothstep(0.,.62,m.b))*(1.-.45*lado)*(1.+.58*min(cav,0.)+.12*max(cav,0.));alb*=ao;
  vec3 l,c=punto(P,l),v=normalize(uOjo-P),h=normalize(l+v);
  float nl=dot(n,l),env=max(0.,nl*.8+.2),surco=(1.-pieza)*(1.-lado);
  float hondo=smoothstep(1.,11.,-d);alb=mix(alb,mix(vec3(.50,.315,.115),vec3(.105,.060,.022),hondo)*(.55+.45*smoothstep(0.,.5,m.b)),surco*.96);   // oro en los surcos, como en el kintsugi
  vec3 col=alb*c*env*env*1.05+c*pow(max(0.,dot(n,h)),46.)*.30*pieza;
  // a contraluz el filo del mármol se enciende
  float borde=1.-smoothstep(.5,1.,sb),rim=pow(1.-max(0.,n.z),1.7);
  col+=ORO*uFuerza*(1.-smoothstep(-.5,.1,uLuz.z))*(borde*.34+rim*.20)*(.4+pieza)/(.5+dot(uLuz-P,uLuz-P)*.35);
  vec3 lf=normalize(vec3(-.62,.62,.62));float nf=max(0.,dot(n,lf));
  // sombra propia: cada rizo y cada pliegue tapa la luz del foco al que tiene detrás
  float so=0.;for(int i=1;i<6;i++){vec3 sp=q+lf*(.015*float(i)+.004);float hh=sil(sp.xy)>.5?textureLod(uVol,uvV(sp.xy),uLod-.3).b*PROF:0.;so=max(so,(hh-sp.z)*26./float(i+1));}
  so=1.-.84*clamp(so,0.,1.)*pieza;
  col+=alb*vec3(1.,.80,.62)*FOCO*uFoco*.085*(1.-nf)*(1.-nf);   // el mármol deja pasar algo de luz: la sombra no es negra
  col+=alb*FOCO*uFoco*(1.22*nf*nf+.17*nf)*so+FOCO*uFoco*pow(max(0.,dot(n,normalize(lf+v))),38.)*.22*pieza*so*(.55+.9*r4.r)+vec3(1.,.62,.24)*uFoco*surco*pow(max(0.,dot(n,normalize(lf+v))),7.)*.26*(1.-.85*hondo);
  col+=alb*FRIO*(.035+.5*uFoco*pow(max(0.,dot(n,normalize(vec3(.95,.1,.1)))),2.2)+.16*rim);
  // oro líquido en los surcos: la luz se quedó dentro de la piedra
  float edad=max(0.,uR-uNace);
  float cal=exp(-edad*1.7)*(.5+1.*r.r);
  col+=mix(vec3(1.,.40,.10),ORO*vec3(1.,1.08,1.4),smoothstep(.1,.8,cal))*surco*cal*(3.4-1.9*hondo)+ORO*exp(-max(d,0.)*.42)*pieza*cal*.30;
  float ba=q.x*.8-q.y*.55-uBarre;col+=FOCO*exp(-ba*ba*90.)*.34*pieza*(.35+nf)*uFoco;
  vec3 plana=mix(vec3(.020,.024,.028),vec3(.722,.688,.600),pieza);
  if(uMarca>.5){o=vec4(mix(tono(col),plana,uPlano),1.)*cub*uAlfa;}
  else{o=vec4(velo(col,P),1.)*cub;}}`;

// ───────── NEFRALIS ─────────
export const NOMBRE_V = CAJA_V;
export const NOMBRE_F = `${CAB}${LUZ}
in vec3 vP;out vec4 o;uniform sampler2D uCont;uniform vec3 uN;uniform vec2 uPasa;uniform float uPlano,uAlfa,uMarca,uBarre,uLod;   // uN: origen x, base y cuerpo
vec2 uv(vec2 q){return vec2((${f(NOMBRE.margen)}+(q.x-${f(NOMBRE.x0)})*${f(NOMBRE.em)})/${f(ATLAS.w)},(${f(ATLAS.busto + NOMBRE.margen)}+(${f(NOMBRE.y1)}-q.y)*${f(NOMBRE.em)})/${f(ATLAS.h)});}
float dis(vec2 q){vec2 u=uv(q);if(u.y<${f((ATLAS.busto + 2) / ATLAS.h)}||u.y>.998||u.x<.001||u.x>.999)return -14.;return (textureLod(uCont,u,uLod).r-.5)*${f(2 * NOMBRE.rango)};}
vec3 rampa(float y){return y<.08?vec3(1.):y<.42?mix(vec3(1.),vec3(.922,.902,.855),(y-.08)/.34):y<.78?mix(vec3(.922,.902,.855),vec3(.663,.651,.624),(y-.42)/.36):mix(vec3(.663,.651,.624),vec3(.435,.427,.408),clamp((y-.78)/.22,0.,1.));}
void main(){
  vec3 ro=(uOjo-vec3(uN.xy,0.))/uN.z,p=(vP-vec3(uN.xy,0.))/uN.z,rd=normalize(p-ro);rd/=max(-rd.z,.2);rd*=1.-uPlano;
  float x=(p.x-${f(NOMBRE.x0)})/${f(NOMBRE.x1 - NOMBRE.x0)};
  float edad=uT-mix(uPasa.x,uPasa.y,x)-(texture(uRuido,p.xy*.9).r-.5)*.07;if(edad<0.)discard;
  float crece=9.*exp(-edad*15.);                                // nace por el eje de cada trazo y engorda
  float d0=dis(p.xy)-crece,an=max(fwidth(d0),.2);vec3 q=p,qm=p;float lado=0.,d=d0,km=d0;
  // frente y canto se mezclan por cobertura: así ni el borde ni la arista hacen escalera
  float frente=smoothstep(-an*.75,an*.75,d0),canto=0.;
  if(frente<.99){for(int i=0;i<11;i++){q+=rd*.0155;float k=dis(q.xy)-crece;if(k>km){km=k;qm=q;}if(k>an)break;}
    canto=smoothstep(-an*.75,an*.75,km)*clamp(length(rd.xy)*.17/fwidth(p.x)-.5,0.,1.);}
  float cub=frente+(1.-frente)*canto;if(cub<.01)discard;
  lado=1.-frente/cub;if(lado>.5){q=qm;d=max(km,0.);}else q=p;
  vec2 e=vec2(.006,0.);vec2 g=vec2(dis(q.xy+e.xy)-dis(q.xy-e.xy),dis(q.xy+e.yx)-dis(q.xy-e.yx));g/=max(length(g),1.);
  float bisel=1.-smoothstep(1.2,6.5,d);vec3 n=normalize(vec3(-g*bisel*.85,1.));n=normalize(mix(n,vec3(-g,.12),lado));
  vec4 r=texture(uRuido,p.xy*.55+.4),r2=texture(uRuido,p.xy*2.2);n=normalize(n+vec3(r2.g-.5,r2.b-.5,0.)*.09);
  vec3 P=q*uN.z+vec3(uN.xy,0.);float y=(.762-p.y)/.92;
  float ve=(1.-smoothstep(0.,.045,abs(r.a-.5)))*.2;
  vec3 alb=lin(rampa(y))*(.86+.2*r.r)*(1.-ve*vec3(.5,.6,.75))*(1.-.55*lado);
  vec3 l,c=punto(P,l),v=normalize(uOjo-P),h=normalize(l+v);
  vec3 col=alb*c*max(0.,dot(n,l)*.85+.15)+c*pow(max(0.,dot(n,h)),40.)*.25;
  vec3 lf=normalize(vec3(-.45,.66,.62));float nf=max(0.,dot(n,lf));
  col+=alb*FOCO*uFoco*1.75*nf+FOCO*uFoco*pow(max(0.,dot(n,normalize(lf+v))),30.)*.3*bisel+alb*FRIO*.04;
  // fundido: blanco → oro → ámbar → mármol
  float cal=exp(-edad*2.05)*(.8+.4*r.r);
  vec3 oro=mix(vec3(.9,.12,.01),mix(vec3(1.,.46,.1),vec3(1.,.83,.5),smoothstep(.55,1.,cal)),smoothstep(.03,.5,cal));
  col=mix(col,col*.35,smoothstep(.05,.5,cal))+oro*(cal*cal*7.5+cal*.55)*(.75+.4*bisel);
  float ba=p.x/5.84-p.y*.16-uBarre;col+=FOCO*exp(-ba*ba*420.)*.75*(.3+nf)*uFoco;
  if(uMarca>.5){o=vec4(mix(tono(col),rampa(y),uPlano),1.)*cub*uAlfa;}
  else{o=vec4(velo(col,P),1.)*cub;}}`;

// ───────── filete y rombo ─────────
export const FILETE_V = `${CAB}layout(location=0)in vec2 aP;out vec2 vQ;uniform vec4 uCaja;uniform float uZ;
void main(){vQ=(aP*2.-1.)*uCaja.zw;gl_Position=uVP*vec4(uCaja.xy+vQ,uZ,1.);}`;
export const FILETE_F = `${CAB}${LUZ}
in vec2 vQ;out vec4 o;uniform vec4 uF;uniform float uPlano,uAlfa,uMarca,uCal,uMun;   // uF: medio rombo, izquierda, derecha, alto de línea
void main(){
  float aa=uMun,r=uF.x-abs(vQ.x)-abs(vQ.y),rom=smoothstep(-aa,aa,r*.7071);
  float L=vQ.x<0.?uF.y:uF.z,x=abs(vQ.x)/max(L,1e-4),li=(1.-smoothstep(uF.w*.5-aa*.5,uF.w*.5+aa*.5,abs(vQ.y)))*max(0.,1.-x)*step(1e-3,L);
  float hal=exp(-max(-r,0.)/uF.x*1.25);
  vec3 oro=vec3(.584,.397,.156);                                 // #C9A96E en lineal
  vec3 lam=oro*(1.15+.5*step(0.,vQ.x*-.6+vQ.y))+ORO*uCal*5.5;
  float a=max(rom,li);vec3 col=mix(oro*1.25+ORO*uCal*1.6,lam,rom);
  if(uMarca>.5){vec3 c=mix(tono(col),vec3(.788,.663,.431),uPlano);float h2=hal*.32*(1.-a);o=vec4(c*a+vec3(.788,.663,.431)*h2,a+h2*.3)*uAlfa;}
  else o=vec4(col*a+ORO*hal*(.05+uCal*.7)*(1.-rom),a);}`;

// ───────── la brasa, su estela, chispas, motas y polvareda ─────────
export const SPR_V = `${CAB}layout(location=0)in vec2 aP;out vec2 vQ;uniform vec3 uCam[2];uniform float uTam;
void main(){vQ=aP*2.-1.;vec3 p=vec3(uLuz.x,uLuz.y*uEspejo,uLuz.z)+(uCam[0]*vQ.x+uCam[1]*vQ.y)*uTam;gl_Position=uVP*vec4(p,1.);}`;
export const BRASA_F = `${CAB}in vec2 vQ;out vec4 o;uniform float uAlfa;uniform sampler2D uRuido;
void main(){float r=length(vQ),a=atan(vQ.y,vQ.x);if(r>1.)discard;
  vec2 gi=vec2(cos(a),sin(a));float ll=texture(uRuido,gi*.21+vec2(uT*.31,-r*.2)).r-.5,lb=texture(uRuido,gi*.43+vec2(.5,uT*.5-r*.3)).r-.5;
  float k=r*(1.+(ll*.30+lb*.18)*smoothstep(.02,.25,r)),nu=exp(-k*k*210.),co=exp(-k*k*46.),ha=exp(-k*7.5)*(1.-smoothstep(.55,1.,r));
  vec3 c=vec3(1.,.93,.74)*nu*26.+vec3(1.,.60,.20)*co*4.6+vec3(1.,.36,.07)*ha*.95;
  o=vec4(c*uAlfa,0.);}`;
export const ESTELA_V = `${CAB}layout(location=0)in vec2 aP;uniform vec3 uE[25];uniform float uTam;uniform vec2 uPant;out vec2 vQ;out float vK;
void main(){int i=gl_InstanceID;vec3 A=uE[i],B=uE[i+1];A.y*=uEspejo;B.y*=uEspejo;vec4 a=uVP*vec4(A,1.),b=uVP*vec4(B,1.);
  float f=(float(i)+aP.x)/24.;vK=f;vec2 d=(b.xy/b.w-a.xy/a.w)*uPant;float l=length(d);vec2 t=l>1e-4?d/l:vec2(1.,0.),n=vec2(-t.y,t.x);
  vec4 c=mix(a,b,aP.x);float w=uTam*(1.-f)*(1.-f*.35);vQ=vec2(aP.y*2.-1.,l);c.xy+=n*(aP.y*2.-1.)*w*2./uPant*c.w*uPx;gl_Position=c;}`;
export const ESTELA_F = `${CAB}in vec2 vQ;in float vK;out vec4 o;uniform float uAlfa;
void main(){float e=exp(-vQ.x*vQ.x*5.)*(1.-smoothstep(.75,1.,abs(vQ.x))),k=1.-vK;o=vec4(mix(vec3(1.,.28,.04),vec3(1.,.72,.34),k*k)*e*k*k*3.1*uAlfa*min(1.,vQ.y*.16),0.);}`;
export const CHISPA_V = `${CAB}layout(location=0)in vec2 aP;layout(location=1)in vec3 aO;layout(location=2)in vec3 aV;layout(location=3)in vec4 aT;uniform vec2 uPant;out vec2 vQ;out vec2 vK;
vec3 en(float e){vec3 p=aO+aV*(1.-exp(-2.6*e))/2.6;p.y-=3.4*e*e;p.x+=sin(e*9.+aT.w*40.)*.05*e;if(p.y<0.)p.y=-p.y*.35;return vec3(p.x,p.y*uEspejo,p.z);}
void main(){float e=uR-aT.x,u=e/aT.y;vK=vec2(u,aT.w);if(e<=0.||u>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}
  vec4 a=uVP*vec4(en(max(0.,e-.028)),1.),b=uVP*vec4(en(e),1.);if(min(a.w,b.w)<.6){gl_Position=vec4(2.,2.,2.,1.);return;}
  vec2 d=(b.xy/b.w-a.xy/a.w)*uPant*.5;float l=length(d);vec2 t=l>1e-4?d/l:vec2(1.,0.),n=vec2(-t.y,t.x);
  vec4 c=aP.x<.5?a:b;float w=aT.z*(1.-u*.55)*uPx*clamp(8./c.w,.5,2.6)*1.15;vQ=aP*2.-1.;
  c.xy+=(n*vQ.y*w+t*vQ.x*w)*2./uPant*c.w;gl_Position=c;}`;
export const CHISPA_F = `${CAB}in vec2 vQ;in vec2 vK;out vec4 o;
void main(){float e=(1.-vQ.y*vQ.y)*smoothstep(-1.,.6,vQ.x)*(1.-smoothstep(.8,1.,vQ.x)),k=1.-vK.x,p=.75+.25*sin(uT*60.*(.4+vK.y)+vK.y*90.);
  o=vec4(mix(vec3(1.,.20,.02),vec3(1.,.74,.36),k)*e*k*(1.+k*6.)*p,0.);}`;
export const MOTA_V = `${CAB}layout(location=0)in vec2 aP;layout(location=1)in vec3 aO;layout(location=2)in vec3 aT;uniform vec2 uPant;out vec2 vQ;out float vK;out float vB;
void main(){float t=uT+uR*.4;vec3 p=aO+vec3(sin(t*.31+aT.x)*.22,mod(t*(.05+.06*aT.z),4.8)*.5,cos(t*.27+aT.x*2.)*.2);
  // la explosión las empuja hacia fuera
  float e=max(0.,uR-${f(T.golpe3)});vec3 d=p-vec3(0.,1.6,0.);p+=normalize(d+1e-3)*(1.-exp(-e*3.))*.9/(.6+dot(d,d)*.3);
  if(p.y<0.){gl_Position=vec4(2.,2.,2.,1.);return;}
  vec3 l=uLuz-p;float b=uFuerza*1.5/(.25+dot(l,l));vec4 c=uVP*vec4(p.x,p.y*uEspejo,p.z,1.);if(c.w<.7){gl_Position=vec4(2.,2.,2.,1.);return;}
  float nit=abs(c.w-8.9)/c.w,w=(aT.y*.8*8.9/c.w+nit*7.)*uPx;vB=1./(1.+nit*nit*70.);
  vK=(b+uFoco*.10)*(.55+.45*sin(t*1.7+aT.x*3.));vQ=aP*2.-1.;c.xy+=vQ*max(w,.8*uPx)*2./uPant*c.w;gl_Position=c;}`;
export const MOTA_F = `${CAB}in vec2 vQ;in float vK;in float vB;out vec4 o;void main(){float r=dot(vQ,vQ);if(r>1.)discard;o=vec4(vec3(1.,.72,.40)*mix(1.-r,.75+.25*r,1.-vB)*vK*vB*1.2*(1.-smoothstep(.8,1.,r)),0.);}`;
export const NUBE_V = `${CAB}layout(location=0)in vec2 aP;layout(location=1)in vec3 aO;layout(location=2)in vec3 aV;layout(location=3)in vec3 aT;uniform vec3 uCam[2];out vec2 vQ;out vec3 vP;out vec2 vK;
void main(){float e=uR-aT.x;vK=vec2(e,aT.z);if(e<0.||e>1.9){gl_Position=vec4(2.,2.,2.,1.);return;}vQ=aP*2.-1.;
  vec3 c=aO+aV*(1.-exp(-e*2.7))/2.7;c.y+=e*.12;float s=aT.y*(.35+1.35*(1.-exp(-e*3.2)));float a=aT.z*6.+e*(aT.z-.5);vec2 q=mat2(cos(a),sin(a),-sin(a),cos(a))*vQ*s;
  vP=vec3(c.x,c.y,c.z)+uCam[0]*q.x+uCam[1]*q.y;gl_Position=uVP*vec4(vP.x,vP.y*uEspejo,vP.z,1.);}`;
export const NUBE_F = `${CAB}${LUZ}in vec2 vQ;in vec3 vP;in vec2 vK;out vec4 o;
void main(){float r=length(vQ);if(r>1.||vP.y<0.)discard;vec4 n=texture(uRuido,vQ*.27+vK.y*3.1+vK.x*.03);float m=texture(uRuido,vQ*.6-vK.y+vK.x*.05).r;
  float a=(1.-smoothstep(.15,1.,r+(n.r-.5)*1.1))*(.35+.9*m)*(1.-exp(-vK.x*26.))*pow(max(0.,1.-vK.x/1.9),1.6)*.40;
  vec3 l,c=punto(vP,l);vec3 col=vec3(.62,.56,.47)*(c*.17+FRIO*.03)*(.5+.8*m);o=vec4(col*a,a*.85);}`;

// ───────── revelado: brillo, haces, tono ─────────
export const BAJA_F = `#version 300 es
precision highp float;in vec2 vU;out vec4 o;uniform sampler2D uA;uniform vec2 uPaso;uniform float uCorte;
void main(){vec3 c=texture(uA,vU).rgb*.5;c+=(texture(uA,vU+uPaso*vec2(1.,1.)).rgb+texture(uA,vU+uPaso*vec2(-1.,1.)).rgb+texture(uA,vU+uPaso*vec2(1.,-1.)).rgb+texture(uA,vU-uPaso).rgb)*.125;
  if(uCorte>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(uCorte*.55,uCorte*1.7,l);c=min(c,vec3(22.));}o=vec4(c,1.);}`;
export const SUBE_F = `#version 300 es
precision highp float;in vec2 vU;out vec4 o;uniform sampler2D uA;uniform vec2 uPaso;uniform float uPeso;
void main(){vec2 p=uPaso;vec3 c=texture(uA,vU).rgb*4.;
  c+=(texture(uA,vU+vec2(p.x,0.)).rgb+texture(uA,vU-vec2(p.x,0.)).rgb+texture(uA,vU+vec2(0.,p.y)).rgb+texture(uA,vU-vec2(0.,p.y)).rgb)*2.;
  c+=texture(uA,vU+p).rgb+texture(uA,vU-p).rgb+texture(uA,vU+vec2(p.x,-p.y)).rgb+texture(uA,vU+vec2(-p.x,p.y)).rgb;o=vec4(c/16.*uPeso,1.);}`;
export const HACES_F = `#version 300 es
precision highp float;in vec2 vU;out vec4 o;uniform sampler2D uA;uniform vec2 uL;uniform float uAsp;
float az(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 d=(uL-vU)/30.*.92;float j=az(gl_FragCoord.xy);vec2 u=vU+d*j;vec3 c=vec3(0.);float w=1.;for(int i=0;i<30;i++){c+=min(texture(uA,u).rgb,vec3(6.))*w;w*=.955;u+=d;}
  vec2 q=(vU-uL)*vec2(uAsp,1.);o=vec4(c/22.*exp(-length(q)*1.5),1.);}`;
export const COMP_F = `#version 300 es
precision highp float;precision highp sampler2D;in vec2 vU;out vec4 o;uniform sampler2D uA,uB,uH;uniform vec4 uK;uniform float uAsp,uT,uTapa;   // uK: brillo, haces, aberración, viñeta
vec3 sRGB(vec3 c){c=max(c,0.);return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}
vec3 tono(vec3 x){return sRGB(clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.));}
float az(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){vec2 c=vU-.5;vec3 s;if(uK.z>.0002){vec2 d=c*uK.z;s=vec3(texture(uA,vU-d).r,texture(uA,vU).g,texture(uA,vU+d).b);}else s=texture(uA,vU).rgb;
  s+=texture(uB,vU).rgb*uK.x+texture(uH,vU).rgb*vec3(1.,.74,.46)*uK.y;
  vec2 q=c*vec2(mix(1.,uAsp,.55),1.);s*=1.-uK.w*smoothstep(.16,.95,dot(q,q)*2.1);
  vec3 t=tono(s);float g=az(gl_FragCoord.xy+fract(uT*7.13)*311.)-.5;t+=g*(.020*(1.-t)+.004);
  o=vec4(clamp(t,0.,1.)*uTapa,1.);}`;

// ───────── la oscuridad se rompe en placas y aparece la web ─────────
export const PLACA_V = `#version 300 es
precision highp float;layout(location=0)in vec2 aP;layout(location=1)in vec2 aC;layout(location=2)in vec4 aD;uniform float uE,uAsp;uniform vec2 uCentro;out vec2 vU;out vec4 vD;out vec2 vP;
void main(){vec2 d=aC-uCentro;float r=length(d)/length(vec2(uAsp,1.)+abs(uCentro)),e=max(0.,uE-.02-r*.40-aD.y*.07);vD=vec4(aD.x,e,length(aP-uCentro),aD.z);vP=aP;
  vU=vec2(aP.x/uAsp,aP.y)*.5+.5;vec3 q=vec3(aP-aC,0.);vec3 k=normalize(vec3(d.y+(aD.y-.5),-d.x+(aD.z-.5),(aD.w-.5)*.9)+1e-3);float a=e*e*(3.6+3.*aD.w);
  float s=sin(a),c=cos(a);q=q*c+cross(k,q)*s+k*dot(k,q)*(1.-c);vec2 p=aC+q.xy+normalize(d+1e-3)*e*(.16+.5*e)-vec2(0.,1.9*e*e*(1.+aD.y));
  float w=1.+q.z*.42+e*e*.9;gl_Position=vec4(p.x/uAsp,p.y,0.,max(w,.15));}`;
export const PLACA_F = `#version 300 es
precision highp float;in vec2 vU;in vec4 vD;in vec2 vP;out vec4 o;uniform sampler2D uA,uRuido;uniform float uE,uPxN;
void main(){vec3 c=texture(uA,clamp(vU,0.,1.)).rgb;float px=fwidth(vD.x),e=vD.y,n=texture(uRuido,vP*.8).r;
  float R=(uE+.26)*4.6,m=1.-smoothstep(R-.5,R,vD.z+(n-.5)*.5),cal=m*exp(-max(0.,e)*3.2);
  vec4 n2=texture(uRuido,vP*.47+.3);float gr=.35+2.6*n2.r*n2.r;
  float sep=smoothstep(.0,.06,e),fi=max(0.,vD.x-px*.9*sep),u=max(uPxN,px);   // al separarse, el filo se suaviza por fuera y el oro se queda dentro
  float li=1.-smoothstep(u*gr*.5,u*(1.1+gr*1.5),fi),ha=exp(-vD.x*30.);
  // la oscuridad, al caer, es mármol negro con vetas
  float ve=1.-smoothstep(0.,.035,abs(texture(uRuido,vP*.36+vD.w).a-.5));
  vec3 pi=vec3(.036,.038,.043)*(.6+1.1*n)+vec3(.13,.108,.072)*ve*(.3+n2.r)+vec3(.10,.095,.085)*(1.-smoothstep(0.,uPxN*3.,vD.x));
  c=mix(c,pi,smoothstep(.0,.16,e));
  c+=(vec3(1.,.80,.46)*li*1.1+vec3(.62,.36,.12)*ha*.36)*cal*(.35+1.1*n2.r);
  float a=(1.-smoothstep(.34,.62,e))*mix(1.,smoothstep(0.,px*1.1,vD.x),sep);o=vec4(c*a,a);}`;
