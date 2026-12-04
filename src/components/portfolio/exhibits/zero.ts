// Adapted from Habel2005/zero-digital-creative-studio, index.html.
// Lift the dark fluid palette for a small display and composite the wordmark.
export const fluid = `
    precision highp float;
    varying vec2 vUv;
    uniform sampler2D lettering;
    uniform float gain;
    uniform float uT;
    uniform vec2 uM;

    vec3 m289(vec3 x){return x-floor(x*(1./289.))*289.;}
    vec4 m289(vec4 x){return x-floor(x*(1./289.))*289.;}
    vec4 perm(vec4 x){return m289(((x*34.)+1.)*x);}
    vec4 tis(vec4 r){return 1.79284291400159-.85373472095314*r;}

    float sn(vec3 v){
      const vec2 C=vec2(1./6.,1./3.);
      const vec4 D=vec4(0.,.5,1.,2.);
      vec3 i=floor(v+dot(v,C.yyy));
      vec3 x0=v-i+dot(i,C.xxx);
      vec3 g=step(x0.yzx,x0.xyz);
      vec3 l=1.-g;
      vec3 i1=min(g.xyz,l.zxy);
      vec3 i2=max(g.xyz,l.zxy);
      vec3 x1=x0-i1+C.xxx;
      vec3 x2=x0-i2+C.yyy;
      vec3 x3=x0-D.yyy;
      i=m289(i);
      vec4 p=perm(perm(perm(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
      float n_=.142857142857;
      vec3 ns=n_*D.wyz-D.xzx;
      vec4 j=p-49.*floor(p*ns.z*ns.z);
      vec4 x_=floor(j*ns.z);
      vec4 y_=floor(j-7.*x_);
      vec4 x=x_*ns.x+ns.yyyy;
      vec4 y=y_*ns.x+ns.yyyy;
      vec4 h=1.-abs(x)-abs(y);
      vec4 b0=vec4(x.xy,y.xy);
      vec4 b1=vec4(x.zw,y.zw);
      vec4 s0=floor(b0)*2.+1.;
      vec4 s1=floor(b1)*2.+1.;
      vec4 sh=-step(h,vec4(0.));
      vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
      vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
      vec3 p0=vec3(a0.xy,h.x);
      vec3 p1=vec3(a0.zw,h.y);
      vec3 p2=vec3(a1.xy,h.z);
      vec3 p3=vec3(a1.zw,h.w);
      vec4 norm=tis(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
      p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
      vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);
      m=m*m;
      return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
    }

    void main(){
      vec2 uv=vUv;
      vec2 m=uM;
      float t=uT*.09;

      /* domain warp */
      float wx=sn(vec3(uv*1.6,t+5.))*.14;
      float wy=sn(vec3(uv*1.6+.5,t+9.))*.14;
      vec2 wuv=uv+vec2(wx,wy)*.45;

      float n1=sn(vec3(wuv*2.1+m*.35,t))*.5+.5;
      float n2=sn(vec3(wuv*4.4-m*.2,t*1.35+7.))*.5+.5;
      float n3=sn(vec3(wuv*9.,t*.55+15.))*.5+.5;
      float n=pow(n1*.44+n2*.34+n3*.22,1.55);

      /* mouse glow */
      float md=length(uv-m);
      float mg=(1.-smoothstep(.0,.55,md))*.1;

      /* color mixing — dark fluid palette */
      vec3 c0=vec3(.013,.013,.02);
      vec3 c1=vec3(.048,.014,.075);
      vec3 c2=vec3(.085,.02,.008);
      vec3 c3=vec3(.01,.038,.058);
      vec3 c4=vec3(.055,.045,.005);

      vec3 col=mix(c0,c1,n1);
      col=mix(col,c2,n2*n3*.85+mg*.8);
      col=mix(col,c3,n3*.22);
      col=mix(col,c4,pow(n2,3.)*.3);
      col+=vec3(mg*.5,mg*.15,mg*.9);

      /* vignette */
      float vig=1.-smoothstep(.2,.88,length(uv-.5)*1.95);
      col *= 3.4 + 2.0 * vig;
      float ribbon = 1. - smoothstep(.0,.18,abs(n-.49));
      col += vec3(.64,.29,.10) * pow(ribbon,2.) * (.45+n2);
      col = mix(col,vec3(.98),texture2D(lettering,uv).a);

      gl_FragColor=vec4(col * gain,1.);
    }
  `;
