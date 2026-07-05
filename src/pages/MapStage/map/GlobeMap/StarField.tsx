import { useMemo } from "react";

export default function StarField({ count = 1500 }: { count?: number }) {
  const positions = useMemo(() => {
    const buffer = new Float32Array(count * 3);
    for (let index = 0; index < count; index += 1) {
      const radius = 34 + Math.random() * 45;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      buffer[index * 3] = radius * Math.sin(phi) * Math.cos(theta);
      buffer[index * 3 + 1] = radius * Math.cos(phi);
      buffer[index * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
    }
    return buffer;
  }, [count]);

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
          count={positions.length / 3}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial color="#9bdfff" opacity={0.78} size={0.08} transparent />
    </points>
  );
}
