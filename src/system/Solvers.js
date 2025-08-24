export class RungeKutte4 {

    static solve(func, yNow, tNow, thrust, dt) {
        
        const k1 = func(tNow, yNow, thrust);
        const k2 = func(tNow + dt / 2, yNow + (dt / 2) * k1, thrust);
        const k3 = func(tNow + dt / 2, yNow + (dt / 2) * k2, thrust);
        const k4 = func(tNow + dt, yNow + dt * k3, thrust);

        // Calculate the next value using the Runge-Kutta formula
        const yNext = yNow + (dt / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
        const tNext = tNow + dt;

        return { yNext, tNext };

    }
}