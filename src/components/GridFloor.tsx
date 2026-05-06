import { Grid } from "@react-three/drei";

export default function GridFloor() {
  return (
    <Grid
      position={[0, 0, 0]}
      args={[20, 20]}
      cellSize={0.1}
      cellThickness={0.5}
      cellColor="#b0bec5"
      sectionSize={0.5}
      sectionThickness={1.2}
      sectionColor="#78909c"
      fadeDistance={8}
      fadeStrength={1}
      infiniteGrid={false}
    />
  );
}