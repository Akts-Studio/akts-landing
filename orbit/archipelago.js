import * as T from "three";
// Each island is built once and batched by shape so the headsets reuse geometry.
export function archipelago(parent, islands) {
  const prism = new T.CylinderGeometry(1, 1, 1, 8);
  const spire = new T.ConeGeometry(1, 1, 7);
  const block = new T.BoxGeometry();
  const gem = new T.OctahedronGeometry();
  const hoop = new T.TorusGeometry(1, 0.038, 6, 42);
  const geometry = [prism, spire, block, gem, hoop];
  const batches = geometry.map(() => []);
  const copper = 0xb86d39,
    stone = 0x264052,
    snow = 0xc6e9e7;
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4 + 0.35,
      d = 12 + (i % 3) * 3;
    const root = new T.Object3D();
    root.position.set(
      Math.cos(angle) * d,
      1 + Math.sin(i * 8) * 2,
      Math.sin(angle) * d,
    );
    root.rotation.y = -angle - Math.PI / 2;
    root.updateMatrix();
    const hue = islands[i][2];
    function put(shape, c, x, y, z, w, h, l, rz = 0, rx = 0) {
      const obj = new T.Object3D();
      obj.position.set(x, y, z);
      obj.rotation.set(rx, 0, rz);
      obj.scale.set(w, h, l);
      obj.updateMatrix();
      batches[shape].push([
        root.matrix.clone().multiply(obj.matrix),
        new T.Color(c),
      ]);
    }
    put(1, stone, 0, -2, 0, 2.4, 4, 2.4, Math.PI);
    put(0, stone, 0, 0.01, 0, 2.4, 0.22, 2.4);
    put(4, hue, 0, 0.15, 0, 2.25, 2.25, 2.25, 0, Math.PI / 2);
    switch (i) {
      case 0:
        for (let k = 0; k < 3; k++) {
          put(0, stone, 0, k + 0.6, 0, 1 - k * 0.19, 1, 1 - k * 0.19);
          put(0, copper, 0, k + 1.1, 0, 1.08 - k * 0.19, 0.11, 1.08 - k * 0.19);
        }
        put(0, hue, 0, 3.55, 0, 0.54, 0.8, 0.54);
        put(1, copper, 0, 4.55, 0, 0.93, 1.26, 0.93);
        break;
      case 1:
        for (const side of [-1, 1]) {
          put(2, snow, side * 1.14, 1.6, 0, 0.33, 3, 0.36);
          put(3, hue, side * 1.14, 3.4, 0, 0.4, 0.72, 0.4);
        }
        put(4, copper, 0, 2, 0, 1.25, 1.25, 1.25);
        put(3, hue, 0, 2, 0, 0.45, 0.9, 0.45);
        break;
      case 2:
      case 6:
        for (let j = 0; j < 13; j++) {
          const a = j * 2.4,
            r = 1.5 * Math.sqrt(j / 13);
          put(
            3,
            j % 3 ? hue : snow,
            r * Math.sin(a),
            0.87,
            r * Math.cos(a),
            0.48,
            3.3 - r * 1.25,
            0.48,
            -0.4 * r * Math.sin(a),
          );
        }
        break;
      case 3:
        for (let j = 0; j < 11; j++) {
          const a = j * 2.4,
            r = 1.8 * Math.sqrt(j / 11);
          for (let k = 0; k < 3; k++)
            put(
              1,
              [0x124e45, 0x247560, 0x57aa80][k],
              r * Math.sin(a),
              0.8 + k * 0.62,
              r * Math.cos(a),
              0.72 - 0.12 * k,
              2 - 0.26 * r,
              0.72 - 0.12 * k,
            );
        }
        break;
      case 4:
        put(2, stone, 0, 2, 0, 1.94, 4, 1.7);
        put(1, copper, 0, 4.84, 0, 1.7, 2, 1.7);
        put(4, hue, 0, 2.87, 0.88, 0.78, 0.78, 0.78);
        put(2, hue, 0, 3.16, 0.93, 0.08, 0.6, 0.04);
        put(2, hue, 0.22, 2.8, 0.93, 0.5, 0.08, 0.04, -0.34);
        break;
      case 5:
        for (let k = 0; k < 5; k++)
          put(
            4,
            k % 2 ? hue : copper,
            0,
            1 + k * 0.54,
            0,
            1.57,
            0.94,
            1,
            0.14 * k,
            1.18,
          );
        break;
      case 7:
        put(3, hue, 0, 2.4, 0, 1, 1.3, 1);
        put(4, copper, 0, 2.4, 0, 1.45, 1.45, 1.45);
        for (let j = 0; j < 14; j++) {
          const a = (j * Math.PI) / 7;
          put(
            3,
            hue,
            -Math.sin(a) * 1.82,
            2.4 + Math.cos(a) * 1.82,
            0,
            0.12,
            0.36,
            0.12,
            a,
          );
        }
    }
  }
  batches.forEach((items, i) => {
    const mesh = new T.InstancedMesh(
      geometry[i],
      new T.MeshStandardMaterial({ roughness: 0.68 }),
      items.length,
    );
    items.forEach(([m, c], j) => {
      mesh.setMatrixAt(j, m);
      mesh.setColorAt(j, c);
    });
    parent.add(mesh);
  });
}
