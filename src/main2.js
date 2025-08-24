import { setupStage } from  "./components/Setup.js";
import * as THREE from 'three';
import { Terrain } from 'three.terrain.js/build/THREE.Terrain.Module.mjs';
import './components/Lighting.js';
import { createCube, loadAircraftModel } from './components/LoadAssets.js';
import { createTerrain, updateTerrain, createTerrain2 } from "./components/MyTerrain.js";
import { setupLight } from './components/Lighting.js';
import { gameLoop } from "./components/GameLoop.js";
import { RungeKutte4 } from "./system/Solvers.js";
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { getAcc } from "./system/Physics.js";

import { FlyControls } from 'three/examples/jsm/controls/FlyControls.js';
import { ConstNode } from "three/webgpu";

const { scene, camera, renderer } = setupStage(); // Initialize the stage with grid helper enabled
const clock = new THREE.Clock();

//scene.add(createTerrain()); // Add the terrain to the scene
scene.add(setupLight()); // Add the directional light to the scene

scene.background = new THREE.Color(0x87ceeb); // sky blue

const aircraft = await loadAircraftModel(); // Load the aircraft model using the function from LoadAssets.js
aircraft.scale.multiplyScalar(1); // shrink to half
scene.add(aircraft); // Add the aircraft model to the scene
aircraft.position.set( 0, 200, 0 ); // Set the position of the aircraft model

const controls = new FlyControls(camera, renderer.domElement);
controls.movementSpeed = 2000;
controls.rollSpeed = Math.PI / 8;
controls.dragToLook = true;

const offset = new THREE.Vector3(0, 5, 20); // relative offset

// Creata orbit controls for camera movement
let keys = {};
let pressedKeys = {};

window.addEventListener("keydown", (e) => keys[e.key.toLowerCase()] = true);
window.addEventListener("keyup", (e) => keys[e.key.toLowerCase()] = false);

let isFreeCamera = false;

window.addEventListener("keypress", (e) => {
    const key = e.key.toLowerCase();
    pressedKeys[key] = !pressedKeys[key];
    if (pressedKeys["o"]) {
        console.log("Free camera mode ON");
        isFreeCamera = true;
    } else {
        console.log("Free camera mode OFF");
        isFreeCamera = false;
    }
});

let velocity = 300; // Initial velocity of the aircraft
let thrust = 50e3;
let text = document.getElementById("overlayText");
let velPrev = velocity;
let dvdt = 0; // Change in velocity over time

// Smoothly follow the aircraft with the camera
const cameraOffset = offset.clone().applyQuaternion(aircraft.quaternion);
camera.position.copy(aircraft.position).add(cameraOffset);

// Create bounding box for the whole aircraft (all children included)
const box = new THREE.Box3().setFromObject(aircraft);

// Get size
const size = new THREE.Vector3();
box.getSize(size);

console.log("Aircraft size: ", size);

function animate() {
    const delta = clock.getDelta();
    const elapsed = clock.getElapsedTime();

    if (!isFreeCamera) {
        // Move forward (W)
        if (keys["w"]) {
            thrust += 500;
            thrust = Math.min(thrust, 130e3);
        } else if (keys["s"]){
            thrust -= 500;
            thrust = Math.max(thrust, 0);
        } else if (keys[" "]){
            aircraft.position.y += 1; // Move forward
        } 
        else if (keys["shift"]){
            aircraft.position.y -= 1; // Move forward
        } 
        else {
            thrust = 50e3;
        }
    }

    velocity = RungeKutte4.solve(getAcc, velocity, elapsed, thrust, delta).yNext;
    dvdt = (velocity - velPrev) / delta; // Calculate change in velocity over time
    velPrev = velocity;

    aircraft.position.z -= velocity * delta;

    if (elapsed % 0.2 >= 0.05) {
        text.innerHTML = `Accelaration: ${getAcc(elapsed, velocity, thrust).toFixed(2)} m/s²
                        <br>Velocity: ${velocity.toFixed(2)} m/s at t = ${elapsed.toFixed(2)} s
                        <br>FDrag: ${((0.5 * 1.225 * Math.pow(velocity, 2) * 0.3)/1000).toFixed(2)} kN
                        <br>dv/dt: ${(dvdt).toFixed(2)} m/s²
                        <br>Thrust: ${thrust.toFixed(2)/1000} kN
                        <br>Distance Z: ${aircraft.position.z.toFixed(2)} m
                        <br>Distance X: ${aircraft.position.x.toFixed(2)} m
                        <br>deltaT : ${delta.toFixed(3)} s`;
    }

    if (isFreeCamera) {
        controls.update(delta);
        //camera.lookAt(aircraft.position);
    } else {
        // tracking camera mode
        const cameraOffset = offset.clone().applyQuaternion(aircraft.quaternion);
        camera.position.copy(aircraft.position).add(cameraOffset);
        camera.lookAt(aircraft.position);
    }

    updateTerrain(scene, camera, aircraft); // Update the terrain based on camera position
    renderer.render(scene, camera);
}

renderer.setAnimationLoop( animate );