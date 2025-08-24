import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as THREE from 'three';

const loader = new GLTFLoader();

export function createCube() {
    const geometry = new THREE.BoxGeometry( 1, 1, 1 ); // Create a box geometry with width, height, and depth of 1 unit
    const material = new THREE.MeshStandardMaterial( { color: 0x00ff00 } ); // Use a material that responds to light
    const cube = new THREE.Mesh( geometry, material ); // Create a mesh by combining the geometry and material. Mesh ap
    return cube; // Return the created cube mesh
}

export function loadAircraftModel() {
    return new Promise((resolve, reject) => {
        loader.load('../assets/aircrafts/Falcon_rev.glb', function (gltf) {
            const aircraft = gltf.scene; // The loaded GLTF model is stored in the scene property of the glTF object
            resolve(aircraft); // Resolve the promise with the loaded aircraft model
        }, undefined, function (error) {
            console.error(error);
            reject(error); // Reject the promise if there is an error loading the model
        });
    });
}