import * as THREE from 'three';
import './style.css';

const canvas = document.querySelector('#game');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9ca9a0);
scene.fog = new THREE.FogExp2(0x9ca9a0, 0.004);

const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.1, 700);

const hemi = new THREE.HemisphereLight(0xdce5d7, 0x394134, 2.2);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff1d2, 3);
sun.position.set(-90, 120, 50);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -150;
sun.shadow.camera.right = 150;
sun.shadow.camera.top = 150;
sun.shadow.camera.bottom = -150;
scene.add(sun);

const groundGeo = new THREE.PlaneGeometry(260, 260, 70, 70);
const groundPos = groundGeo.attributes.position;
for (let i = 0; i < groundPos.count; i++) {
  const x = groundPos.getX(i);
  const y = groundPos.getY(i);
  groundPos.setZ(i, Math.sin(x * 0.045) * 0.8 + Math.cos(y * 0.038) * 0.65);
}
groundGeo.computeVertexNormals();
const ground = new THREE.Mesh(groundGeo, new THREE.MeshStandardMaterial({
  color: 0x6f7861,
  roughness: 1,
  flatShading: true
}));
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

function terrainHeight(x, z) {
  return Math.sin(x * 0.045) * 0.8 + Math.cos(z * 0.038) * 0.65;
}

function addBox(x, z, sx, sy, sz, color = 0x4a5145) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(sx, sy, sz),
    new THREE.MeshStandardMaterial({ color, roughness: 0.9 })
  );
  mesh.position.set(x, terrainHeight(x, z) + sy / 2, z);
  mesh.castShadow = mesh.receiveShadow = true;
  scene.add(mesh);
  obstacles.push({ x, z, halfX: sx / 2 + 0.7, halfZ: sz / 2 + 0.7 });
  return mesh;
}

const obstacles = [];

// Landscape props
for (let i = 0; i < 38; i++) {
  const angle = Math.random() * Math.PI * 2;
  const radius = 30 + Math.random() * 95;
  const x = Math.cos(angle) * radius;
  const z = Math.sin(angle) * radius;
  if (Math.hypot(x, z) < 12) continue;
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.38, 2.8, 7),
    new THREE.MeshStandardMaterial({ color: 0x4b4435, roughness: 1 })
  );
  trunk.position.set(x, terrainHeight(x, z) + 1.4, z);
  trunk.castShadow = true;
  scene.add(trunk);
  const crown = new THREE.Mesh(
    new THREE.ConeGeometry(1.8, 4.2, 7),
    new THREE.MeshStandardMaterial({ color: i % 3 ? 0x46533d : 0x596349, roughness: 1, flatShading: true })
  );
  crown.position.set(x, terrainHeight(x, z) + 4.2, z);
  crown.castShadow = true;
  scene.add(crown);
}

addBox(-18, -16, 10, 4, 7, 0x72715f);
addBox(24, 12, 12, 3, 5, 0x666b5e);
addBox(-30, 22, 6, 5, 6, 0x7b7565);
addBox(8, -34, 15, 2.5, 4, 0x5a6452);
addBox(40, -22, 7, 4, 7, 0x777763);
addBox(-46, -5, 5, 3, 12, 0x626957);

// Zone ring
const zoneRadius = 98;
const zone = new THREE.Mesh(
  new THREE.CylinderGeometry(zoneRadius, zoneRadius, 0.12, 96, 1, true),
  new THREE.MeshBasicMaterial({ color: 0x75b9d1, transparent: true, opacity: 0.28, side: THREE.DoubleSide })
);
zone.position.y = 8;
scene.add(zone);

