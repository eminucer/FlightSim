import * as THREE from 'three';

export function setupLight() {
    /**
     * Directional light simulates sunlight, casting shadows and highlights
     */
    const directionalLight = new THREE.DirectionalLight(0xffffff, 5);
    directionalLight.position.set(5, 10, 50); // x, y, z
    return directionalLight;
}
