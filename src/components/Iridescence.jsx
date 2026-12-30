import { useEffect, useRef } from "react";

import "./Iridescence.css";

const DEFAULT_COLOR = [1, 1, 1];

const vertexShader = `
attribute vec2 uv;
attribute vec2 position;

varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position, 0, 1);
}
`;

const fragmentShader = `
precision highp float;

uniform float uTime;
uniform vec3 uColor;
uniform vec3 uResolution;
uniform vec2 uMouse;
uniform float uAmplitude;
uniform float uSpeed;

varying vec2 vUv;

void main() {
  float mr = min(uResolution.x, uResolution.y);
  vec2 uv = (vUv.xy * 2.0 - 1.0) * uResolution.xy / mr;

  uv += (uMouse - vec2(0.5)) * uAmplitude;

  float d = -uTime * 0.5 * uSpeed;
  float a = 0.0;
  for (float i = 0.0; i < 8.0; ++i) {
    a += cos(i - d - a * uv.x);
    d += sin(uv.y * i + a);
  }
  d += uTime * 0.5 * uSpeed;
  vec3 col = vec3(cos(uv * vec2(d, a)) * 0.6 + 0.4, cos(a + d) * 0.5 + 0.5);
  col = cos(col * cos(vec3(d, a, 2.5)) * 0.5 + 0.5) * uColor;
  gl_FragColor = vec4(col, 1.0);
}
`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) return null;

  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(message || "Unable to compile Iridescence shader");
  }

  return shader;
}

function createProgram(gl) {
  const vertex = compileShader(gl, gl.VERTEX_SHADER, vertexShader);
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, fragmentShader);
  const program = gl.createProgram();

  if (!vertex || !fragment || !program) {
    throw new Error("Unable to create Iridescence WebGL program");
  }

  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const message = gl.getProgramInfoLog(program);
    gl.deleteProgram(program);
    throw new Error(message || "Unable to link Iridescence WebGL program");
  }

  return program;
}

export default function Iridescence({
  color = DEFAULT_COLOR,
  speed = 1,
  amplitude = 0.1,
  mouseReact = true,
  className = "",
  ...rest
}) {
  const containerRef = useRef(null);
  const [colorR, colorG, colorB] = color;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    container.appendChild(canvas);

    const gl =
      canvas.getContext("webgl", {
        alpha: false,
        antialias: false,
        powerPreference: "high-performance",
      }) || canvas.getContext("experimental-webgl");

    if (!gl) return () => container.removeChild(canvas);

    let program;
    try {
      program = createProgram(gl);
    } catch (error) {
      console.warn(error);
      return () => {
        if (canvas.parentNode === container) container.removeChild(canvas);
      };
    }

    const positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );

    const uvBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, uvBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([0, 0, 2, 0, 0, 2]),
      gl.STATIC_DRAW,
    );

    const positionLocation = gl.getAttribLocation(program, "position");
    const uvLocation = gl.getAttribLocation(program, "uv");
    const timeLocation = gl.getUniformLocation(program, "uTime");
    const colorLocation = gl.getUniformLocation(program, "uColor");
    const resolutionLocation = gl.getUniformLocation(program, "uResolution");
    const mouseLocation = gl.getUniformLocation(program, "uMouse");
    const amplitudeLocation = gl.getUniformLocation(program, "uAmplitude");
    const speedLocation = gl.getUniformLocation(program, "uSpeed");

    gl.clearColor(1, 1, 1, 1);
    gl.useProgram(program);

    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.enableVertexAttribArray(positionLocation);
    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, uvBuffer);
    gl.enableVertexAttribArray(uvLocation);
    gl.vertexAttribPointer(uvLocation, 2, gl.FLOAT, false, 0, 0);

    gl.uniform3f(colorLocation, colorR, colorG, colorB);
    gl.uniform2f(mouseLocation, 0.5, 0.5);
    gl.uniform1f(amplitudeLocation, amplitude);
    gl.uniform1f(speedLocation, speed);

    const resize = () => {
      const width = Math.max(1, Math.round(container.offsetWidth));
      const height = Math.max(1, Math.round(container.offsetHeight));
      if (canvas.width === width && canvas.height === height) return;

      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
      gl.uniform3f(resolutionLocation, width, height, width / height);
    };

    const handleMouseMove = (event) => {
      const rect = container.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = 1 - (event.clientY - rect.top) / rect.height;
      gl.uniform2f(mouseLocation, x, y);
    };

    resize();
    const resizeObserver =
      typeof ResizeObserver === "function"
        ? new ResizeObserver(resize)
        : null;
    resizeObserver?.observe(container);
    window.addEventListener("resize", resize, false);
    if (mouseReact) {
      container.addEventListener("mousemove", handleMouseMove, {
        passive: true,
      });
    }

    let animationFrame = null;
    let isVisible = true;
    let isPageVisible = !document.hidden;
    let lastFrameTime = 0;
    const frameInterval = 1000 / 30;
    const render = (time) => {
      if (!isVisible || !isPageVisible) {
        animationFrame = null;
        return;
      }
      animationFrame = window.requestAnimationFrame(render);
      if (time - lastFrameTime < frameInterval) return;
      lastFrameTime = time;
      gl.uniform1f(timeLocation, time * 0.001);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const startRendering = () => {
      if (animationFrame !== null || !isVisible || !isPageVisible) return;
      animationFrame = window.requestAnimationFrame(render);
    };
    const stopRendering = () => {
      if (animationFrame === null) return;
      window.cancelAnimationFrame(animationFrame);
      animationFrame = null;
    };
    const handleVisibilityChange = () => {
      isPageVisible = !document.hidden;
      if (isPageVisible) startRendering();
      else stopRendering();
    };
    const intersectionObserver =
      typeof IntersectionObserver === "function"
        ? new IntersectionObserver(([entry]) => {
            isVisible = entry.isIntersecting;
            if (isVisible) startRendering();
            else stopRendering();
          })
        : null;
    intersectionObserver?.observe(container);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    startRendering();

    return () => {
      stopRendering();
      intersectionObserver?.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      resizeObserver?.disconnect();
      window.removeEventListener("resize", resize);
      if (mouseReact) {
        container.removeEventListener("mousemove", handleMouseMove);
      }
      gl.deleteBuffer(positionBuffer);
      gl.deleteBuffer(uvBuffer);
      gl.deleteProgram(program);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      if (canvas.parentNode === container) container.removeChild(canvas);
    };
  }, [amplitude, colorB, colorG, colorR, mouseReact, speed]);

  return (
    <div
      ref={containerRef}
      className={`iridescence-container ${className}`.trim()}
      {...rest}
    />
  );
}