function makeSoldier(enemy = false) {
  const group = new THREE.Group();
  const uniform = enemy ? 0x8f3f32 : 0x8b9478;
  const vest = enemy ? 0x3d2925 : 0x42493e;

  const legs = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.75, 4, 8), new THREE.MeshStandardMaterial({ color: 0x35392f }));
  legs.position.y = 0.95;
  legs.castShadow = true;
  group.add(legs);

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.48, 0.75, 5, 8), new THREE.MeshStandardMaterial({ color: uniform }));
  body.position.y = 1.95;
  body.castShadow = true;
  group.add(body);

  const armor = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.82, 0.38), new THREE.MeshStandardMaterial({ color: vest }));
  armor.position.set(0, 1.95, -0.05);
  armor.castShadow = true;
  group.add(armor);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 8), new THREE.MeshStandardMaterial({ color: 0xaa8062 }));
  head.position.y = 2.82;
  head.castShadow = true;
  group.add(head);

  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 7, 0, Math.PI * 2, 0, Math.PI * 0.58), new THREE.MeshStandardMaterial({ color: vest }));
  helmet.position.y = 2.9;
  helmet.castShadow = true;
  group.add(helmet);

  const rifle = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 1.35), new THREE.MeshStandardMaterial({ color: 0x20231f, metalness: 0.5 }));
  rifle.position.set(0.42, 1.82, -0.58);
  rifle.rotation.x = -0.08;
  rifle.castShadow = true;
  group.add(rifle);
  group.userData.rifle = rifle;
  return group;
}

const player = {
  group: makeSoldier(false),
  position: new THREE.Vector3(0, 0, 18),
  velocity: new THREE.Vector3(),
  yaw: 0,
  pitch: -0.12,
  health: 100,
  ammo: 30,
  reserve: 120,
  kills: 0,
  alive: true
};
scene.add(player.group);

const enemies = [];
function spawnEnemy(index) {
  const angle = (index / 11) * Math.PI * 2 + Math.random() * 0.5;
  const radius = 32 + Math.random() * 54;
  const group = makeSoldier(true);
  group.position.set(Math.cos(angle) * radius, terrainHeight(Math.cos(angle) * radius, Math.sin(angle) * radius), Math.sin(angle) * radius);
  scene.add(group);
  enemies.push({
    group,
    health: 100,
    cooldown: Math.random() * 2,
    strafe: Math.random() > 0.5 ? 1 : -1,
    alive: true
  });
}
for (let i = 0; i < 11; i++) spawnEnemy(i);

const keys = {};
let pointerLocked = false;
let started = false;
let reloading = false;
let fireCooldown = 0;
let matchTime = 0;
let currentZoneRadius = zoneRadius;
let shake = 0;

const menu = document.querySelector('#menu');
const hud = document.querySelector('#hud');
const endScreen = document.querySelector('#endScreen');
document.querySelector('#startBtn').addEventListener('click', startGame);
document.querySelector('#restartBtn').addEventListener('click', () => location.reload());

function startGame() {
  started = true;
  menu.classList.add('hidden');
  hud.classList.add('active');
  canvas.requestPointerLock();
}

document.addEventListener('pointerlockchange', () => {
  pointerLocked = document.pointerLockElement === canvas;
});
document.addEventListener('mousemove', event => {
  if (!pointerLocked || !started) return;
  player.yaw -= event.movementX * 0.0022;
  player.pitch -= event.movementY * 0.0018;
  player.pitch = THREE.MathUtils.clamp(player.pitch, -0.65, 0.35);
});
document.addEventListener('keydown', event => {
  keys[event.code] = true;
  if (event.code === 'KeyR') reload();
});
document.addEventListener('keyup', event => keys[event.code] = false);
canvas.addEventListener('click', () => {
  if (started && !pointerLocked) canvas.requestPointerLock();
});

document.addEventListener('mousedown', event => {
  if (event.button === 0) keys.Mouse0 = true;
});
document.addEventListener('mouseup', event => {
  if (event.button === 0) keys.Mouse0 = false;
});

function reload() {
  if (reloading || player.ammo >= 30 || player.reserve <= 0) return;
  reloading = true;
  setTimeout(() => {
    const needed = 30 - player.ammo;
    const amount = Math.min(needed, player.reserve);
    player.ammo += amount;
    player.reserve -= amount;
    reloading = false;
    updateHud();
  }, 1100);
}

