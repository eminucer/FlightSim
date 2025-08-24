
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { FlyControls } from 'three/examples/jsm/controls/FlyControls.js';


export function setupStage(turnOnGridHelper = true) {

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera( 
        75, // Field of view (FOV)
        window.innerWidth / window.innerHeight, // Aspect ratio
        0.1, // Near clipping plane. objects closer than this will not be rendered
        10000 // Far clipping plane. Objects farther than this will not be rendered
    );

    const canvas = document.getElementById('myCanvas'); // Get the canvas element from the HTML
    const renderer = new THREE.WebGLRenderer({canvas}); // Create a WebGL renderer
    renderer.setSize( window.innerWidth, window.innerHeight ); // Set the size of the renderer to fill the window

    /**
     * OrbitControls allows us to control the camera with the mouse,
     */
    // const controls = new OrbitControls(camera, renderer.domElement);

    // // Optional: customize the controls
    // controls.enableDamping = true; // smooth camera motion
    // controls.dampingFactor = 0.05;
    // controls.screenSpacePanning = false; // restrict panning to up/down
    // controls.minDistance = 1;    // min zoom distance
    // controls.maxDistance = 10000;  // max zoom distance
    // //controls.maxPolarAngle = Math.PI / 2; // restrict vertical rotation

    /* gridHelper  */
    if(turnOnGridHelper) {
        const gridHelper = new THREE.GridHelper(100, 100, 0x444444, 0x888888);
        scene.add(gridHelper);
    }

    return { scene, camera, renderer };
}
