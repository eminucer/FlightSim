/**
 * Example function for Runge-Kutta solver.
 * Calculates the acceleration of an aircraft based on thrust, drag, and mass.
 * @param {number} t - Current velocity of the aircraft.
 * @param {number} vel - Velocity of the aircraft.
 * @returns {number} Acceleration of the aircraft.
 */
export function getAcc(t, vel, thrust) {
    const FTrust = thrust; // Thrust force in Newtons
    const m = 9000;       // Mass of the aircraft in kg
    const g = 9.81;       // Gravitational acceleration in m/s^2
    const FDrag = 0.5 * 1.225 * Math.pow(vel, 2) * 0.3; // Drag force

    const FNet = FTrust - FDrag;
    const acceleration = FNet / m; // Calculate acceleration
    return acceleration; // Return the acceleration
}
