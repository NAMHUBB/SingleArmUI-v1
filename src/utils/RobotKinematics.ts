const PI = Math.PI;

type Vec3 = [number, number, number];
type Mat4 = number[][];

function identity(): Mat4 {
  return [[1,0,0,0],[0,1,0,0],[0,0,1,0],[0,0,0,1]];
}
function mul(A: Mat4, B: Mat4): Mat4 {
  const C = identity();
  for (let i=0;i<4;i++) for (let j=0;j<4;j++) {
    C[i][j]=0; for (let k=0;k<4;k++) C[i][j]+=A[i][k]*B[k][j];
  }
  return C;
}
function Rz(a: number): Mat4 {
  const c=Math.cos(a),s=Math.sin(a);
  return [[c,-s,0,0],[s,c,0,0],[0,0,1,0],[0,0,0,1]];
}
function Rx(a: number): Mat4 {
  const c=Math.cos(a),s=Math.sin(a);
  return [[1,0,0,0],[0,c,-s,0],[0,s,c,0],[0,0,0,1]];
}
function Ry(a: number): Mat4 {
  const c=Math.cos(a),s=Math.sin(a);
  return [[c,0,s,0],[0,1,0,0],[-s,0,c,0],[0,0,0,1]];
}
function T(x: number,y: number,z: number): Mat4 {
  return [[1,0,0,x],[0,1,0,y],[0,0,1,z],[0,0,0,1]];
}
function rpyMat(rx: number, ry: number, rz: number): Mat4 {
  return mul(mul(Rx(rx), Ry(ry)), Rz(rz));
}

const JOINTS = [
  { xyz:[0,0,0.1807]         as Vec3, rpy:[0,0,0]      as Vec3 },
  { xyz:[0,0,0]              as Vec3, rpy:[PI/2,0,0]   as Vec3 },
  { xyz:[-0.6127,0,0]        as Vec3, rpy:[0,0,0]      as Vec3 },
  { xyz:[-0.57155,0,0.17415] as Vec3, rpy:[0,0,0]      as Vec3 },
  { xyz:[0,-0.11985,0]       as Vec3, rpy:[PI/2,0,0]   as Vec3 },
  { xyz:[0,0.11655,0]        as Vec3, rpy:[PI/2,PI,PI] as Vec3 },
];

function buildMatrix(q: number[]): Mat4 {
  let M = Rz(PI);
  for (let i = 0; i < 6; i++) {
    const j = JOINTS[i];
    M = mul(mul(M, mul(T(...j.xyz), rpyMat(...j.rpy))), Rz(q[i]));
  }
  return M;
}

export function fk(q: number[]): Vec3 {
  const M = buildMatrix(q);
  return [M[0][3], M[1][3], M[2][3]];
}

export function fkFull(q: number[]): { position: Vec3; rpyDeg: Vec3 } {
  const M = buildMatrix(q);
  const cosRy = Math.sqrt(M[0][0]*M[0][0] + M[1][0]*M[1][0]);
  const R2D = 180 / Math.PI;
  return {
    position: [M[0][3]*1000, M[1][3]*1000, M[2][3]*1000] as Vec3,
    rpyDeg: [
      Math.atan2(M[2][1], M[2][2]) * R2D,
      Math.atan2(-M[2][0], cosRy)  * R2D,
      Math.atan2(M[1][0], M[0][0]) * R2D,
    ] as Vec3,
  };
}

function jacobian(q: number[]): number[][] {
  const h = 1e-5;
  const p0 = fk(q);
  const J = Array(3).fill(null).map(() => Array(6).fill(0));
  for (let j=0;j<6;j++) {
    const qp=[...q]; qp[j]+=h;
    const p=fk(qp);
    for (let i=0;i<3;i++) J[i][j]=(p[i]-p0[i])/h;
  }
  return J;
}

function inv3(M: number[][]): number[][] {
  const [[a,b,c],[d,e,f],[g,h,i]]=M as any;
  const det=a*(e*i-f*h)-b*(d*i-f*g)+c*(d*h-e*g);
  if(Math.abs(det)<1e-12) return M;
  const r=1/det;
  return [
    [(e*i-f*h)*r,(c*h-b*i)*r,(b*f-c*e)*r],
    [(f*g-d*i)*r,(a*i-c*g)*r,(c*d-a*f)*r],
    [(d*h-e*g)*r,(b*g-a*h)*r,(a*e-b*d)*r],
  ];
}

export function ikStep(q: number[], dp: Vec3, alpha=0.8, lam=0.005): number[] {
  const J = jacobian(q);
  const JJt = [[lam,0,0],[0,lam,0],[0,0,lam]];
  for (let i=0;i<3;i++) for (let j=0;j<3;j++)
    for (let k=0;k<6;k++) JJt[i][j]+=J[i][k]*J[j][k];
  const inv = inv3(JJt);
  const v = [0,1,2].map(i => inv[i][0]*dp[0]+inv[i][1]*dp[1]+inv[i][2]*dp[2]);
  return q.map((qi,k)=>qi+alpha*[0,1,2].reduce((s,i)=>s+J[i][k]*v[i],0));
}

export const JOINT_LIMITS = [
  [-2*PI,2*PI],[-2*PI,2*PI],[-PI,PI],
  [-2*PI,2*PI],[-2*PI,2*PI],[-2*PI,2*PI],
];
export function clamp(q: number[]): number[] {
  return q.map((v,i)=>Math.max(JOINT_LIMITS[i][0],Math.min(JOINT_LIMITS[i][1],v)));
}