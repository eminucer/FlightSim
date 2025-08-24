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
    const noise2D = createNoise2D();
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

    const box = new THREE.Box3().setFromObject(terrain); 
    const size = new THREE.Vector3();
    box.getSize(size);

    console.log("Width:", size.x);
    console.log("Height:", size.y);
    console.log("Depth:", size.z);
    // console.log("Min corner:", box.min); // {x, y, z} lower boundary
    // console.log("Max corner:", box.max); // {x, y, z} upper boundary

    return terrain;
}


function generateChunk(x, z) {
  const geometry = new THREE.PlaneGeometry(chunkSize, chunkSize, 64, 64);
  geometry.rotateX(-Math.PI / 2);

  const positions = geometry.attributes.position;
  for (let i = 0; i < positions.count; i++) {
    const px = positions.getX(i) + x * chunkSize;
    const pz = positions.getZ(i) + z * chunkSize;
    const height = noise2D(px * 0.01, pz * 0.01) * 10; // Simplex/Perlin
    positions.setY(i, height);
  }
  positions.needsUpdate = true;

  const mesh = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({ color: 0x228822, flatShading: true })
  );
  mesh.position.set(x * chunkSize, 0, z * chunkSize);
  return mesh;
}

export function updateTerrain(scene, camera, object) {
  const cx = Math.sign(object.position.x) * Math.floor(Math.abs(object.position.x) / chunkSize); // C
  const cz = Math.sign(object.position.z) * Math.floor(Math.abs(object.position.z) / chunkSize);

  for (let x = cx - visibleDistance; x <= cx + visibleDistance; x++) {
    for (let z = cz - visibleDistance; z <= cz + visibleDistance; z++) {
      const key = `${x},${z}`;

      if ( currentChunk != key ) {
        adjacentChunk = currentChunk;
        currentChunk = key;
        const chunk = createTerrain(); // Use the createTerrain function  
        chunk.position.set(x * chunkSize, 0, z * chunkSize - chunkSize/2); // TODO: Signs are not correct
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

export function createTerrain2() {
    // Generate a terrain
    var xS = 63, yS = 63;
    terrainScene = THREE.Terrain({
        easing: THREE.Terrain.Linear,
        frequency: 2.5,
        heightmap: THREE.Terrain.DiamondSquare,
        material: new THREE.MeshBasicMaterial({color: 0x5566aa}),
        maxHeight: 100,
        minHeight: -100,
        steps: 1,
        xSegments: xS,
        xSize: 1024,
        ySegments: yS,
        ySize: 1024,
    });
    // Assuming you already have your global scene, add the terrain to it

    // Optional:
    // Get the geometry of the terrain across which you want to scatter meshes
    var geo = terrainScene.children[0].geometry;
    // Add randomly distributed foliage
    decoScene = THREE.Terrain.ScatterMeshes(geo, {
        mesh: new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 12, 6)),
        w: xS,
        h: yS,
        spread: 0.02,
        randomness: Math.random,
    });
    terrainScene.add(decoScene);

    return terrainScene;
}

