
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// ==========================================
// HUGO PORTFOLIO — INTERAÇÕES
// ==========================================

// MENU MOBILE

const menuToggle = document.getElementById('menuToggle');
const menu = document.getElementById('menu');

menuToggle?.addEventListener('click', () => {
    menu.classList.toggle('open');
});

menu?.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => menu.classList.remove('open'));
});

// ANIMAÇÕES DE ENTRADA

const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            revealObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach(el => {
    revealObserver.observe(el);
});

// MENU COM DESTAQUE DA SEÇÃO

const sections = document.querySelectorAll('main section[id]');
const navLinks = document.querySelectorAll('.menu a');

const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            navLinks.forEach(link => {
                link.classList.toggle(
                    'active',
                    link.getAttribute('href') === '#' + entry.target.id
                );
            });
        }
    });
}, { rootMargin: '-35% 0px -55% 0px' });

sections.forEach(section => sectionObserver.observe(section));

// TEXTO ANIMADO

const words = ['música.', 'tecnologia.', 'criatividade.'];
const changingWord = document.getElementById('changingWord');

let wordIndex = 0;

if (changingWord) {
    setInterval(() => {
        changingWord.style.opacity = '0';

        setTimeout(() => {
            wordIndex = (wordIndex + 1) % words.length;
            changingWord.textContent = words[wordIndex];
            changingWord.style.opacity = '1';
        }, 300);
    }, 2600);

    changingWord.style.transition = 'opacity .3s';
}

// ==========================================
// FUNDO DE PARTÍCULAS
// ==========================================

const particleCanvas = document.getElementById('particles');
const ctx = particleCanvas.getContext('2d');

let particles = [];
let particleWidth = 0;
let particleHeight = 0;

function resizeParticles() {
    particleWidth = window.innerWidth;
    particleHeight = window.innerHeight;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    particleCanvas.width = particleWidth * dpr;
    particleCanvas.height = particleHeight * dpr;
    particleCanvas.style.width = particleWidth + 'px';
    particleCanvas.style.height = particleHeight + 'px';

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    particles = Array.from(
        { length: Math.min(75, Math.floor(particleWidth / 15)) },
        () => ({
            x: Math.random() * particleWidth,
            y: Math.random() * particleHeight,
            size: Math.random() * 1.5 + .4,
            speed: Math.random() * .25 + .08
        })
    );
}

