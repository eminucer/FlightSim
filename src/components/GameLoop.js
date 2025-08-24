export function gameLoop(scene, camera, renderer, controls) {
    function animate() {
        requestAnimationFrame(animate); // Request the next frame

        controls.update(); // Update the controls for smooth movement
        renderer.render(scene, camera); // Render the scene from the perspective of the camera
    }

    animate(); // Start the animation loop
}
