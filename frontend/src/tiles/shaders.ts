/** One small box, drawn once for each tile. The graphics chip moves every tile, so the page itself stays free. */
export const VERTEX = `#version 300 es
precision highp float;
layout(location=0) in vec3 corner; layout(location=1) in vec3 side; layout(location=2) in float order;
layout(location=3) in vec4 fromPlace; layout(location=4) in vec2 fromLook;
layout(location=5) in vec4 toPlace; layout(location=6) in vec2 toLook;
uniform vec2 screen, centre, finger;
uniform float size, yaw, pitch, change, clock, fromFlat, toFlat, fromCount, toCount, push, pitchOfTiles;
uniform vec3 palette[6]; uniform vec3 ground, shade;
out vec3 colour;

mat3 turnX(float a){ float c=cos(a), s=sin(a); return mat3(1,0,0, 0,c,s, 0,-s,c); }
mat3 turnY(float a){ float c=cos(a), s=sin(a); return mat3(c,0,-s, 0,1,0, s,0,c); }

// a falling tile drops in, rests in its place for a moment, then starts again
void fall(inout vec4 place, inout float spin, float start, float amount){
  if(start<=0. || amount<=0.) return;
  float u=fract(clock*.055+start), f=1.-clamp(u/.72,0.,1.);
  place.xyz+=amount*vec3(sin(start*40.+f*3.)*.35*f, (f*f*.35+f*.65)*2., cos(start*31.)*.25*f-f*.25);
  place.w*=mix(1., smoothstep(0.,.05,u)*(1.-smoothstep(.97,1.,u)), amount);
  spin+=amount*f*9.;
}

void main(){
  float k=smoothstep(order*.55, order*.55+.45, change), flight=k*(1.-k)*4., spin=flight*(1.5+order*4.), number=float(gl_InstanceID);
  vec4 a=fromPlace, b=toPlace;
  fall(a, spin, fromLook.y, 1.-k); fall(b, spin, toLook.y, k);
  if(number>fromCount) a.w=0.;
  if(number>toCount) b.w=0.;
  vec3 place=mix(a.xyz,b.xyz,k)+flight*vec3(sin(order*91.),cos(order*57.),sin(order*23.))*.34;
  mat3 own=turnX(-1.5708*mix(fromFlat,toFlat,k))*turnY(spin*.8)*turnX(spin), view=turnX(pitch)*turnY(yaw);
  vec3 middle=view*place;

  // tiles lift away from the pointer
  vec2 onScreen=centre+vec2(middle.x,-middle.y)*size/(1.-middle.z*.2), away=onScreen-finger; float d=length(away);
  float lift=push*exp(-d*d/(size*size*.035)); middle.z+=lift*.55; middle.xy+=vec2(away.x,-away.y)/max(d,1.)*lift*.16;

  vec3 point=middle+view*(own*(corner*vec3(.46,.46,.17)*pitchOfTiles*mix(a.w,b.w,k)));
  vec2 px=centre+vec2(point.x,-point.y)*size/(1.-point.z*.2);
  gl_Position=vec4(px.x/screen.x*2.-1., 1.-px.y/screen.y*2., -point.z*.16, 1.);

  vec3 paint=mix(palette[int(fromLook.x+.5)], palette[int(toLook.x+.5)], step(.5,k));
  paint=mix(ground, paint, clamp(1.05+middle.z*.32,.28,1.));
  float light=clamp(dot(view*own*side, normalize(vec3(-.45,.65,.75))),0.,1.);
  colour=mix(paint*.42+shade*.12, paint*1.06, smoothstep(0.,.72,light));
}`;

export const FRAGMENT = `#version 300 es
precision mediump float; in vec3 colour; out vec4 pixel; void main(){ pixel=vec4(colour,1.); }`;