function animateParticles() {
    ctx.clearRect(0, 0, particleWidth, particleHeight);

    particles.forEach(p => {
        p.y -= p.speed;

        if (p.y < 0) {
            p.y = particleHeight;
            p.x = Math.random() * particleWidth;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(168, 85, 247, 0.6)';
        ctx.fill();
    });

    requestAnimationFrame(animateParticles);
}

resizeParticles();
animateParticles();

window.addEventListener('resize', resizeParticles);

// ==========================================
// BATERIA 3D — THREE.JS
// ==========================================

const container = document.getElementById('drum-container');

if (container) {

    try {

        const scene = new THREE.Scene();

        const camera = new THREE.PerspectiveCamera(
            40,
            container.clientWidth / container.clientHeight,
            0.1,
            100
        );

        camera.position.set(5.5, 4.2, 7.5);

        const renderer = new THREE.WebGLRenderer({
            antialias: true,
            alpha: true
        });

        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setSize(container.clientWidth, container.clientHeight);

        renderer.shadowMap.enabled = true;
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.4;

        container.appendChild(renderer.domElement);

        const loading = container.querySelector('.loading-3d');
        if (loading) loading.remove();

        // CONTROLE

        const controls = new OrbitControls(camera, renderer.domElement);

        controls.enableDamping = true;
        controls.dampingFactor = 0.05;
        controls.autoRotate = true;
        controls.autoRotateSpeed = 1.2;
        controls.enableZoom = true;
        controls.minDistance = 5;
        controls.maxDistance = 12;
        controls.enablePan = false;
        controls.maxPolarAngle = Math.PI / 2 + 0.1;
        controls.target.set(0, 1.15, 0);

        // LUZES

        scene.add(new THREE.AmbientLight(0xffffff, 1.5));

        const purpleLight = new THREE.PointLight(0xa855f7, 100, 15);
        purpleLight.position.set(-3, 4, 3);
        scene.add(purpleLight);

        const blueLight = new THREE.PointLight(0x38bdf8, 90, 15);
        blueLight.position.set(4, 3, -3);
        scene.add(blueLight);

        const whiteLight = new THREE.DirectionalLight(0xffffff, 3);
        whiteLight.position.set(2, 7, 5);
        scene.add(whiteLight);

        // MATERIAIS

        const shellMaterial = new THREE.MeshStandardMaterial({
            color: 0x37105e,
            metalness: 0.8,
            roughness: 0.24
        });

        const headMaterial = new THREE.MeshStandardMaterial({
            color: 0xe5e7eb,
            metalness: 0.1,
            roughness: 0.38,
            side: THREE.DoubleSide
        });

        const metalMaterial = new THREE.MeshStandardMaterial({
            color: 0xbcc5d3,
            metalness: 0.9,
            roughness: 0.2
        });

        const goldMaterial = new THREE.MeshStandardMaterial({
            color: 0xd5a83c,
            metalness: 0.95,
            roughness: 0.22
        });

        const blackMaterial = new THREE.MeshStandardMaterial({
            color: 0x090910,
            metalness: 0.5,
            roughness: 0.35
        });

        const kit = new THREE.Group();
        scene.add(kit);

        // CRIAR TAMBORES

        function createDrum(radius, depth, position, rotation = 0) {

            const group = new THREE.Group();

            const shell = new THREE.Mesh(
                new THREE.CylinderGeometry(radius, radius, depth, 48),
                shellMaterial
            );

            shell.rotation.x = Math.PI / 2;
            shell.castShadow = true;
            group.add(shell);

            const front = new THREE.Mesh(
                new THREE.CircleGeometry(radius * 0.96, 48),
                headMaterial
            );

            front.position.z = depth / 2 + 0.01;
            group.add(front);

            const rear = new THREE.Mesh(
                new THREE.CircleGeometry(radius * 0.96, 48),
                headMaterial
            );

            rear.rotation.y = Math.PI;
            rear.position.z = -depth / 2 - 0.01;
            group.add(rear);

            for (const side of [-1, 1]) {

                const rim = new THREE.Mesh(
                    new THREE.TorusGeometry(radius * 0.98, 0.035, 8, 48),
                    metalMaterial
                );

                rim.position.z = side * depth / 2;
                group.add(rim);
            }

            for (let i = 0; i < 10; i++) {

                const angle = i / 10 * Math.PI * 2;

                const bolt = new THREE.Mesh(
                    new THREE.SphereGeometry(0.035, 12, 12),
                    metalMaterial
                );

                bolt.position.set(
                    Math.cos(angle) * radius * 0.9,
                    Math.sin(angle) * radius * 0.9,
                    depth / 2 + 0.025
                );

                group.add(bolt);
            }

            group.position.set(...position);
            group.rotation.y = rotation;
            kit.add(group);

            return group;
        }

        // TAMBORES PRINCIPAIS

        createDrum(0.88, 0.72, [0, 0.9, 0.5]);
        createDrum(0.40, 0.42, [-0.85, 1.75, 0.1]);
        createDrum(0.43, 0.42, [0.05, 1.85, 0.1]);
        createDrum(0.48, 0.62, [1.1, 0.95, -0.2]);
        createDrum(0.48, 0.28, [-1.25, 1.05, 0.8]);

        // SUPORTES METÁLICOS

        function rod(start, end, radius = 0.025) {

            const a = new THREE.Vector3(...start);
            const b = new THREE.Vector3(...end);
            const direction = new THREE.Vector3().subVectors(b, a);

            const mesh = new THREE.Mesh(
                new THREE.CylinderGeometry(
                    radius, radius, direction.length(), 12
                ),
                metalMaterial
            );

            mesh.position.copy(a).add(b).multiplyScalar(0.5);

            mesh.quaternion.setFromUnitVectors(
                new THREE.Vector3(0, 1, 0),
                direction.normalize()
            );

            kit.add(mesh);
            return mesh;
        }

        // PÉS DO BUMBO

        rod([-0.65, 0.55, 0.6], [-0.95, 0.08, 0.8]);
        rod([0.65, 0.55, 0.6], [0.95, 0.08, 0.8]);

        // SUPORTES DOS TONS

        rod([-0.75, 1.4, 0.1], [-0.85, 2.1, 0.1]);
        rod([0.1, 1.45, 0.1], [0.1, 2.2, 0.1]);

        // PRATOS

        const movingCymbals = [];

        function createCymbal(x, y, z, radius) {

            const group = new THREE.Group();

            rod([x, 0.1, z], [x, y + 0.1, z], 0.025);

            const plate = new THREE.Mesh(
                new THREE.CylinderGeometry(
                    radius, radius * 0.91, 0.045, 64
                ),
                goldMaterial
            );

            plate.position.y = y;
            plate.castShadow = true;
            group.add(plate);

            const bell = new THREE.Mesh(
                new THREE.SphereGeometry(radius * 0.23, 24, 16),
                goldMaterial
            );

            bell.scale.y = 0.4;
            bell.position.y = y + 0.035;
            group.add(bell);

            const center = new THREE.Mesh(
                new THREE.CylinderGeometry(0.035, 0.035, 0.1, 12),
                blackMaterial
            );

            center.position.y = y + 0.09;
            group.add(center);

            group.position.set(x, 0, z);
            kit.add(group);

            movingCymbals.push(group);
        }

        createCymbal(-2, 2.45, 0.2, 0.68);
        createCymbal(1.9, 2.65, 0.2, 0.76);
        createCymbal(1.65, 2.35, -1.25, 0.62);

        // BAQUETAS

        function createStick(start, end) {

            const a = new THREE.Vector3(...start);
            const b = new THREE.Vector3(...end);
            const direction = new THREE.Vector3().subVectors(b, a);

            const stick = new THREE.Mesh(
                new THREE.CylinderGeometry(
                    0.022, 0.017, direction.length(), 12
                ),
                new THREE.MeshStandardMaterial({
                    color: 0xd7ae7c,
                    roughness: 0.55
                })
            );

            stick.position.copy(a).add(b).multiplyScalar(0.5);

            stick.quaternion.setFromUnitVectors(
                new THREE.Vector3(0, 1, 0),
                direction.normalize()
            );

            kit.add(stick);
        }

        createStick([-1.5, 1.5, 1.1], [-0.35, 2.15, 0.9]);
        createStick([-1.2, 1.5, 1.2], [-0.25, 2.0, 1.4]);

        // CHÃO CIRCULAR

        const floor = new THREE.Mesh(
            new THREE.CircleGeometry(3.7, 64),
            new THREE.MeshStandardMaterial({
                color: 0x151020,
                metalness: 0.35,
                roughness: 0.6
            })
        );

        floor.rotation.x = -Math.PI / 2;
        floor.position.y = 0.03;
        scene.add(floor);

        // ANIMAÇÃO

        const clock = new THREE.Clock();

        function animate() {

            requestAnimationFrame(animate);

            const time = clock.getElapsedTime();

            // Movimento sutil dos pratos
            movingCymbals.forEach((cymbal, index) => {
                cymbal.rotation.z = Math.sin(time * 1.3 + index) * 0.012;
            });

            controls.update();
            renderer.render(scene, camera);
        }

        animate();

        // AJUSTE AUTOMÁTICO DO TAMANHO

        const resizeObserver = new ResizeObserver(() => {

            const width = container.clientWidth;
            const height = container.clientHeight;

            if (!width || !height) return;

            camera.aspect = width / height;
            camera.updateProjectionMatrix();

            renderer.setSize(width, height);

        });

        resizeObserver.observe(container);

    } catch (error) {

        console.error('Erro ao inicializar a bateria 3D:', error);

        const loading = container.querySelector('.loading-3d');

        if (loading) {
            loading.textContent = 'ERRO AO CARREGAR O MODELO 3D';
        }

    }
}
