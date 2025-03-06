const canvas = document.getElementById("renderCanvas");
const engine = new BABYLON.Engine(canvas, true);

const createScene = function () {
    // Creates a basic Babylon Scene object
    const scene = new BABYLON.Scene(engine);
    scene.clearColor = new BABYLON.Color4(0, 0, 0, 1);
    
    // Creates and positions an arc rotate camera
    const camera = new BABYLON.ArcRotateCamera("camera", -Math.PI / 2, Math.PI / 2.5, 50, new BABYLON.Vector3(0, 0, 0), scene);
    
    // This attaches the camera to the canvas
    camera.attachControl(canvas, true);
    camera.lowerRadiusLimit = 0.5; // Allow closer zoom to see small planets
    camera.upperRadiusLimit = 300; // Allow zooming out to see entire system
    
    // Camera inertia settings for smoother movement
    camera.inertia = 0.7;
    camera.wheelPrecision = 50;
    
    // Create a light for the scene
    const light = new BABYLON.HemisphericLight("light", new BABYLON.Vector3(0, 1, 0), scene);
    light.intensity = 0.7;
    
    // Add a point light to simulate the sun
    const sunLight = new BABYLON.PointLight("sunLight", new BABYLON.Vector3(0, 0, 0), scene);
    sunLight.intensity = 1.5;
    sunLight.diffuse = new BABYLON.Color3(1, 0.8, 0.5);
    
    // Create the sun - scaled size: the Sun is about 109 times Earth's diameter
    const sunRadius = 5.5;
    const sun = BABYLON.MeshBuilder.CreateSphere("sun", { diameter: sunRadius * 2, segments: 32 }, scene);
    const sunMaterial = new BABYLON.StandardMaterial("sunMaterial", scene);
    sunMaterial.emissiveColor = new BABYLON.Color3(1, 0.7, 0);
    sunMaterial.diffuseColor = new BABYLON.Color3(0, 0, 0);
    sunMaterial.specularColor = new BABYLON.Color3(0, 0, 0);
    sun.material = sunMaterial;
    
    // Create Earth - scaled to realistic proportions
    const earthRadius = 0.05; // Earth is very small compared to the Sun
    const earth = BABYLON.MeshBuilder.CreateSphere("earth", { diameter: earthRadius * 2, segments: 32 }, scene);
    const earthMaterial = new BABYLON.StandardMaterial("earthMaterial", scene);
    earthMaterial.diffuseColor = new BABYLON.Color3(0.2, 0.5, 0.8);
    earthMaterial.specularColor = new BABYLON.Color3(0.2, 0.2, 0.2);
    earth.material = earthMaterial;
    
    // Create atmospheres effect for Earth - slightly larger than Earth
    const earthAtmosphere = BABYLON.MeshBuilder.CreateSphere("earthAtmosphere", { diameter: earthRadius * 2.1, segments: 32 }, scene);
    const atmosphereMaterial = new BABYLON.StandardMaterial("atmosphereMaterial", scene);
    atmosphereMaterial.diffuseColor = new BABYLON.Color3(0.5, 0.7, 1.0);
    atmosphereMaterial.alpha = 0.3;
    atmosphereMaterial.specularColor = new BABYLON.Color3(0, 0, 0);
    earthAtmosphere.material = atmosphereMaterial;
    
    // Position Earth - Earth is about 149.6 million km from Sun, scaled down
    const earthOrbitRadius = 15;
    earth.position.x = earthOrbitRadius;
    earthAtmosphere.position = earth.position.clone();
    
    // Create the Moon - scaled to realistic proportions
    const moonRadius = 0.0136; // Moon is about 27% of Earth's diameter
    const moon = BABYLON.MeshBuilder.CreateSphere("moon", { diameter: moonRadius * 2, segments: 32 }, scene);
    const moonMaterial = new BABYLON.StandardMaterial("moonMaterial", scene);
    moonMaterial.diffuseColor = new BABYLON.Color3(0.8, 0.8, 0.8);
    moon.material = moonMaterial;
    
    // Position the Moon - Moon is about 384,400 km from Earth, scaled down
    const moonOrbitRadius = 0.4;
    moon.position = new BABYLON.Vector3(earth.position.x + moonOrbitRadius, 0, 0);
    
    // Create Mars - scaled to realistic proportions
    const marsRadius = 0.027; // Mars is about 53% of Earth's diameter
    const mars = BABYLON.MeshBuilder.CreateSphere("mars", { diameter: marsRadius * 2, segments: 32 }, scene);
    const marsMaterial = new BABYLON.StandardMaterial("marsMaterial", scene);
    marsMaterial.diffuseColor = new BABYLON.Color3(0.9, 0.3, 0.1);
    mars.material = marsMaterial;
    
    // Position Mars - Mars is about 227.9 million km from Sun, scaled down
    const marsOrbitRadius = 22.8;
    mars.position.x = marsOrbitRadius;
    
    // Create a starfield background
    createStarfield(scene);
    
    // Create asteroids
    const asteroids = [];
    for (let i = 0; i < 20; i++) {
        createAsteroid(scene, asteroids);
    }
    
    // Animation variables
    let earthOrbitSpeed = 0.005;
    let marsOrbitSpeed = 0.003;
    let moonOrbitSpeed = 0.015;
    let earthAngle = 0;
    let marsAngle = Math.PI / 3; // Offset Mars position
    let moonAngle = 0;
    let orbiting = true;
    
    // Register controls
    const toggleOrbitBtn = document.getElementById("toggleOrbit");
    const addAsteroidBtn = document.getElementById("addAsteroid");
    const resetCameraBtn = document.getElementById("resetCamera");
    
    toggleOrbitBtn.addEventListener("click", function() {
        orbiting = !orbiting;
    });
    
    addAsteroidBtn.addEventListener("click", function() {
        createAsteroid(scene, asteroids);
    });
    
    resetCameraBtn.addEventListener("click", function() {
        camera.alpha = -Math.PI / 2;
        camera.beta = Math.PI / 2.5;
        camera.radius = 50;
    });
    
    // Animation loop
    scene.registerBeforeRender(function() {
        if (orbiting) {
            // Rotate Earth around the Sun
            earthAngle += earthOrbitSpeed;
            earth.position.x = Math.cos(earthAngle) * earthOrbitRadius;
            earth.position.z = Math.sin(earthAngle) * earthOrbitRadius;
            earthAtmosphere.position = earth.position.clone();
            
            // Rotate Earth on its axis
            earth.rotation.y += 0.01;
            earthAtmosphere.rotation.y += 0.01;
            
            // Rotate the Moon around Earth
            moonAngle += moonOrbitSpeed;
            moon.position.x = earth.position.x + Math.cos(moonAngle) * moonOrbitRadius;
            moon.position.z = earth.position.z + Math.sin(moonAngle) * moonOrbitRadius;
            
            // Rotate Mars around the Sun
            marsAngle += marsOrbitSpeed;
            mars.position.x = Math.cos(marsAngle) * marsOrbitRadius;
            mars.position.z = Math.sin(marsAngle) * marsOrbitRadius;
            
            // Rotate Mars on its axis
            mars.rotation.y += 0.008;
            
            // Rotate the Sun
            sun.rotation.y += 0.001;
        }
        
        // Animate asteroids
        for (let asteroid of asteroids) {
            updateAsteroid(asteroid);
        }
    });
    
    return scene;
};