function blockedByObstacle(x, z) {
  return obstacles.some(o => Math.abs(x - o.x) < o.halfX && Math.abs(z - o.z) < o.halfZ);
}

function shoot() {
  if (fireCooldown > 0 || reloading || player.ammo <= 0) {
    if (player.ammo <= 0) reload();
    return;
  }
  player.ammo--;
  fireCooldown = 0.09;
  shake = 0.04;
  updateHud();

  const muzzle = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 6, 4),
    new THREE.MeshBasicMaterial({ color: 0xffd36b })
  );
  const origin = new THREE.Vector3();
  player.group.getObjectByName('muzzle')?.getWorldPosition(origin);
  const dir = new THREE.Vector3(
    -Math.sin(player.yaw) * Math.cos(player.pitch),
    -Math.sin(player.pitch),
    -Math.cos(player.yaw) * Math.cos(player.pitch)
  );
  origin.copy(player.position).add(new THREE.Vector3(0, 1.9, 0)).add(dir.clone().multiplyScalar(1));
  muzzle.position.copy(origin);
  scene.add(muzzle);
  setTimeout(() => scene.remove(muzzle), 50);

  const raycaster = new THREE.Raycaster(origin, dir, 0, 170);
  const targets = enemies.filter(e => e.alive).map(e => e.group);
  const hits = raycaster.intersectObjects(targets, true);
  if (hits.length) {
    const targetGroup = hits[0].object.parent;
    const enemy = enemies.find(e => e.group === targetGroup);
    if (enemy) {
      enemy.health -= hits[0].distance < 20 ? 34 : 25;
      enemy.group.rotation.y += 0.3;
      if (enemy.health <= 0) killEnemy(enemy);
    }
  }
}

function killEnemy(enemy) {
  enemy.alive = false;
  enemy.group.visible = false;
  player.kills++;
  player.reserve = Math.min(180, player.reserve + 18);
  player.health = Math.min(100, player.health + 8);
  addKillFeed('YOU', 'ELIMINATED', 'TARGET');
  updateHud();
  if (enemies.every(e => !e.alive)) endMatch(true);
}

function addKillFeed(left, verb, right) {
  const feed = document.querySelector('#killFeed');
  const row = document.createElement('div');
  row.innerHTML = `<b>${left}</b> ${verb} ${right}`;
  feed.prepend(row);
  setTimeout(() => row.remove(), 4200);
}

function endMatch(victory) {
  started = false;
  if (document.pointerLockElement) document.exitPointerLock();
  document.querySelector('#endEyebrow').textContent = victory ? 'MATCH COMPLETE' : 'MISSION FAILED';
  document.querySelector('#endTitle').textContent = victory ? 'VICTORY' : 'ELIMINATED';
  document.querySelector('#endStats').textContent = `${player.kills} KILLS  ·  ${Math.floor(matchTime)} SEC  ·  TOP 1`;
  endScreen.classList.remove('hidden');
  hud.classList.remove('active');
}

