import * as THREE from 'three';
import { createNoise2D } from 'simplex-noise';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Sky } from 'three/examples/jsm/objects/Sky.js';

// We need three things to set up a basic scene: a scene, a camera, and a renderer.
// The scene is where we will place all our objects, the camera is what we will use
// to view the scene, and the renderer is what will draw the scene to the screen.
// We will also add a simple cube to the scene to demonstrate the setup.

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera( 
    75, // Field of view (FOV)
    window.innerWidth / window.innerHeight, // Aspect ratio
    0.1, // Near clipping plane. objects closer than this will not be rendered
    1000 // Far clipping plane. Objects farther than this will not be rendered
);

window.addEventListener("keydown", function (event) {
  const keysToPrevent = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "];
  if (keysToPrevent.includes(event.key)) {
    event.preventDefault();
  }
});

const canvas = document.getElementById('myCanvas'); // Get the canvas element from the HTML
const renderer = new THREE.WebGLRenderer({canvas}); // Create a WebGL renderer
renderer.setSize( window.innerWidth, window.innerHeight ); // Set the size of the renderer to fill the window
/* setSize(window.innerWidth/2, window.innerHeight/2, false) 
will render your app at half resolution, given that your <canvas> has 100% width and height. */

/* OrbitControls allows us to control the camera with the mouse,
   enabling us to rotate, zoom, and pan the camera around the scene.
   It is a part of the three.js library and needs to be imported separately. */
const controls = new OrbitControls(camera, renderer.domElement);

// Optional: customize the controls
controls.enableDamping = true; // smooth camera motion
controls.dampingFactor = 0.05;
controls.screenSpacePanning = false; // restrict panning to up/down
controls.minDistance = 1;    // min zoom distance
controls.maxDistance = 100;  // max zoom distance
controls.maxPolarAngle = Math.PI / 2; // restrict vertical rotation

/* gridHelper  */
const gridHelper = new THREE.GridHelper(100, 100, 0x444444, 0x888888);
scene.add(gridHelper);

//document.body.appendChild( renderer.domElement ); // renderer.domElement is the <canvas> element that will display the scene

const geometry = new THREE.BoxGeometry( 1, 1, 1 ); // Create a box geometry with width, height, and depth of 1 unit
const material = new THREE.MeshStandardMaterial( { color: 0x00ff00 } ); // Use a material that responds to light
const cube = new THREE.Mesh( geometry, material ); // Create a mesh by combining the geometry and material. Mesh applies the material to the geometry

scene.add( cube ); // Add the cube to the scene. This automatically adds to the coordinate (0, 0, 0) in the scene, which is inside the camera's view

const loader = new GLTFLoader();

// Add a light to the scene so the GLTF model and cube are visible
// const light = new THREE.DirectionalLight(0xffffff, 1);
// light.position.set(5, 10, 7.5);
// scene.add(light);

// Optionally, add ambient light for softer shadows
// const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
// scene.add(ambientLight);

let aircraft;
let leftFlap;
let rightFlap;

loader.load( '../assets/aircrafts/Falcon_rev.glb', function ( gltf ) {
  aircraft = gltf.scene; // The loaded GLTF model is stored in the scene property of the glTF object
  scene.add( gltf.scene );
  aircraft.position.set( 0, 5, 0 ); // Set the position of the aircraft model
  // Traverse the model and log or modify parts
  aircraft.traverse((child) => {
    if (child.isMesh) {
      console.log('Found mesh:', child.name);
      if (child.name === 'LeftFlap') {
        //child.material.color.set(0xff0000); // Change the color of the flaps to red
        leftFlap = child; // Store the left flap mesh for later use
      }
      else if (child.name === 'RightFlap') {
        //child.material.color.set(0x0000ff); // Change the color of the right flap to blue
        rightFlap = child; // Store the right flap mesh for later use
      }
      // Example: change color
      //child.material.color.set(0xff0000);
    }
    })  

}, undefined, function ( error ) {
  console.error( error );
} );

let keys = {};

window.addEventListener("keydown", (e) => keys[e.key.toLowerCase()] = true);
window.addEventListener("keyup", (e) => keys[e.key.toLowerCase()] = false);

camera.position.z = 15; // Therefore, we move the camera back 5 units on the z-axis to see the cube

const offset = new THREE.Vector3(0, 5, 20); // relative offset


/**
 * Procedural terrain generation
 */
const terrainGeo = new THREE.PlaneGeometry(1000, 1000, 20, 20); // width, height, widthSegments, heightSegments
const noise2D = createNoise2D();
const positions = terrainGeo.attributes.position;

/**
 * Sky generation
 */
scene.background = new THREE.Color(0x87ceeb); // sky blue

/**
 * Noise generation for terrain
 */
for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i);
    const y = positions.getY(i);
    const noise = noise2D(x * 0.005, y * 0.005);
    positions.setZ(i, noise * 20);
}
positions.needsUpdate = true;
terrainGeo.computeVertexNormals(); // Important to recompute normals for lighting

const mat = new THREE.MeshStandardMaterial({ color: 0x228a33, wireframe: false });
const terrain = new THREE.Mesh(terrainGeo, mat); 
terrain.rotation.x = -Math.PI / 2;  // Rotate flat to horizontal
scene.add(terrain);

// Add light to illuminate the terrain
const directionalLight = new THREE.DirectionalLight(0xffffff, 5);
directionalLight.position.set(5, 10, 50); // x, y, z
scene.add(directionalLight);

// Renderer is set, but it still needs to render the scene
function animate() {
  //requestAnimationFrame( animate ); // This will call the animate function on every fram
  
  //controls.update(); // required if enableDamping is true  
  cube.rotation.x += 0.01;
  cube.rotation.y += 0.01;

  // Move forward (W)
  if (keys["w"]) {
    aircraft.position.z -= 0.5;
  }
  // Move backward (S)
  if (keys["s"]) {
    aircraft.position.z += 0.5;
  }
  // Move left (A)
  if (keys["a"]) {
    aircraft.position.x -= 0.5;
  }
  // Move right (D)
  if (keys["d"]) {
    aircraft.position.x += 0.5;
  }
  // Move up (Space)
  if (keys[" "]) {
    aircraft.position.y += 0.5;
  }
  // Move down (Shift)    
  if (keys["shift"]) {
    aircraft.position.y -= 0.5;
}
// Q key to rotate left
const axis = new THREE.Vector3(1, 0, 0); // Local X-axis
axis.normalize(); // Normalize the axis vector to ensure it has a length of 1
  if (keys["q"]) {
    leftFlap.rotateOnAxis(axis, 0.1); // Rotate left flap when moving left
    rightFlap.rotateOnAxis(axis, -0.1); // Rotate left flap when moving left
  }
// E key to rotate right
  if (keys["e"]) {
    leftFlap.rotateOnAxis(axis, -0.1); // Rotate left flap when moving left
    rightFlap.rotateOnAxis(axis, 0.1); // Rotate left flap when moving left
  }

  if(aircraft) {
    camera.position.copy(aircraft.position).add(offset);
    camera.lookAt(aircraft.position);
  }

  //camera.lookAt(aircraft.position); // camera will always look at the aircraft position
  renderer.render( scene, camera );

}

renderer.setAnimationLoop( animate ); // This will call the animate function on every frame, which will update the cube's rotation and render the scene