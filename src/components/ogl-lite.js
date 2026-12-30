import { Euler, Matrix4, Quaternion, Vector3 } from "three";

const quaternion = new Quaternion();

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(message || "Unable to compile shader");
  }
  return shader;
}

export class Transform {
  constructor() {
    this.position = new Vector3();
    this.rotation = new Euler();
    this.scale = new Vector3(1, 1, 1);
    this.children = [];
    this.parent = null;
    this.matrix = new Matrix4();
    this.matrixWorld = new Matrix4();
  }

  setParent(parent) {
    if (this.parent) {
      this.parent.children = this.parent.children.filter(
        (child) => child !== this,
      );
    }
    this.parent = parent;
    if (parent) parent.children.push(this);
    return this;
  }

  updateMatrixWorld(parentMatrix = null) {
    quaternion.setFromEuler(this.rotation);
    this.matrix.compose(this.position, quaternion, this.scale);
    if (parentMatrix) {
      this.matrixWorld.multiplyMatrices(parentMatrix, this.matrix);
    } else {
      this.matrixWorld.copy(this.matrix);
    }
    this.children.forEach((child) => child.updateMatrixWorld(this.matrixWorld));
  }
}

export class Camera extends Transform {
  constructor(gl) {
    super();
    this.gl = gl;
    this.fov = 45;
    this.near = 0.1;
    this.far = 100;
    this.aspect = 1;
    this.projectionMatrix = new Matrix4();
    this.matrixWorldInverse = new Matrix4();
  }

  perspective({ aspect = this.aspect, fov = this.fov } = {}) {
    this.aspect = aspect;
    this.fov = fov;
    const f = 1 / Math.tan((fov * Math.PI) / 360);
    const near = this.near;
    const far = this.far;
    this.projectionMatrix.set(
      f / aspect,
      0,
      0,
      0,
      0,
      f,
      0,
      0,
      0,
      0,
      (far + near) / (near - far),
      (2 * far * near) / (near - far),
      0,
      0,
      -1,
      0,
    );
  }
}

export class Program {
  constructor(
    gl,
    {
      vertex,
      fragment,
      uniforms = {},
      transparent = false,
      depthTest = true,
      depthWrite = true,
    },
  ) {
    this.gl = gl;
    this.uniforms = uniforms;
    this.transparent = transparent;
    this.depthTest = depthTest;
    this.depthWrite = depthWrite;
    this.program = gl.createProgram();
    const vertexShader = compileShader(gl, gl.VERTEX_SHADER, vertex);
    const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, fragment);
    gl.attachShader(this.program, vertexShader);
    gl.attachShader(this.program, fragmentShader);
    gl.linkProgram(this.program);
    gl.deleteShader(vertexShader);
    gl.deleteShader(fragmentShader);
    if (!gl.getProgramParameter(this.program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(this.program) || "Unable to link");
    }

    this.locations = {};
    this.types = {};
    const uniformCount = gl.getProgramParameter(
      this.program,
      gl.ACTIVE_UNIFORMS,
    );
    for (let index = 0; index < uniformCount; index += 1) {
      const info = gl.getActiveUniform(this.program, index);
      if (!info) continue;
      const name = info.name.replace(/\[0\]$/, "");
      this.locations[name] = gl.getUniformLocation(this.program, info.name);
      this.types[name] = info.type;
    }
  }

  use() {
    const gl = this.gl;
    gl.useProgram(this.program);
    if (this.transparent) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    } else {
      gl.disable(gl.BLEND);
    }
    if (this.depthTest) gl.enable(gl.DEPTH_TEST);
    else gl.disable(gl.DEPTH_TEST);
    gl.depthMask(this.depthWrite);

    let textureUnit = 0;
    Object.entries(this.uniforms).forEach(([name, uniform]) => {
      const location = this.locations[name];
      if (location === undefined) return;
      const value = uniform.value;
      switch (this.types[name]) {
        case gl.FLOAT:
          gl.uniform1f(location, value);
          break;
        case gl.FLOAT_VEC2:
          gl.uniform2fv(location, value);
          break;
        case gl.FLOAT_VEC3:
          gl.uniform3fv(location, value);
          break;
        case gl.SAMPLER_2D:
          if (value) {
            value.bind(textureUnit);
            gl.uniform1i(location, textureUnit);
            textureUnit += 1;
          }
          break;
        default:
          break;
      }
    });
  }

  setMatrix(name, matrix) {
    const location = this.locations[name];
    if (location !== undefined) {
      this.gl.uniformMatrix4fv(location, false, matrix.elements);
    }
  }

  attributeLocation(name) {
    return this.gl.getAttribLocation(this.program, name);
  }
}