function updateHud() {
  document.querySelector('#healthBar').style.width = `${Math.max(0, player.health)}%`;
  document.querySelector('#healthBar').style.background = player.health < 30 ? '#ef684f' : '#d6ff45';
  document.querySelector('#healthValue').textContent = Math.ceil(player.health);
  document.querySelector('#ammoValue').textContent = String(player.ammo).padStart(2, '0');
  document.querySelector('#reserveValue').textContent = `/ ${player.reserve}`;
  document.querySelector('#aliveCount').textContent = 1 + enemies.filter(e => e.alive).length;
}

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);

  if (started) {
    matchTime += dt;
    fireCooldown -= dt;
    if (keys.Mouse0) shoot();

    const forward = new THREE.Vector3(-Math.sin(player.yaw), 0, -Math.cos(player.yaw));
    const right = new THREE.Vector3(Math.cos(player.yaw), 0, -Math.sin(player.yaw));
    const move = new THREE.Vector3();
    if (keys.KeyW) move.add(forward);
    if (keys.KeyS) move.sub(forward);
    if (keys.KeyD) move.add(right);
    if (keys.KeyA) move.sub(right);

    if (move.lengthSq() > 0) {
      move.normalize();
      const speed = keys.ShiftLeft || keys.ShiftRight ? 10 : 6.5;
      const nx = player.position.x + move.x * speed * dt;
      const nz = player.position.z + move.z * speed * dt;
      if (Math.hypot(nx, nz) < 122 && !blockedByObstacle(nx, player.position.z)) player.position.x = nx;
      if (Math.hypot(player.position.x, nz) < 122 && !blockedByObstacle(player.position.x, nz)) player.position.z = nz;
    }

    const groundY = terrainHeight(player.position.x, player.position.z);
    player.position.y = groundY;
    player.group.position.copy(player.position);
    player.group.rotation.y = player.yaw;

    // Shrinking zone
    currentZoneRadius = Math.max(34, zoneRadius - matchTime * 0.34);
    zone.scale.set(currentZoneRadius / zoneRadius, 1, currentZoneRadius / zoneRadius);
    const outside = player.position.length() > currentZoneRadius;
    document.querySelector('#zoneWarning').classList.toggle('active', outside);
    if (outside) {
      player.health -= dt * 4;
      if (player.health <= 0) endMatch(false);
    }
    // Enemies
    for (const enemy of enemies) {
      if (!enemy.alive) continue;
      enemy.cooldown -= dt;
      const epos = enemy.group.position;
      const toPlayer = player.position.clone().sub(epos);
      const dist = toPlayer.length();
      if (dist > 7) {
        const dir = toPlayer.normalize();
        const side = new THREE.Vector3(-dir.z, 0, dir.x).multiplyScalar(enemy.strafe);
        const desired = dist > 22 ? dir : side.multiplyScalar(0.7);
        const nx = epos.x + desired.x * 2.1 * dt;
        const nz = epos.z + desired.z * 2.1 * dt;
        if (!blockedByObstacle(nx, nz) && Math.hypot(nx, nz) < currentZoneRadius) {
          epos.x = nx;
          epos.z = nz;
        }
      }
      epos.y = terrainHeight(epos.x, epos.z);
      enemy.group.rotation.y = Math.atan2(toPlayer.x, toPlayer.z);

      if (dist < 32 && enemy.cooldown <= 0) {
        enemy.cooldown = 0.8 + Math.random() * 1.2;
        const hitChance = THREE.MathUtils.clamp(1 - dist / 55, 0.18, 0.7);
        if (Math.random() < hitChance) {
          player.health -= 5 + Math.random() * 7;
          shake = 0.12;
          if (player.health <= 0) endMatch(false);
          updateHud();
        }
      }
    }
  }

  const target = player.group.position.clone();
  const offsetDistance = 6.2;
  const cameraTarget = target.clone().add(new THREE.Vector3(0, 2.0, 0));
  const horizontal = offsetDistance * Math.cos(player.pitch);
  const desiredCamera = new THREE.Vector3(
    target.x + Math.sin(player.yaw) * horizontal,
    target.y + 3.2 - player.pitch * 5,
    target.z + Math.cos(player.yaw) * horizontal
  );
  if (shake > 0) {
    desiredCamera.x += (Math.random() - 0.5) * shake;
    desiredCamera.y += (Math.random() - 0.5) * shake;
    shake *= 0.75;
  }
  camera.position.lerp(desiredCamera, started ? 0.18 : 0.015);
  camera.lookAt(cameraTarget);

  // Show a cinematic menu camera
  if (!started) {
    const t = clock.elapsedTime;
    camera.position.set(Math.sin(t * 0.08) * 14 + 14, 8, 28);
    camera.lookAt(0, 1.5, 0);
  }

  renderer.render(scene, camera);
}

updateHud();
animate();

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
