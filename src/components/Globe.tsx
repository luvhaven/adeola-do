import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

const R = 2;
const nodes: [string, number, number, boolean][] = [
  ["Lagos", 6.52, 3.38, true],
  ["London", 51.5, -0.12, true],
  ["Dubai", 25.2, 55.27, true],
  ["Kampala", 0.35, 32.58, true],
  ["us-east", 39, -77.5, false],
  ["eu-west", 50.1, 8.7, false],
  ["asia-se", 1.35, 103.8, false],
  ["af-south", -33.9, 18.4, false],
];
const links: [number, number][] = [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [1, 5], [2, 6], [3, 7], [0, 7], [4, 5]];

function ll(lat: number, lng: number, r = R) {
  const phi = (90 - lat) * (Math.PI / 180);
  const th = (lng + 180) * (Math.PI / 180);
  return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(th), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(th));
}

function Dots() {
  const geo = useMemo(() => {
    const n = 4200;
    const pos = new Float32Array(n * 3);
    const g = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < n; i++) {
      const y = 1 - (i / (n - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      pos.set([Math.cos(g * i) * r * R, y * R, Math.sin(g * i) * r * R], i * 3);
    }
    const b = new THREE.BufferGeometry();
    b.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return b;
  }, []);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { uTime: { value: 0 } },
        vertexShader: `
          uniform float uTime; varying float vFace; varying float vWave;
          void main(){
            vec4 mv = modelViewMatrix * vec4(position,1.0);
            vec3 n = normalize(normalMatrix * normalize(position));
            vFace = dot(n, vec3(0.,0.,1.));
            vWave = sin(position.y*3.0 + uTime*1.2 + position.x*2.0)*.5+.5;
            gl_PointSize = (1.6 + vWave*1.6) * (6.0 / -mv.z);
            gl_Position = projectionMatrix * mv;
          }`,
        fragmentShader: `
          varying float vFace; varying float vWave;
          void main(){
            float d = length(gl_PointCoord-.5); if(d>.5) discard;
            float a = smoothstep(-.15,.6,vFace) * (.25 + vWave*.55);
            vec3 c = mix(vec3(.55,.58,.65), vec3(.77,1.,.3), vWave*smoothstep(.2,1.,vFace));
            gl_FragColor = vec4(c, a);
          }`,
      }),
    [],
  );
  useFrame((s) => (mat.uniforms.uTime.value = s.clock.elapsedTime));
  return <points geometry={geo} material={mat} />;
}

function Arc({ a, b, delay }: { a: THREE.Vector3; b: THREE.Vector3; delay: number }) {
  const { line, curve } = useMemo(() => {
    const mid = a.clone().add(b).multiplyScalar(0.5);
    mid.setLength(R + a.distanceTo(b) * 0.45);
    const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
    const g = new THREE.BufferGeometry().setFromPoints(curve.getPoints(64));
    const line = new THREE.Line(g, new THREE.LineBasicMaterial({ color: "#c4ff4d", transparent: true, opacity: 0.18 }));
    return { line, curve };
  }, [a, b]);
  const pulse = useRef<THREE.Mesh>(null);
  useFrame((s) => {
    const t = ((s.clock.elapsedTime * 0.35 + delay) % 1);
    pulse.current!.position.copy(curve.getPoint(t));
    pulse.current!.scale.setScalar(Math.sin(t * Math.PI) * 1 + 0.01);
  });
  return (
    <>
      <primitive object={line} />
      <mesh ref={pulse}>
        <sphereGeometry args={[0.03, 12, 12]} />
        <meshBasicMaterial color="#eceae4" />
      </mesh>
    </>
  );
}

function World() {
  const g = useRef<THREE.Group>(null);
  const pts = useMemo(() => nodes.map(([, la, lo]) => ll(la, lo)), []);
  useFrame((s, dt) => {
    const grp = g.current!;
    grp.rotation.y += dt * 0.06;
    grp.rotation.x = THREE.MathUtils.lerp(grp.rotation.x, 0.35 + s.pointer.y * 0.15, 0.04);
    grp.rotation.z = THREE.MathUtils.lerp(grp.rotation.z, -0.15 + s.pointer.x * 0.08, 0.04);
  });
  return (
    <group ref={g} rotation={[0.35, -1.9, -0.15]}>
      <mesh>
        <sphereGeometry args={[R * 0.985, 64, 64]} />
        <meshBasicMaterial color="#05060a" />
      </mesh>
      <Dots />
      {links.map(([a, b], i) => <Arc key={i} a={pts[a]} b={pts[b]} delay={i * 0.17} />)}
      {pts.map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[nodes[i][3] ? 0.045 : 0.03, 16, 16]} />
          <meshBasicMaterial color={nodes[i][3] ? "#c4ff4d" : "#8a8f9e"} />
        </mesh>
      ))}
    </group>
  );
}

export default function Globe() {
  return (
    <Canvas camera={{ position: [0, 0, 6.2], fov: 45 }} dpr={[1, 2]} gl={{ antialias: true, alpha: true }}>
      <World />
    </Canvas>
  );
}