function createStarfield(scene) {
    const stars = BABYLON.MeshBuilder.CreateSphere("stars", { diameter: 500, segments: 32 }, scene);
    const starsMaterial = new BABYLON.StandardMaterial("starsMaterial", scene);
    
    // Generate a star field texture procedurally
    const starsTexture = new BABYLON.DynamicTexture("starsTexture", 1024, scene);
    const ctx = starsTexture.getContext();
    
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, 1024, 1024);
    
    // Draw stars
    for (let i = 0; i < 1000; i++) {
        const x = Math.random() * 1024;
        const y = Math.random() * 1024;
        const radius = Math.random() * 1.5;
        const brightness = Math.random() * 0.8 + 0.2;
        
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${brightness})`;
        ctx.fill();
    }
    
    starsTexture.update();
    
    // Apply the texture
    starsMaterial.diffuseTexture = starsTexture;
    starsMaterial.emissiveColor = new BABYLON.Color3(1, 1, 1);
    starsMaterial.backFaceCulling = false;
    stars.material = starsMaterial;
    
    // Flip the normals so we can see the stars from inside
    stars.invertNormals = true;
}

function createAsteroid(scene, asteroidArray) {
    const size = Math.random() * 0.01 + 0.005; // Smaller asteroid size to match scale
    const asteroid = BABYLON.MeshBuilder.CreatePolyhedron("asteroid", { 
        type: Math.floor(Math.random() * 5), 
        size: size 
    }, scene);
    
    // Create a rough rocky material
    const asteroidMaterial = new BABYLON.StandardMaterial("asteroidMat", scene);
    asteroidMaterial.diffuseColor = new BABYLON.Color3(
        0.4 + Math.random() * 0.2, 
        0.4 + Math.random() * 0.1, 
        0.4 + Math.random() * 0.1
    );
    asteroidMaterial.specularColor = new BABYLON.Color3(0.1, 0.1, 0.1);
    asteroid.material = asteroidMaterial;
    
    // Position the asteroid in the belt (between Earth and Mars)
    const radius = 19 + Math.random() * 1.5; // Asteroid belt between Earth and Mars orbits
    const angle = Math.random() * Math.PI * 2;
    const heightVariation = (Math.random() - 0.5) * 2;
    
    asteroid.position.x = Math.cos(angle) * radius;
    asteroid.position.z = Math.sin(angle) * radius;
    asteroid.position.y = heightVariation;
    
    // Add rotation and movement properties
    asteroid.rotationSpeed = new BABYLON.Vector3(
        Math.random() * 0.02 - 0.01,
        Math.random() * 0.02 - 0.01,
        Math.random() * 0.02 - 0.01
    );
    
    asteroid.orbitSpeed = Math.random() * 0.002 + 0.001;
    asteroid.orbitRadius = radius;
    asteroid.orbitAngle = angle;
    asteroid.orbitYVariation = heightVariation;
    
    asteroidArray.push(asteroid);
    return asteroid;
}

function updateAsteroid(asteroid) {
    // Rotate the asteroid
    asteroid.rotation.x += asteroid.rotationSpeed.x;
    asteroid.rotation.y += asteroid.rotationSpeed.y;
    asteroid.rotation.z += asteroid.rotationSpeed.z;
    
    // Move the asteroid in its orbit
    asteroid.orbitAngle += asteroid.orbitSpeed;
    asteroid.position.x = Math.cos(asteroid.orbitAngle) * asteroid.orbitRadius;
    asteroid.position.z = Math.sin(asteroid.orbitAngle) * asteroid.orbitRadius;
    asteroid.position.y = asteroid.orbitYVariation;
}

const scene = createScene();

// Register a render loop
engine.runRenderLoop(function () {
    scene.render();
});

// Handle browser resize
window.addEventListener("resize", function () {
    engine.resize();
});