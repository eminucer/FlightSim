class BaseAircraft {
    constructor() {
        this.position = { x: 0, y: 0, z: 0 }; // Initial position of the aircraft
        this.rotation = { x: 0, y: 0, z: 0 }; // Initial rotation of the aircraft
        this.speed = 0; // Speed of the aircraft
        this.direction = { x: 0, y: 0, z: 1 }; // Direction vector of the aircraft
    }

    updatePosition(deltaTime) {
        // Update the position based on speed and direction
        this.position.x += this.direction.x * this.speed * deltaTime;
        this.position.y += this.direction.y * this.speed * deltaTime;
        this.position.z += this.direction.z * this.speed * deltaTime;
    }
}