export class Texture {
  constructor(gl, { generateMipmaps = true } = {}) {
    this.gl = gl;
    this.generateMipmaps = generateMipmaps;
    this.image = null;
    this.uploadedImage = null;
    this.texture = gl.createTexture();
  }

  bind(unit) {
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    if (this.image && this.image !== this.uploadedImage) {
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        this.image,
      );
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      this.uploadedImage = this.image;
    }
  }
}

export class Plane {
  constructor(
    gl,
    { width = 1, height = 1, widthSegments = 1, heightSegments = 1 } = {},
  ) {
    this.gl = gl;
    const gridX = Math.max(1, Math.floor(widthSegments));
    const gridY = Math.max(1, Math.floor(heightSegments));
    const vertexCount = (gridX + 1) * (gridY + 1);
    const positions = new Float32Array(vertexCount * 3);
    const uvs = new Float32Array(vertexCount * 2);
    for (let iy = 0; iy <= gridY; iy += 1) {
      for (let ix = 0; ix <= gridX; ix += 1) {
        const index = iy * (gridX + 1) + ix;
        positions[index * 3] = (ix / gridX - 0.5) * width;
        positions[index * 3 + 1] = (iy / gridY - 0.5) * height;
        positions[index * 3 + 2] = 0;
        uvs[index * 2] = ix / gridX;
        uvs[index * 2 + 1] = iy / gridY;
      }
    }
    const indices = [];
    for (let iy = 0; iy < gridY; iy += 1) {
      for (let ix = 0; ix < gridX; ix += 1) {
        const a = iy * (gridX + 1) + ix;
        const b = a + 1;
        const c = a + gridX + 1;
        const d = c + 1;
        indices.push(a, c, b, b, c, d);
      }
    }
    this.position = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.position);
    gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);
    this.uv = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.uv);
    gl.bufferData(gl.ARRAY_BUFFER, uvs, gl.STATIC_DRAW);
    this.index = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.index);
    gl.bufferData(
      gl.ELEMENT_ARRAY_BUFFER,
      new Uint16Array(indices),
      gl.STATIC_DRAW,
    );
    this.indexCount = indices.length;
  }
}

export class Mesh extends Transform {
  constructor(gl, { geometry, program }) {
    super();
    this.gl = gl;
    this.geometry = geometry;
    this.program = program;
  }

  render(camera) {
    const gl = this.gl;
    this.program.use();
    const modelView = new Matrix4().multiplyMatrices(
      camera.matrixWorldInverse,
      this.matrixWorld,
    );
    this.program.setMatrix("modelViewMatrix", modelView);
    this.program.setMatrix("projectionMatrix", camera.projectionMatrix);

    const position = this.program.attributeLocation("position");
    if (position >= 0) {
      gl.bindBuffer(gl.ARRAY_BUFFER, this.geometry.position);
      gl.enableVertexAttribArray(position);
      gl.vertexAttribPointer(position, 3, gl.FLOAT, false, 0, 0);
    }
    const uv = this.program.attributeLocation("uv");
    if (uv >= 0) {
      gl.bindBuffer(gl.ARRAY_BUFFER, this.geometry.uv);
      gl.enableVertexAttribArray(uv);
      gl.vertexAttribPointer(uv, 2, gl.FLOAT, false, 0, 0);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.geometry.index);
    gl.drawElements(
      gl.TRIANGLES,
      this.geometry.indexCount,
      gl.UNSIGNED_SHORT,
      0,
    );
  }
}

export class Renderer {
  constructor({ alpha = false, antialias = true, dpr = 1 } = {}) {
    this.dpr = dpr;
    this.canvas = document.createElement("canvas");
    this.gl =
      this.canvas.getContext("webgl", {
        alpha,
        antialias,
        premultipliedAlpha: true,
      }) ||
      this.canvas.getContext("experimental-webgl", {
        alpha,
        antialias,
      });
    if (!this.gl) throw new Error("WebGL is not available");
  }

  setSize(width, height) {
    const canvas = this.gl.canvas;
    canvas.width = Math.max(1, Math.round(width * this.dpr));
    canvas.height = Math.max(1, Math.round(height * this.dpr));
    this.gl.viewport(0, 0, canvas.width, canvas.height);
  }

  render({ scene, camera }) {
    const gl = this.gl;
    scene.updateMatrixWorld();
    camera.updateMatrixWorld();
    camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
    gl.depthMask(true);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const visit = (node) => {
      if (node instanceof Mesh) node.render(camera);
      node.children.forEach(visit);
    };
    visit(scene);
  }
}
