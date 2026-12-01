/* Hidden Lines director (prototype): lifts parts out of the machine for a close look, then puts them back.

   window.__director.pull(objects, { side, up, scale, spin })   copy the parts out to a "specimen" (machine pauses)
   window.__director.back()                                     fly the specimen home, restore the parts (machine resumes)

   The originals are hidden while out, so the machine shows an empty slot where the part came from.
   Works on any mechanism: pass the three.js groups. Uses performance.now, so the recorder's virtual clock drives it. */
import * as THREE from 'three';

const ease = (t) => (t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t));
const TWEEN = 1600;

function boot() {
  if (new URLSearchParams(location.search).has('film')) return;   // the film layer has its own
  const S = window.__sheet;
  if (!S || !S.model || !S.kit) return setTimeout(boot, 100);
  const { model, kit } = S;
  const { scene, camera } = kit;

  const veilMat = new THREE.MeshBasicMaterial({ color: 0xf6f7f4, transparent: true, opacity: 0, depthWrite: false });
  const veil = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), veilMat);
  veil.renderOrder = 10;
  scene.add(veil);

  let job = null, k = 0, spin = 0, last = performance.now();
  const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3();

  const target = () => (kit.controls ? kit.controls.target : v3.set(0, 0, 0));

  const origPose = model.pose;
  model.pose = function (theta, dt, state) {
    origPose.call(model, theta, dt, state);
    const now = performance.now(), step = now - last; last = now;
    if (!job) return;
    const raw = (now - job.t0) / TWEEN;
    k = job.dir > 0 ? ease(raw) : 1 - ease(raw);
    spin += job.spin * step / 1000 * Math.min(1, k * 1.5);
    job.spec.position.lerpVectors(job.from, job.to, k);
    job.spec.scale.setScalar(1 + (job.scale - 1) * k);
    job.spec.rotation.set(0, spin * k, 0);
    // veil: between the machine and the specimen, facing the camera
    const d = camera.position.distanceTo(target());
    camera.getWorldDirection(v1);
    veil.position.copy(camera.position).addScaledVector(v1, d * 0.72);
    veil.quaternion.copy(camera.quaternion);
    veilMat.opacity = 0.8 * k;
    if (job.dir < 0 && raw >= 1) {
      scene.remove(job.spec);
      job.objs.forEach((o) => { o.visible = true; });
      job = null; spin = 0; veilMat.opacity = 0;
      if (resumeAfter) S.setPlaying(true);
    }
  };

  let resumeAfter = true;

  function pull(objs, { side = 0.5, up = 0.05, scale = 1.5, spin: spinRate = 0.5, resume = true } = {}) {
    if (job) return;
    resumeAfter = resume;
    S.setPlaying(false);
    scene.updateMatrixWorld(true);
    const spec = new THREE.Group();
    for (const o of objs) {
      const c = o.clone(true);
      o.matrixWorld.decompose(c.position, c.quaternion, c.scale);
      spec.add(c);
    }
    // re-centre the specimen on its own middle so it turns in place
    const centre = new THREE.Box3().setFromObject(spec).getCenter(new THREE.Vector3());
    spec.children.forEach((c) => c.position.sub(centre));
    spec.position.copy(centre);
    scene.add(spec);
    objs.forEach((o) => { o.visible = false; });

    // destination: in front of the veil, off to one side of the machine, as seen from the camera
    // pick the spot on screen (side, up in -1..1 screen units) at a depth in front of the veil
    const t = target().clone();
    const d = camera.position.distanceTo(t);
    const toCam = v1.copy(camera.position).sub(t).normalize();
    const depth = t.clone().addScaledVector(toCam, d * 0.42).project(camera).z;
    const here = t.clone().project(camera);   // where the machine's centre sits on screen
    const to = new THREE.Vector3(here.x + side, here.y + up, depth).unproject(camera);
    job = { objs, spec, from: centre.clone(), to, scale, spin: spinRate, t0: performance.now(), dir: 1 };
  }

  function back() {
    if (!job || job.dir < 0) return;
    job.dir = -1;
    job.t0 = performance.now();
  }

  window.__director = { pull, back, get k() { return k; } };
}
boot();
