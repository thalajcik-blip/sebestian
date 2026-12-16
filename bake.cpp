#include <algorithm>
#include <cmath>
#include <cstdio>
#include <thread>
#include <vector>
#include <atomic>
using namespace std;
using V=float __attribute__((ext_vector_type(3)));
V lo(V a,V b){return {min(a.x,b.x),min(a.y,b.y),min(a.z,b.z)};}
float dot(V a,V b){V c=a*b;return c.x+c.y+c.z;}
V unit(V a){return a/sqrtf(dot(a,a));}
struct Bounds{
 V l=V(1e6f),h=V(-1e6f);
 bool test(V p,V inv,float &t,V *normal=nullptr)const{
 V a=(l-p)*inv,b=(h-p)*inv,c=lo(a,b),d=-lo(-a,-b);
 float m=max({c.x,c.y,c.z});
 if(m>=t||min({d.x,d.y,d.z})<max(.0001f,m))return false;
 if(normal){if(m<.0001f)return false;t=m;int k=m==c.x?0:m==c.y?1:2;*normal=V(0);(*normal)[k]=inv[k]>0?-1:1;}
 return true;
 }
};
struct Object{V p,size;float c,s;int axis,mat;
 V rot(V a,float sign)const{int i=axis;float u=a[i],v=a.y;a[i]=u*c-v*s*sign;a.y=v*c+u*s*sign;return a;}
};
vector<Object> objects;
struct Node{Bounds b;int left=-1,right=-1,start,end;};
vector<Node> nodes;
int build(int i,int j){
 int k=nodes.size();nodes.push_back({});Node n;n.start=i;n.end=j;
 for(int u=i;u<j;u++){auto o=objects[u];V d=o.size;int a=o.axis;d[a]=o.size[a]*o.c+d.y*abs(o.s);d.y=d.y*o.c+o.size[a]*abs(o.s);n.b.l=lo(n.b.l,o.p-d);n.b.h=-lo(-n.b.h,-o.p-d);}
 if(j-i>4){V e=n.b.h-n.b.l;int a=e.x>e.z?0:2;if(e.y>e[a])a=1;int m=(i+j)/2;
 nth_element(objects.begin()+i,objects.begin()+m,objects.begin()+j,[a](Object x,Object y){return x.p[a]<y.p[a];});
 n.left=build(i,m);n.right=build(m,j);}
 nodes[k]=n;return k;
}
void hit(int k,V p,V d,V inv,float &t,V &normal,int &mat){
 auto &n=nodes[k];if(!n.b.test(p,inv,t))return;
 if(n.left>=0){hit(n.left,p,d,inv,t,normal,mat);hit(n.right,p,d,inv,t,normal,mat);return;}
 for(int i=n.start;i<n.end;i++){auto &o=objects[i];V q;
 if(Bounds{-o.size,o.size}.test(o.rot(p-o.p,-1),1.f/o.rot(d,-1),t,&q)){normal=o.rot(q,1);mat=o.mat;}}
}
thread_local unsigned state;
float random01(){state^=state<<13;state^=state>>17;state^=state<<5;return (state+.5)*2.3283064365386963e-10;}
V trace(V p,V n){
 V weight=V(1),sum=V(0),sun=unit(V{-.63f,.65f,-.41f});
 for(int b=0;b<=5;b++){
 float z=2*random01()-1,a=6.283185f*random01(),r=sqrtf(1-z*z);
 V d=unit(n+V{r*cosf(a),z,r*sinf(a)});
 float t=1000;int m=-1;hit(0,p,d,1.f/d,t,n,m);
 if(m<0)return sum+weight*V{.51f,.65f,.85f}*(.5f+.5f*d.y);
 if(b==5)break;
 p+=d*t+n*.002f;
 weight*=m==0?V{.68f,.57f,.44f}:m==1?V{.24f,.15f,.08f}:V{.32f,.21f,.13f};
 if(dot(n,sun)>0){V q;int id=-1;t=1000;hit(0,p,sun,1.f/sun,t,q,id);if(id<0)sum+=weight*dot(n,sun)*V{1.25f,.93f,.58f};}
 }
 return sum;
}
struct Sample{V p,n;};vector<Sample> samples;
int main(){
 int N;scanf("%d",&N);while(N--){float x,y,z,w,h,d,a;int m;scanf("%f%f%f%f%f%f%d%f",&x,&y,&z,&w,&h,&d,&m,&a);a=-a;
 objects.push_back({{x,y,z},V{w,h,d}*.5f,cosf(a),sinf(a),w==4.05f?0:2,m});}
 build(0,objects.size());scanf("%d",&N);
 for(int i=0;i<N;i++){float x,y,z,w,h,s;scanf("%f%f%f%f%f%f",&x,&y,&z,&w,&h,&s);
 int W=i?48:128,H=i?12:128;
 for(int v=0;v<H;v++)for(int u=0;u<W;u++){
 float a=((u+.5f)/W-.5f)*w,b=((v+.5f)/H-.5f)*h;
 samples.push_back({s?V{x,y+b,z+a}:V{x+a,y,z+b},s?V{s,0,0}:V{0,1,0}});}}
 for(int a=0;a<6;a++)for(int z=-16;z<=12;z+=4)for(int y=1;y<=7;y+=3)for(int x=-8;x<=8;x+=4){V n=V(0);n[a/2]=a%2?-1:1;samples.push_back({V{float(x),float(y),float(z)},n});}
 vector<unsigned char> data(samples.size()*4);atomic<int> next{0};vector<thread> pool;
 for(int j=0;j<8;j++)pool.emplace_back([&]{for(;;){int i=next++;if(i>=samples.size())return;state=i+197;auto s=samples[i];V c=V(0);for(int k=0;k<768;k++)c+=trace(s.p,s.n);for(int k=0;k<3;k++)data[i*4+k]=min(255.f,c[k]*180/768);data[i*4+3]=255;}});
 for(auto &t:pool)t.join();fwrite(data.data(),1,data.size(),stdout);fprintf(stderr,"%zu samples sites, 768 spp\n",samples.size());
}
