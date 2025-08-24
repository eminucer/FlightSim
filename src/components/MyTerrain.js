import * as THREE from 'three';
import { createNoise2D } from 'simplex-noise';

// Writing eveything as a function avoids polluting the global scope

const chunkSize = 10000; // size of each terrain chunk
const visibleDistance = 0; // number of chunks around camera
const chunks = new Map();
const noise2D = createNoise2D();
let currentChunk = null; // to keep track of the current chunk being processed
let adjacentChunk = null;


/**
 * Procedural terrain generation
 */
export function createTerrain() {

    const terrainGeo = new THREE.PlaneGeometry(chunkSize, chunkSize, 100, 100); // width, height, widthSegments, heightSegments
    const positions = terrainGeo.attributes.position;

    /**
     * Noise generation for terrain
     */
    for (let i = 0; i < positions.count; i++) {
        const x = positions.getX(i);
        const y = positions.getY(i);
        const noise = noise2D(x * 0.001, y * 0.001) * 200;
        positions.setZ(i, noise);
    }
    positions.needsUpdate = true;
    terrainGeo.computeVertexNormals(); // Important to recompute normals for lighting

    const mat = new THREE.MeshStandardMaterial({ color: 0x228a33, wireframe: false, flatShading: true });
    const terrain = new THREE.Mesh(terrainGeo, mat); 
    terrain.rotateX(-Math.PI / 2);  // Rotate flat to horizontal

    terrainGeo.center(); // Center the geometry
    terrainGeo.translate(0, chunkSize/2 , 0); 

    const box = new THREE.Box3().setFromObject(terrain); 
    const size = new THREE.Vector3();
    box.getSize(size);

    console.log("Width:", size.x);
    console.log("Height:", size.y);
    console.log("Depth:", size.z);
    return terrain;
}


export function updateTerrain(scene, object) {
  const cx = Math.sign(object.position.x) * Math.floor(Math.abs(object.position.x) / chunkSize); // C
  const cz = Math.sign(object.position.z) * Math.floor(Math.abs(object.position.z) / chunkSize);

  for (let x = cx - visibleDistance; x <= cx + visibleDistance; x++) {
    for (let z = cz - visibleDistance; z <= cz + visibleDistance; z++) {
      const key = `${x},${z}`;

      if ( currentChunk != key ) {
        adjacentChunk = currentChunk;
        currentChunk = key;
        const chunk = createTerrain(); // Use the createTerrain function  
        chunk.position.set(x * chunkSize, 0, z * chunkSize);
        chunks.set(key, chunk);
        scene.add(chunk);

        const box = new THREE.Box3().setFromObject(chunk); 
        console.log("Min corner:", box.min); // {x, y, z} lower boundary
        console.log("Max corner:", box.max); // {x, y, z} upper boundary

        console.log(`Added chunk at ${x}, ${z} [${x * chunkSize}, ${z * chunkSize - chunkSize/2}] with position ${object.position.z}`);
      }

      // if (!chunks.has(key)) {
      //   //const chunk = generateChunk(x, z);
      //   const chunk = createTerrain(); // Use the createTerrain function
      //   chunk.position.set(x * chunkSize, 0, z * chunkSize);
      //   scene.add(chunk);
      //   chunks.set(key, chunk);
      //   console.log(`Added chunk at ${x}, ${z} with position ${camera.position.z}`);
      // } else {
      //   needed.add(key);
      // }
    }
  }

  // Remove tiles not needed anymore
  for (const [key, tile] of chunks) {
    if (key == adjacentChunk) {
      console.log(`Deleting chunk at ${key}`);
      scene.remove(tile);
      disposeTile(tile);
      chunks.delete(key);
    }
  }
}

function disposeTile(tile) {
  tile.traverse(obj => {
    if (obj.isMesh) {
      obj.geometry.dispose();
      if (Array.isArray(obj.material)) {
        obj.material.forEach(m => m.dispose());
      } else {
        obj.material.dispose();
      }
    }
  });
}


