export interface TreeConfig {
  rotationSpeed: number;
  lightIntensity: number;
  lightColor: string;
  bloomThreshold: number;
  bloomStrength: number;
  ornamentColor: string;
  showParticles: boolean;
  isScattered: boolean;
}

export type TreeAction = 
  | { type: 'SET_ROTATION_SPEED'; payload: number }
  | { type: 'SET_LIGHT_INTENSITY'; payload: number }
  | { type: 'SET_LIGHT_COLOR'; payload: string }
  | { type: 'TOGGLE_PARTICLES' }
  | { type: 'TOGGLE_SCATTER' }
  | { type: 'RESET' };

declare global {
  namespace JSX {
    interface IntrinsicElements {
      mesh: any;
      group: any;
      pointLight: any;
      spotLight: any;
      ambientLight: any;
      instancedMesh: any;
      points: any;
      meshStandardMaterial: any;
      sphereGeometry: any;
      cylinderGeometry: any;
      coneGeometry: any;
      boxGeometry: any;
      torusGeometry: any;
      octahedronGeometry: any;
      foliageMaterial: any;
    }
  }
}